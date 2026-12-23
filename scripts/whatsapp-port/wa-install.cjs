#!/usr/bin/env node
// Puts the WhatsApp module into a JOE13 checkout (the real project or a test copy).
//   node wa-install.cjs <JOE13 root>
// New folders are replaced whole; existing JOE13 files get small anchored edits that fail
// loudly if the anchor is not found (and are skipped when already applied).
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2];
const S = __dirname;
const cp = (from, to) => fs.cpSync(from, to, { recursive: true, force: true });
const rm = p => fs.rmSync(p, { recursive: true, force: true });

// 1. Backend: lib/whatsapp
const LIB = path.join(ROOT, 'lib', 'whatsapp');
rm(LIB);
cp(path.join(S, 'wa-out'), LIB);
for (const f of ['runtime', 'joe13', 'index.js', 'module.js']) cp(path.join(S, 'wa-hand', f), path.join(LIB, f));
fs.writeFileSync(path.join(LIB, 'package.json'), '{\n  "type": "module"\n}\n');
// 2. Frontend: components/whatsapp (copied + styles built beforehand into wa-stage)
const UI = path.join(ROOT, 'components', 'whatsapp');
rm(UI);
cp(path.join(S, 'wa-stage', 'components', 'whatsapp'), UI);
// 3. Next.js glue
cp(path.join(S, 'wa-hand', 'next'), ROOT);
// 4. Public files the screen uses
const PUB = 'E:/.env/Me/So7baFit/frontend/public';
for (const a of fs.readFileSync(path.join(S, 'wa-assets-copy.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) {
	const to = path.join(ROOT, 'public', a);
	fs.mkdirSync(path.dirname(to), { recursive: true });
	fs.copyFileSync(path.join(PUB, a), to);
}

// 5. Edits to JOE13 files
let failed = 0;
function edit(rel, steps) {
	const file = path.join(ROOT, rel);
	let text = fs.readFileSync(file, 'utf8');
	for (const [find, replace, done] of steps) {
		if (done && text.includes(done)) continue;
		if (!text.includes(find)) { console.error(`EDIT FAILED ${rel}: ${find.slice(0, 80)}`); failed++; continue; }
		text = text.replace(find, replace);
	}
	fs.writeFileSync(file, text);
}
edit('components/dashboard/Shell.jsx', [
	["import { AudioLines, ChevronsUpDown, Languages, LayoutGrid, ListChecks, LogOut, Megaphone, Menu as MenuIcon,",
	 "import { AudioLines, ChevronsUpDown, Languages, LayoutGrid, ListChecks, LogOut, Megaphone, Menu as MenuIcon, MessageCircle,", 'MessageCircle,'],
	["  useEffect(() => setMenu(false), [path]);",
	 "  useEffect(() => setMenu(false), [path]);\n  // The WhatsApp screen's own menu button opens this menu (components/whatsapp/joe13/WhatsAppScreen.jsx).\n  useEffect(() => {\n    const open = () => setMenu(true);\n    window.addEventListener('dsh:open-menu', open);\n    return () => window.removeEventListener('dsh:open-menu', open);\n  }, []);", "dsh:open-menu"],
	["                [`${base}/do-not-call`, PhoneOff, p('عدم الاتصال', 'Do not call')],",
	 "                [`${base}/do-not-call`, PhoneOff, p('عدم الاتصال', 'Do not call')],\n                [`${base}/whatsapp`, MessageCircle, p('واتساب', 'WhatsApp')],", "`${base}/whatsapp`"],
	['        <main className="dsh-main">{children}</main>',
	 '        {/* WhatsApp fills the page, as it did in So7baFit. */}\n        <main className="dsh-main" data-full={path.startsWith(`${base}/whatsapp`) || undefined}>\n          {children}\n        </main>', 'data-full='],
]);
const DASH_CSS = `
/* ---------------------------------------------------------------- WhatsApp */
/* components/whatsapp: the chats screen moved from So7baFit fills the page. */
.dsh-main[data-full] { display: block; max-width: none; height: 100dvh; margin: 0; padding: 0; overflow: hidden; }
.dsh-shell[data-wa-focus] { grid-template-columns: minmax(0, 1fr); }
.dsh-shell[data-wa-focus] .dsh-rail { display: none; }
/* Names the dashboard uses that So7baFit's screen expects to be unset. */
.joe13-wa { --rail: initial; --h: initial; }
@media (max-width: 900px) {
  .dsh-main[data-full] { height: calc(100dvh - var(--dsh-top-h, 56px)); padding: 0; }
}
`;
edit('app/[locale]/dashboard/dashboard.css', [["@media (prefers-reduced-motion: reduce) {", DASH_CSS.trimStart() + "\n@media (prefers-reduced-motion: reduce) {", '.dsh-main[data-full]']]);
edit('.gitignore', [["# local env files", "# WhatsApp: linked numbers, keys and media (lib/whatsapp)\n/storage/\n# yt-dlp program (npm run yt-dlp:install)\n/tools/\n\n# local env files", '/storage/']]);

// 6. package.json: scripts and packages
const pkgFile = path.join(ROOT, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
pkg.scripts.dev = 'node server.mjs';
pkg.scripts.start = 'node server.mjs --prod';
pkg.scripts['dev:next'] = 'next dev';
pkg.scripts['yt-dlp:install'] = 'node scripts/install-yt-dlp.mjs';
pkg.scripts.postinstall = 'node scripts/patch-baileys-delivery-receipts.mjs';
const DEPS = {
	// backend (So7baFit backend versions)
	'@whiskeysockets/baileys': '7.0.0-rc14', axios: '1.18.1', bcryptjs: '3.0.2', 'class-transformer': '0.5.1',
	'class-validator': '0.14.2', 'ffmpeg-static': '5.3.0', 'form-data': '4.0.6', jsonwebtoken: '9.0.2',
	'libphonenumber-js': '1.13.10', multer: '1.4.5-lts.2', nodemailer: '6.10.1', pino: '9.14.0', qrcode: '1.5.4',
	qs: '6.13.0', redis: '5.9.0', 'reflect-metadata': '0.2.2', 'socket.io': '4.8.1', typeorm: '0.3.26',
	// free AI providers that drive a browser (So7baFit's ai-free / ai-reply-suggestions)
	puppeteer: '24.43.1',
	// frontend (So7baFit frontend versions)
	'@dnd-kit/core': '6.3.1', '@dnd-kit/sortable': '10.0.0', '@dnd-kit/utilities': '3.2.2',
	'@radix-ui/react-dialog': '1.1.15', '@radix-ui/react-dropdown-menu': '2.1.16', '@radix-ui/react-popover': '1.1.15',
	'@radix-ui/react-select': '2.2.6', '@radix-ui/react-slot': '1.2.4', '@radix-ui/react-switch': '1.2.6',
	'@radix-ui/react-tooltip': '1.2.8', '@tanstack/react-query': '5.90.16', '@tanstack/react-virtual': '3.14.10',
	'@tiptap/core': '3.31.4', '@tiptap/extension-list': '3.31.4', '@tiptap/extension-placeholder': '3.31.4',
	'@tiptap/extension-table': '3.31.4', '@tiptap/markdown': '3.31.4', '@tiptap/pm': '3.31.4', '@tiptap/react': '3.31.4',
	'@tiptap/starter-kit': '3.31.4', 'class-variance-authority': '0.7.1', clsx: '2.1.1', 'docx-preview': '0.4.0',
	'framer-motion': '12.23.25', jszip: '3.10.1', mammoth: '1.12.1', 'pdfjs-dist': '6.3.289', 'prosemirror-view': '1.42.6',
	'react-hot-toast': '2.6.0', 'react-icons': '5.5.0', 'react-markdown': '10.1.0', 'remark-gfm': '4.0.1',
	'socket.io-client': '4.8.1', 'tailwind-merge': '3.4.0', xlsx: '0.18.5',
};
// framer-motion 12.23 breaks with newer motion-dom; keep So7baFit's resolved versions.
pkg.overrides = { ...(pkg.overrides || {}), 'motion-dom': '12.23.23', 'motion-utils': '12.23.6' };
pkg.dependencies = Object.fromEntries(Object.entries({ ...pkg.dependencies, ...DEPS }).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
console.log(failed ? `${failed} edit(s) failed` : 'installed');
process.exit(failed ? 1 : 0);
