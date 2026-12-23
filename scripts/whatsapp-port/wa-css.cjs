#!/usr/bin/env node
// Builds components/whatsapp/whatsapp.css: So7baFit's global styles plus every stylesheet the
// copied chats tab imported, compiled with So7baFit's own Tailwind 4 (only classes these files
// use), then scoped so it applies only while <html> has class "wa-root" (set by the page).
//   node wa-css.cjs <So7baFit frontend> <JOE13 root>
const fs = require('fs'), path = require('path');
const [, , FRONT, ROOT] = process.argv;
const req = require('module').createRequire(path.join(FRONT, 'package.json'));
const postcss = req('postcss');
const tailwind = req('@tailwindcss/postcss');
const UI = path.join(ROOT, 'components', 'whatsapp');
const norm = p => p.replace(/\\/g, '/');

// 1. Stylesheets in the order the app loaded them: layout first, then imports, depth-first.
const order = [];
const seen = new Set();
const EXT = ['', '.js', '.jsx', '.mjs', '/index.js', '/index.jsx'];
function visit(rel) {
	if (seen.has(rel)) return;
	seen.add(rel);
	const text = fs.readFileSync(path.join(UI, rel), 'utf8');
	const re = /^\/\/ import ['"]([^'"]+\.css)['"];?\s+\(in whatsapp\.css\)|(?:^|\n)\s*(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/gm;
	let m;
	while ((m = re.exec(text))) {
		if (m[1]) {
			const css = norm(path.join(path.dirname(rel), m[1]));
			if (!order.includes(css)) order.push(css);
			continue;
		}
		const spec = m[2] || m[3];
		const base = norm(path.join(path.dirname(rel), spec));
		const hit = EXT.map(e => base + e).find(f => fs.existsSync(path.join(UI, f)) && fs.statSync(path.join(UI, f)).isFile());
		if (hit && !hit.endsWith('.css')) visit(hit);
	}
}
visit('app/[locale]/dashboard/whatsapp/WhatsAppTabIcon.jsx');
visit('app/[locale]/dashboard/whatsapp/whatsapp-workspace-client.jsx');

// 2. Entry: So7baFit's layout stylesheets, then the components' stylesheets.
const LAYOUT = path.join(FRONT, 'src', 'app', '[locale]');
const entryDir = path.join(UI, 'app', '[locale]');
fs.copyFileSync(path.join(LAYOUT, 'theme-tokens.css'), path.join(entryDir, 'theme-tokens.css'));
fs.copyFileSync(path.join(LAYOUT, 'ui-calm.css'), path.join(entryDir, 'ui-calm.css'));
let globals = fs.readFileSync(path.join(LAYOUT, 'globals.css'), 'utf8');
const twImport = /@import\s+['"]tailwindcss['"];/;
if (!twImport.test(globals)) throw new Error('globals.css: tailwindcss import not found');
const pkgCss = name => norm(path.join(FRONT, 'node_modules', name)) + '/';
globals = globals.replace(twImport, `@import '${pkgCss('tailwindcss')}index.css' source(none);\n@source '../..';`);
globals = globals.replace(/@import\s+['"]tw-animate-css['"];/, () => `@import '${pkgCss('tw-animate-css')}dist/tw-animate.css';`);
const storyCss = path.join(UI, 'app/[locale]/dashboard/whatsapp/wa-story-panel.css');
if (!fs.existsSync(storyCss)) fs.copyFileSync(path.join(LAYOUT, 'dashboard/whatsapp/wa-story-panel.css'), storyCss);
fs.writeFileSync(path.join(entryDir, 'so7bafit-globals.css'), globals);
const entry = [
	`@import './so7bafit-globals.css';`, `@import './theme-tokens.css';`, `@import './ui-calm.css';`,
	...order.map(css => `@import './${norm(path.relative('app/[locale]', css))}';`),
].join('\n');
const entryFile = path.join(entryDir, 'wa-entry.css');
fs.writeFileSync(entryFile, entry);

// 3. Scope: every selector applies only under html.wa-root.
function splitTop(s, sep) {
	const out = []; let depth = 0, cur = '', q = null;
	for (const ch of s) {
		if (q) { cur += ch; if (ch === q) q = null; continue; }
		if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
		if (ch === '(' || ch === '[') depth++;
		if (ch === ')' || ch === ']') depth--;
		if (depth === 0 && sep(ch, cur)) { out.push(cur); cur = ''; continue; }
		cur += ch;
	}
	out.push(cur);
	return out;
}
const SCOPE = ':where(html.wa-root)';
function scopeOne(sel) {
	sel = sel.trim();
	if (!sel) return [sel];
	const m = sel.match(/^(:root|html)(?![\w-])/);
	if (m) return [m[1] + ':where(.wa-root)' + sel.slice(m[1].length)];
	// first compound: up to the first top-level combinator or space
	let depth = 0, i = 0;
	for (; i < sel.length; i++) {
		const c = sel[i];
		if (c === '(' || c === '[') depth++;
		else if (c === ')' || c === ']') depth--;
		else if (depth === 0 && /[\s>+~]/.test(c)) break;
	}
	const first = sel.slice(0, i), rest = sel.slice(i);
	const out = [`${SCOPE} ${sel}`];
	// The compound may be <html> itself (.dark, [dir=rtl]) when it names no other element.
	const typeLess = !/^[a-zA-Z*]/.test(first) && !first.startsWith('::');
	if (typeLess) {
		const pe = first.search(/::/);
		out.push(pe >= 0 ? `${first.slice(0, pe)}${SCOPE}${first.slice(pe)}${rest}` : `${first}${SCOPE}${rest}`);
	}
	return out;
}
const scoped = new WeakSet();
function scopeRule(rule) {
	if (scoped.has(rule)) return;
	scoped.add(rule);
	let p = rule.parent;
	while (p) { if (p.type === 'atrule' && /keyframes$/i.test(p.name)) return; p = p.parent; }
	rule.selector = splitTop(rule.selector, ch => ch === ',').flatMap(scopeOne).join(',\n');
}

// 4. Layers become plain CSS in the same priority: each layer in declared order, then the
//    styles that were outside any layer (those beat every layer in the original).
function flattenLayers(root) {
	const names = [];
	const add = n => { if (n && !names.includes(n)) names.push(n); };
	const byLayer = new Map();
	const unlayered = [];
	root.each(node => {
		if (node.type === 'atrule' && node.name === 'layer') {
			if (!node.nodes) { node.params.split(',').map(s => s.trim()).forEach(add); return; }
			add(node.params.trim());
			const list = byLayer.get(node.params.trim()) || [];
			node.nodes.forEach(n => list.push(n));
			byLayer.set(node.params.trim(), list);
			return;
		}
		unlayered.push(node);
	});
	// Google Fonts @imports are <link> tags in joe13/WhatsAppScreen.jsx (an @import inside a bundled stylesheet is ignored).
	const imports = unlayered.filter(n => n.type === 'atrule' && n.name === 'charset');
	unlayered.filter(n => n.type === 'atrule' && n.name === 'import').forEach(n => { if (!/fonts\.googleapis\.com/.test(n.params)) throw new Error('unexpected @import ' + n.params); });
	for (let i = unlayered.length - 1; i >= 0; i--) if (unlayered[i].type === 'atrule' && unlayered[i].name === 'import') unlayered.splice(i, 1);
	const others = unlayered.filter(n => !imports.includes(n));
	root.removeAll();
	imports.forEach(n => root.append(n.clone()));
	for (const name of names) (byLayer.get(name) || []).forEach(n => root.append(n.clone()));
	others.forEach(n => root.append(n.clone()));
	// nested @layer blocks (inside @media etc.) are unwrapped in place
	root.walkAtRules('layer', at => { if (at.nodes) at.replaceWith(at.nodes); else at.remove(); });
	return names;
}

(async () => {
	const t = Date.now();
	const css = fs.readFileSync(entryFile, 'utf8');
	const compiled = await postcss([tailwind({ base: UI, optimize: false })]).process(css, { from: entryFile });
	const root = postcss.parse(compiled.css);
	const layers = flattenLayers(root);
	root.walkRules(scopeRule);
	const header = `/* So7baFit WhatsApp styles for JOE13: generated by scripts/whatsapp-port/wa-css.cjs (see WHATSAPP_PORT.md).\n   Applies only while <html> has class wa-root. Do not edit; edit the source stylesheets and rebuild. */\n`;
	const out = path.join(UI, 'whatsapp.css');
	fs.writeFileSync(out, header + root.toString());
	for (const f of ['so7bafit-globals.css', 'wa-entry.css']) fs.rmSync(path.join(entryDir, f));
	console.log(JSON.stringify({ stylesheets: order.length, layers, kb: Math.round(fs.statSync(out).size / 1024), ms: Date.now() - t }));
})().catch(e => { console.error(e); process.exit(1); });
