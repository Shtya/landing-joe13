/*
 * What the WhatsApp report and the calls report share. A source is a SQL text
 * that ends in a set of rows named x, one per person, with at least:
 *   id, name, phone, campaign, stage, reached, missed, at
 * plus whatever its lists and its Excel columns use.
 */
import * as XLSX from 'xlsx';

export const PAGE = 50;

/** ?campaign=…&days=…&show=list:to_call|stage:read&q=…&page=… */
export function readQuery(url, lists) {
  const get = (key) => (url.searchParams.get(key) || '').trim();
  const [kind, value] = get('show').split(':');
  const list = kind === 'list' ? lists.find((l) => l.key === value) : null;
  const days = Number(get('days'));
  return {
    campaign: /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(get('campaign')) ? get('campaign') : null,
    days: Number.isInteger(days) && days > 0 && days <= 366 ? days : null,
    list,
    stage: kind === 'stage' ? value : null,
    search: get('q').slice(0, 80) || null,
    page: Math.max(0, Math.min(10000, Math.trunc(Number(get('page'))) || 0)),
    lang: get('lang') === 'en' ? 'en' : 'ar',
  };
}

export async function overview(q, { source, args }, lists) {
  const [[counts], stages, days] = await Promise.all([
    q(
      `${source} SELECT count(*)::int AS total, count(*) FILTER (WHERE reached)::int AS reached, count(*) FILTER (WHERE missed)::int AS missed,
       ${lists.map((l) => `count(*) FILTER (WHERE ${l.where})::int AS "${l.key}"`).join(', ')} FROM x`,
      args,
    ),
    q(`${source} SELECT stage, count(*)::int AS n FROM x GROUP BY 1 ORDER BY n DESC`, args),
    q(
      `${source} SELECT to_char(at AT TIME ZONE 'Asia/Riyadh', 'YYYY-MM-DD') AS day, count(*) FILTER (WHERE reached)::int AS reached, count(*) FILTER (WHERE missed)::int AS missed
       FROM x WHERE at IS NOT NULL AND (reached OR missed) GROUP BY 1 ORDER BY 1 DESC LIMIT 366`,
      args,
    ),
  ]);
  return { counts, stages, days: days.reverse() };
}

function filtered({ source, args }, { list, stage, search }) {
  const n = args.length;
  const digits = (search || '').replace(/\D/g, '').replace(/^0+/, '');
  return {
    from: `${source} SELECT * FROM x WHERE ${list ? `(${list.where})` : 'true'} AND ($${n + 1}::text IS NULL OR stage = $${n + 1})
      AND ($${n + 2}::text IS NULL OR name ILIKE '%' || $${n + 2} || '%' OR ($${n + 3}::text <> '' AND phone LIKE '%' || $${n + 3} || '%'))`,
    args: [...args, stage, search, digits],
  };
}

export async function people(q, source, query) {
  const { from, args } = filtered(source, query);
  const rows = await q(`SELECT *, count(*) OVER ()::int AS found FROM (${from}) y ORDER BY at DESC NULLS LAST, id LIMIT ${PAGE} OFFSET ${query.page * PAGE}`, args);
  return { people: rows, found: rows[0]?.found || 0, pageSize: PAGE };
}

export const everyone = (q, source, query) => {
  const { from, args } = filtered(source, query);
  return q(`SELECT * FROM (${from}) y ORDER BY campaign, at NULLS LAST, id`, args);
};

/** Riyadh time, as text that sorts. */
export const stamp = (d) => (d ? new Date(new Date(d).getTime() + 3 * 3600000).toISOString().slice(0, 16).replace('T', ' ') : '');

/** Sheets [{ name, head, rows, widths }] as an Excel file. Every text is stored as text, so phones keep their plus and nothing runs as a formula. */
export function excel(sheets, { lang, file }) {
  const book = XLSX.utils.book_new();
  for (const { name, head, rows, widths } of sheets) {
    const sheet = XLSX.utils.aoa_to_sheet([head, ...rows.map((row) => row.map((cell) => cell ?? ''))]);
    sheet['!cols'] = widths.map((wch) => ({ wch }));
    sheet['!autofilter'] = { ref: sheet['!ref'] };
    XLSX.utils.book_append_sheet(book, sheet, name.replace(/[\][:*?/\\]/g, ' ').slice(0, 31));
  }
  book.Workbook = { Views: [{ RTL: lang === 'ar' }] };
  return new Response(XLSX.write(book, { type: 'buffer', bookType: 'xlsx', compression: true }), {
    headers: {
      'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition': `attachment; filename="${file}.xlsx"`,
      'cache-control': 'no-store',
    },
  });
}

/**
 * The Excel file of a report. With a list or a result chosen: only those people,
 * on one sheet that can be uploaded as it is into a calling campaign. Without:
 * the summary, everyone, and the first list.
 * columns: [{ label, width, value(row) }]
 */
export async function exportReport(q, source, lists, query, { columns, stageLabel, file, words }) {
  const { lang } = query;
  const head = columns.map((c) => c.label);
  const widths = columns.map((c) => c.width);
  const sheet = (name, rows) => ({ name, head, widths, rows: rows.map((r) => columns.map((c) => c.value(r))) });
  const day = stamp(new Date()).slice(0, 10);
  if (query.list || query.stage) {
    const name = query.list ? query.list[lang] : stageLabel(query.stage);
    return excel([sheet(name, await everyone(q, source, query))], { lang, file: `${file}-${query.list?.key || query.stage.replace(/\W/g, '')}-${day}` });
  }
  const all = { list: null, stage: null, search: null };
  const [{ counts, stages }, rows, first] = await Promise.all([overview(q, source, lists), everyone(q, source, all), everyone(q, source, { ...all, list: lists[0] })]);
  const line = (label, n) => [label, n, counts.total ? n / counts.total : 0];
  const summary = [
    line(words.total, counts.total), line(words.reached, counts.reached), line(words.missed, counts.missed),
    [], [words.lists], ...lists.map((l) => line(l[lang], counts[l.key])),
    [], [words.results], ...stages.map((s) => line(stageLabel(s.stage), s.n)),
  ];
  return excel(
    [
      { name: words.summary, head: ['', words.count, words.share], widths: [36, 12, 12], rows: summary.map((r) => (r.length === 3 ? [r[0], r[1], `${Math.round(r[2] * 100)}%`] : r)) },
      sheet(words.everyone, rows),
      sheet(lists[0][lang], first),
    ],
    { lang, file: `${file}-${day}` },
  );
}

export const WORDS = {
  ar: { summary: 'الملخص', everyone: 'كل الأشخاص', count: 'العدد', share: 'النسبة', total: 'الأشخاص', lists: 'القوائم', results: 'النتائج' },
  en: { summary: 'Summary', everyone: 'Everyone', count: 'Count', share: 'Share', total: 'People', lists: 'Lists', results: 'Results' },
};
