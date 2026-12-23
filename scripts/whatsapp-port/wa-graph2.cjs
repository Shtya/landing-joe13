// Import graph of the So7baFit chats tab: static imports always, dynamic import() unless the
// target is another tab (DENY). Prints the file list and every unresolved / denied edge.
const fs = require('fs'), path = require('path');
const SRC = process.argv[2], OUT = process.argv[3];
const ENTRIES = ['app/[locale]/dashboard/whatsapp/whatsapp-workspace-client.jsx', 'app/[locale]/dashboard/whatsapp/WhatsAppTabIcon.jsx'];
const DENY = [
	'app/[locale]/dashboard/whatsapp/WhatsAppReportsTab', 'app/[locale]/dashboard/whatsapp/WhatsAppBoardTab',
	'app/[locale]/dashboard/whatsapp/fake-chat/FakeChatStudio', 'app/[locale]/dashboard/whatsapp/WhatsAppWalletTab',
	'app/[locale]/dashboard/whatsapp/outfit/WhatsAppOutfitTab', 'app/[locale]/dashboard/whatsapp/quran/WhatsAppQuranTab',
	'app/[locale]/dashboard/whatsapp/WhatsAppAdhkarTab', 'app/[locale]/dashboard/whatsapp/learn/LearnWorkspace',
	'app/[locale]/dashboard/whatsapp/tickets/TicketsTab',
	'app/[locale]/dashboard/whatsapp/WhatsAppReadingTab', 'app/[locale]/dashboard/whatsapp/WhatsAppPromptsTab',
	'app/[locale]/dashboard/whatsapp/WhatsAppOnlineTab',
	'app/[locale]/dashboard/email-memo/EmailMemoWorkspace',
	'components/smart-document/DocumentEditorWorkspace',
];
const EXT = ['', '.js', '.jsx', '.mjs', '.ts', '.tsx', '/index.js', '/index.jsx'];
const norm = p => p.replace(/\\/g, '/');
function resolve(from, spec) {
	let base;
	if (spec.startsWith('@/')) base = path.join(SRC, spec.slice(2));
	else if (spec.startsWith('.')) base = path.join(path.dirname(path.join(SRC, from)), spec);
	else return null;
	for (const e of EXT) { const f = base + e; if (fs.existsSync(f) && fs.statSync(f).isFile()) return norm(path.relative(SRC, f)); }
	return { missing: norm(path.relative(SRC, base)) };
}
const files = new Map(), denied = new Set(), missing = [], dynamicKept = [];
const stack = [...ENTRIES];
while (stack.length) {
	const f = stack.pop();
	if (files.has(f)) continue;
	files.set(f, true);
	if (/\.css$/.test(f)) continue;
	const text = fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
	const re = /(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*(?:\/\*[^*]*\*\/\s*)?['"]([^'"]+)['"]\s*\)/g;
	let m;
	while ((m = re.exec(text))) {
		const spec = m[1] || m[2], dynamic = Boolean(m[2]);
		const r = resolve(f, spec);
		if (r === null) continue;
		if (r.missing) { missing.push(`${f} -> ${spec}`); continue; }
		const stem = r.replace(/\.(jsx?|mjs|tsx?)$/, '').replace(/\/index$/, '');
		if (dynamic && DENY.includes(stem)) { denied.add(`${f} -> ${r}`); continue; }
		if (dynamic) dynamicKept.push(`${f} -> ${r}`);
		stack.push(r);
	}
}
const list = [...files.keys()].sort();
fs.writeFileSync(OUT, list.join('\n') + '\n');
let lines = 0; for (const f of list) lines += fs.readFileSync(path.join(SRC, f), 'utf8').split('\n').length;
console.log(JSON.stringify({ files: list.length, lines, denied: [...denied], missing, dynamicKept }, null, 1));
