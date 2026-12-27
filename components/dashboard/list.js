import { saudiMobile } from '@/lib/agent/phone';

const PHONE = /phone|mobile|msisdn|number|whats|واتس|جوال|هاتف|رقم|موبايل|تلفون/i;
const NAME = /name|اسم|عميل/i;

function splitLine(line, separator) {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = !quoted;
    } else if (ch === separator && !quoted) {
      cells.push(cell);
      cell = '';
    } else cell += ch;
  }
  return [...cells, cell].map((c) => c.trim());
}

/**
 * Read a list pasted from Excel or taken from a CSV file into
 * { phone, name, fields }. `extra` is the agent's own columns (contactFields).
 * With a heading row the columns can be in any order; without one: phone, then
 * name, then the extra columns in their order. `isPhone` tells a number from
 * other cells; calls only ring Saudi mobiles, WhatsApp takes any country.
 * `vars` holds every other column that has a heading, for the variables of an
 * official WhatsApp template.
 */
export function readList(text, extra = [], isPhone = saudiMobile) {
  const lines = text.replace(/^\ufeff/, '').split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return [];
  const separator = ['\t', ';', ',', '،'].find((s) => lines[0].includes(s)) || '\t';
  const rows = lines.map((line) => splitLine(line, separator));
  const columns = {};
  let others = [];
  if (!rows[0].some(isPhone) && rows[0].some((c) => PHONE.test(c))) {
    const head = rows.shift();
    const taken = new Set();
    // phone last: "رقم" is loose, so clearer headings pick their column first
    for (const [key, heading] of [['name', NAME], ...extra.map((f) => [f.key, f.heading]), ['phone', PHONE]]) {
      const i = head.findIndex((c, at) => !taken.has(at) && heading.test(c));
      if (i >= 0) {
        columns[key] = i;
        taken.add(i);
      }
    }
    others = head.map((heading, i) => [heading.slice(0, 60), i]).filter(([heading, i]) => heading && !taken.has(i));
  } else {
    const at = Math.max(0, (rows.find((r) => r.some(isPhone)) || rows[0]).findIndex((c) => isPhone(c)));
    columns.phone = at;
    ['name', ...extra.map((f) => f.key)].forEach((key, i) => {
      columns[key] = i < at ? i : i + 1;
    });
  }
  const cell = (row, key) => row[columns[key]] || '';
  return rows.map((r) => ({ phone: cell(r, 'phone'), name: cell(r, 'name'), fields: Object.fromEntries(extra.map((f) => [f.key, cell(r, f.key)])), vars: Object.fromEntries(others.map(([heading, i]) => [heading, (r[i] || '').slice(0, 500)])) }));
}

/** The first sheet of an Excel file, as if it had been pasted. */
async function readSheet(bytes) {
  const { read, utils } = await import('xlsx');
  const book = read(bytes, { type: 'array' });
  const sheet = book.Sheets[book.SheetNames[0]];
  const shown = utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
  const raw = utils.sheet_to_json(sheet, { header: 1, raw: true, defval: '' });
  // Excel shows a long phone number as 9.66E+11; take the number itself.
  const cell = (value, r, c) => String(typeof raw[r]?.[c] === 'number' && raw[r][c] >= 1e6 ? raw[r][c] : value).replace(/[\t\r\n]+/g, ' ');
  return shown.map((row, r) => row.map((value, c) => cell(value, r, c)).join('\t')).join('\n');
}

/** An Excel file, or text. Excel saves Arabic CSV files in several encodings; try the likely ones. */
export async function readFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (/\.xlsx?$/i.test(file.name)) return readSheet(bytes);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1256').decode(bytes);
  }
}
