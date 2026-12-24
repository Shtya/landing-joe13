/* The calls report: what became of everyone the calling campaigns rang, over all agents. */
import { LINE, allOutcomes, answeredOutcomes } from '../agent/outcomes';
import { TYPES } from '../agent/types';
import { CALL_LISTS as LISTS } from './lists.mjs';
import { WORDS, exportReport, overview, people, readQuery, stamp } from './report.mjs';

export const OUTCOMES = Object.assign({}, ...TYPES.map(allOutcomes));
const ANSWERED = Object.keys(Object.assign({}, ...TYPES.map(answeredOutcomes)));
const LABELS = { waiting: { ar: 'في الانتظار', en: 'Waiting' }, skipped: { ar: 'في قائمة عدم الاتصال', en: 'On the do-not-call list' }, ...OUTCOMES };
const labelOf = (lang) => (stage) => LABELS[stage]?.[lang] || stage;

// Someone who did not answer and will be tried again already counts as "no answer".
const STAGE = `CASE WHEN ct.attempts = 0 AND ct.outcome = 'do_not_call' THEN 'skipped' WHEN ct.attempts = 0 OR ct.outcome IS NULL THEN 'waiting' ELSE ct.outcome END`;
const SOURCE = `WITH ct AS (
    SELECT ct.*, c.name AS campaign, a.name AS agent, ${STAGE} AS stage, k.started_at AS at, k.id AS call_id, k.note, k.summary, k.duration_secs
    FROM agent_contacts ct JOIN agent_campaigns c ON c.id = ct.campaign_id JOIN agents a ON a.id = c.agent_id
    LEFT JOIN LATERAL (SELECT id, started_at, note, summary, duration_secs FROM agent_calls WHERE contact_id = ct.id AND status = 'done' ORDER BY started_at DESC LIMIT 1) k ON true
    WHERE (c.id = $1::uuid OR ($1::uuid IS NULL AND c.mode = 'live' AND c.status <> 'draft'))
      AND ($2::int IS NULL OR COALESCE(k.started_at, ct.created_at) >= (date_trunc('day', now() AT TIME ZONE 'Asia/Riyadh') - make_interval(days => $2::int - 1)) AT TIME ZONE 'Asia/Riyadh')
  ), x AS (
    SELECT DISTINCT ON (phone) id, name, phone, campaign, campaign_id, agent, stage, attempts, at, call_id, note, summary, duration_secs, goal_at,
      stage = ANY($3::text[]) AS reached, stage = ANY($4::text[]) AS missed
    FROM ct ORDER BY phone, stage = ANY($3::text[]) DESC, stage = 'waiting', at DESC NULLS LAST, id
  )`;
const sourceFor = ({ campaign, days }) => ({ source: SOURCE, args: [campaign, days, ANSWERED, Object.keys(LINE)] });

export async function callsOverview(q, url) {
  const query = readQuery(url, LISTS);
  const [totals, campaigns] = await Promise.all([
    overview(q, sourceFor(query), LISTS),
    q(
      `SELECT c.id, c.agent_id, c.name, c.mode, c.status, c.created_at, a.name AS about, count(ct.id)::int AS total,
         count(ct.id) FILTER (WHERE ct.attempts > 0 AND ct.outcome = ANY($1))::int AS reached, count(ct.id) FILTER (WHERE ct.attempts > 0 AND ct.outcome = ANY($2))::int AS missed
       FROM agent_campaigns c JOIN agents a ON a.id = c.agent_id LEFT JOIN agent_contacts ct ON ct.campaign_id = c.id
       WHERE c.status <> 'draft' GROUP BY c.id, a.name ORDER BY c.created_at DESC LIMIT 500`,
      [ANSWERED, Object.keys(LINE)],
    ),
  ]);
  return { ...totals, campaigns };
}

export const callsPeople = (q, url) => {
  const query = readQuery(url, LISTS);
  return people(q, sourceFor(query), query);
};

export function callsExport(q, url) {
  const query = readQuery(url, LISTS);
  const { lang } = query;
  const p = (ar, en) => (lang === 'ar' ? ar : en);
  const columns = [
    { label: p('الرقم', 'Phone'), width: 18, value: (r) => r.phone },
    { label: p('الاسم', 'Name'), width: 24, value: (r) => r.name },
    { label: p('النتيجة', 'Result'), width: 22, value: (r) => labelOf(lang)(r.stage) },
    { label: p('المحاولات', 'Tries'), width: 11, value: (r) => r.attempts },
    { label: p('آخر اتصال', 'Last call'), width: 17, value: (r) => stamp(r.at) },
    { label: p('المدة بالثواني', 'Seconds'), width: 14, value: (r) => r.duration_secs },
    { label: p('الحملة', 'Campaign'), width: 28, value: (r) => r.campaign },
    { label: p('الموظف الآلي', 'Agent'), width: 20, value: (r) => r.agent },
    { label: p('ملاحظة', 'Note'), width: 40, value: (r) => r.note },
  ];
  const words = { ...WORDS[lang], reached: p('ردوا على المكالمة', 'Answered the call'), missed: p('لم يردوا', 'No answer') };
  return exportReport(q, sourceFor(query), LISTS, query, { columns, stageLabel: labelOf(lang), file: 'calls-report', words });
}
