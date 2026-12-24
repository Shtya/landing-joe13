/*
 * The WhatsApp report: what became of everyone the campaigns wrote to, and of
 * the calls made to those the message did not reach. Runs inside the WhatsApp
 * backend (lib/whatsapp/joe13/campaigns.js adds its routes).
 */
import { FURTHEST, WHATSAPP_LISTS as LISTS } from './lists.mjs';
import { WORDS, exportReport, overview, people, readQuery, stamp } from './report.mjs';

const REACHED = `('opted_out', 'replied', 'read', 'delivered')`;
const MISSED = `('sent', 'not_on_whatsapp', 'failed', 'unknown')`;
const NO_ANSWER = { no_answer: ['لم يرد', 'No answer'], busy: ['مشغول', 'Busy'], voicemail: ['بريد صوتي', 'Voicemail'], failed: ['فشل الاتصال', 'Call failed'] };
const NOT_ANSWERED = `(${Object.keys(NO_ANSWER).map((o) => `'${o}'`).join(', ')})`;

/** Real campaigns that have started; a campaign that was asked for is taken as it is, tests too. */
const SCOPE = `c.account_id = ANY($1) AND ((c.id = $2::uuid) OR ($2::uuid IS NULL AND c.mode = 'live' AND c.status <> 'draft'))`;
const SINCE = (at) => `($3::int IS NULL OR ${at} >= (date_trunc('day', now() AT TIME ZONE 'Asia/Riyadh') - make_interval(days => $3::int - 1)) AT TIME ZONE 'Asia/Riyadh')`;

export function whatsappReport({ q, stageSql, labels: shared, accountsOf }) {
  const labels = Object.fromEntries(['ar', 'en'].map((lang) => [lang, { ...shared[lang], ...Object.fromEntries(Object.entries(FURTHEST).map(([stage, label]) => [stage, label[lang]])) }]));
  // A person in several campaigns counts once, with the furthest they got.
  const SOURCE = `WITH ct AS (
      SELECT ct.*, c.name AS campaign, c.mode, c.account_id, CASE WHEN ct.status <> 'done' THEN 'waiting' ELSE ${stageSql} END AS stage
      FROM wa_campaign_contacts ct JOIN wa_campaigns c ON c.id = ct.campaign_id WHERE ${SCOPE} AND ${SINCE('COALESCE(ct.claimed_at, ct.created_at)')}
    ), best AS (
      SELECT DISTINCT ON (target) * FROM ct
      ORDER BY target, array_position(ARRAY['opted_out', 'replied', 'read', 'delivered', 'sent', 'not_on_whatsapp', 'failed', 'unknown', 'do_not_contact', 'waiting'], stage), claimed_at DESC NULLS LAST, id
    ), x AS (
      SELECT b.id, b.name, b.phone, b.campaign, b.campaign_id, b.account_id, b.conversation_id, b.stage, b.error, b.sent_at, b.delivered_at, b.read_at, b.replied_at, b.claimed_at AS at,
        b.stage IN ${REACHED} AS reached, b.stage IN ${MISSED} AS missed, d.phone IS NOT NULL AS blocked, k.calls, k.call_answered, k.call_outcome, k.call_at
      FROM best b LEFT JOIN agent_do_not_call d ON d.phone = b.phone
      LEFT JOIN LATERAL (
        SELECT count(*)::int AS calls, COALESCE(bool_or(outcome NOT IN ${NOT_ANSWERED}), false) AS call_answered, (array_agg(outcome ORDER BY started_at DESC))[1] AS call_outcome, max(started_at) AS call_at
        FROM agent_calls WHERE phone = b.phone AND mode = b.mode AND status = 'done' AND started_at >= b.created_at
      ) k ON true
    )`;
  const sourceFor = async (user, { campaign, days }) => ({ source: SOURCE, args: [(await accountsOf(user)).map((a) => a.id), campaign, days] });

  const callText = (row, lang) => {
    if (!row.calls) return '';
    if (row.call_answered) return lang === 'ar' ? 'رد على الاتصال' : 'Answered the call';
    return (NO_ANSWER[row.call_outcome] || NO_ANSWER.no_answer)[lang === 'ar' ? 0 : 1];
  };
  const columns = (lang) => {
    const p = (ar, en) => (lang === 'ar' ? ar : en);
    return [
      { label: p('الرقم', 'Phone'), width: 18, value: (r) => r.phone },
      { label: p('الاسم', 'Name'), width: 24, value: (r) => r.name },
      { label: p('النتيجة', 'Result'), width: 22, value: (r) => labels[lang][r.stage] },
      { label: p('الحملة', 'Campaign'), width: 28, value: (r) => r.campaign },
      { label: p('أُرسلت', 'Sent'), width: 17, value: (r) => stamp(r.sent_at) },
      { label: p('وصلت', 'Delivered'), width: 17, value: (r) => stamp(r.delivered_at) },
      { label: p('قُرئت', 'Read'), width: 17, value: (r) => stamp(r.read_at) },
      { label: p('رد', 'Replied'), width: 17, value: (r) => stamp(r.replied_at) },
      { label: p('الاتصال بعد الرسالة', 'Call after the message'), width: 22, value: (r) => callText(r, lang) },
      { label: p('وقت الاتصال', 'Called at'), width: 17, value: (r) => stamp(r.call_at) },
      { label: p('سبب الفشل', 'Why it failed'), width: 34, value: (r) => (r.stage === 'failed' ? r.error : '') },
    ];
  };

  return [
    ['GET', 'reports/whatsapp', async ({ user, url }) => {
      const query = readQuery(url, LISTS);
      const source = await sourceFor(user, query);
      const [totals, campaigns] = await Promise.all([
        overview(q, source, LISTS),
        q(
          `SELECT c.id, c.name, c.mode, c.status, c.created_at, a.label AS about, count(ct.id)::int AS total,
             count(ct.id) FILTER (WHERE ct.status = 'done' AND ${stageSql} IN ${REACHED})::int AS reached, count(ct.id) FILTER (WHERE ct.status = 'done' AND ${stageSql} IN ${MISSED})::int AS missed,
             count(ct.id) FILTER (WHERE ct.outcome = 'not_on_whatsapp')::int AS off, count(ct.id) FILTER (WHERE ct.replied_at IS NOT NULL)::int AS replied
           FROM wa_campaigns c JOIN whatsapp_accounts a ON a.id = c.account_id LEFT JOIN wa_campaign_contacts ct ON ct.campaign_id = c.id
           WHERE c.account_id = ANY($1) AND c.status <> 'draft' GROUP BY c.id, a.label ORDER BY c.created_at DESC LIMIT 500`,
          [source.args[0]],
        ),
      ]);
      return { ...totals, campaigns };
    }],
    ['GET', 'reports/whatsapp/people', async ({ user, url }) => {
      const query = readQuery(url, LISTS);
      const found = await people(q, await sourceFor(user, query), query);
      return { ...found, people: found.people.map((r) => ({ ...r, call: callText(r, query.lang) })) };
    }],
    ['GET', 'reports/whatsapp/export', async ({ user, url }) => {
      const query = readQuery(url, LISTS);
      const { lang } = query;
      const words = { ...WORDS[lang], reached: lang === 'ar' ? 'وصلتهم الرسالة' : 'Got the message', missed: lang === 'ar' ? 'لم تصلهم الرسالة' : 'Did not get the message' };
      return exportReport(q, await sourceFor(user, query), LISTS, query, { columns: columns(lang), stageLabel: (s) => labels[lang][s] || s, file: 'whatsapp-report', words });
    }],
  ];
}
