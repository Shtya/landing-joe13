#!/usr/bin/env node
// Turns the copied chat screen from WhatsApp's green and So7baFit's greys and beiges to the JOE13
// dashboard's blue and navy. Run after wa-css.cjs, once, on a fresh whatsapp.css:
//   node wa-theme.cjs <JOE13 root>
// Left as they are: colours people choose (labels, lists), photos and file types.
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2];
const postcss = require('module').createRequire(path.join(ROOT, 'package.json'))('postcss');
const UI = path.join(ROOT, 'components', 'whatsapp');

const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
function toLch([r, g, b]) {
	[r, g, b] = [r, g, b].map(lin);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function toRgb([L, C, h]) {
	const A = C * Math.cos((h * Math.PI) / 180), B = C * Math.sin((h * Math.PI) / 180);
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const fits = c => toRgb(c).every(v => v > -0.0005 && v < 1.0005);
function fit([L, C, h]) { while (C > 0 && !fits([L, C, h])) C -= 0.004; return [L, Math.max(0, C), h]; }

/** [r,g,b] 0..1 to the dashboard's version, or null to leave it. */
function shift(rgb) {
	const [L, C, h] = toLch(rgb);
	if (L > 0.995 || L < 0.03) return null; // white, black
	if (h >= 125 && h <= 195 && C >= 0.03) {
		// Sent messages (#d9fdd3) must still stand out from the blue-grey page.
		if (L > 0.85 && C > 0.055) return fit([L - 0.05, 0.06, 262]);
		if (L > 0.85) return fit([L, Math.min(0.05, C * 0.55), 262]);
		// WhatsApp's greens are light; the dashboard's button blue is #2a66f0.
		const down = L > 0.5 ? 0.095 : 0;
		return fit([L - down, Math.min(0.215, C * 1.3), 262]);
	}
	const grey = C < (L > 0.8 && !(h > 110 && h < 300) ? 0.017 : 0.035);
	if (!grey) return null;
	const chroma = L > 0.93 ? 0.008 : L > 0.8 ? 0.016 : L > 0.42 ? 0.04 : 0.036;
	return fit([L, Math.max(chroma, h > 230 && h < 290 ? C : 0), 264]);
}
const hex2 = v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
const back = lch => toRgb(lch).map(gam);
function recolour(text) {
	return text
		.replace(/(#|%23)([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi, (all, mark, h) => {
			const full = h.length < 5 ? [...h].map(c => c + c).join('') : h;
			const out = shift([0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255));
			return out ? mark + back(out).map(hex2).join('') + full.slice(6) : all;
		})
		.replace(/\b(rgba?)\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/g, (all, fn, r, g, b) => {
			const out = shift([r, g, b].map(v => v / 255));
			return out ? `${fn}(${back(out).map(v => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(all.includes(',') ? ', ' : ' ')}` : all;
		})
		.replace(/\boklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/g, (all, L, pct, C, h) => {
			const out = shift(toRgb([pct ? L / 100 : +L, +C, +h]).map(v => gam(Math.min(1, Math.max(0, v)))));
			return out ? `oklch(${(out[0] * 100).toFixed(1)}% ${out[1].toFixed(3)} ${out[2]}` : all;
		});
}

const STATE = /excel|spreadsheet|is-free|tier-free|__light\b/i;
const CHOSEN = /^--tw-(yellow|pink|lavender|green|blue)/;
const file = path.join(UI, 'whatsapp.css');
const root = postcss.parse(fs.readFileSync(file, 'utf8'));
if (root.first?.type === 'comment' && root.first.text.includes('wa-theme')) throw new Error('whatsapp.css already has the JOE13 colours; build it again first');
let changed = 0;
root.walkDecls(d => {
	if (CHOSEN.test(d.prop) || (d.parent.selector && STATE.test(d.parent.selector))) return;
	const next = recolour(d.value);
	if (next !== d.value) { d.value = next; changed++; }
});
// Dark mode wrote dark text on WhatsApp's light green buttons; on blue it is white, as in the dashboard.
const lchOf = v => { const m = /#([0-9a-f]{6})\b/i.exec(v); return m && toLch([0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255)); };
const isBlue = c => c && c[1] > 0.12 && c[2] > 250 && c[2] < 275 && c[0] > 0.48 && c[0] < 0.75;
const isDark = c => c && c[0] < 0.34;
let whitened = 0;
root.walkRules(rule => {
	rule.each(d => {
		if (d.type !== 'decl') return;
		if (/^--[a-z]+-(on-accent|accent-ink)$/.test(d.prop) && isDark(lchOf(d.value)) && lchOf(d.value)[1] < 0.08) { d.value = '#ffffff'; whitened++; }
	});
	const fill = rule.nodes.find(d => d.type === 'decl' && /^background(-color|-image)?$/.test(d.prop) && (isBlue(lchOf(d.value)) || /^var\(--[a-z]+-accent[,)]/.test(d.value)));
	const text = rule.nodes.find(d => d.type === 'decl' && d.prop === 'color' && isDark(lchOf(d.value)));
	if (!fill || !text) return;
	text.value = '#ffffff';
	fill.value = fill.value.replace(/#[0-9a-f]{6}\b/gi, h => { const c = lchOf(h); return isBlue(c) && c[0] > 0.57 ? '#' + back(fit([0.57, c[1], 262])).map(hex2).join('') : h; });
	whitened++;
});
root.prepend(postcss.comment({ text: 'Colours changed by wa-theme.cjs' }));
fs.writeFileSync(file, root.toString());

// Brand greens written in the scripts (not class names: those only name a rule in whatsapp.css).
const BRAND = /(?<![[_\w(-])#(25d366|00a884|1dab61|1daa61|21c063|008069|128c7e|1b8755|d9fdd3|005c4b|06cf9c|144d37|e8ffe3|4f8d47|10b981|059669|0f8f5b|20b86b)\b/gi;
let inScripts = 0;
(function walk(dir) {
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) { if (!/^(games|joe13|messages)$/.test(e.name)) walk(p); continue; }
		if (!/\.jsx?$/.test(e.name) || /TabIcon|file-icons|showcase|DesktopRail|^theme\.jsx$/.test(e.name)) continue;
		const t = fs.readFileSync(p, 'utf8');
		const n = t
			.replace(BRAND, m => { inScripts++; return recolour(m); })
			.replace(/('--color-[a-z]+-[\w-]+': ')([^'\n]+)(')/g, (all, a, v, b) => { inScripts++; return a + recolour(v) + b; });
		if (n !== t) fs.writeFileSync(p, n);
	}
})(UI);
// The chat wallpaper is a drawing on a beige page.
const paper = path.join(ROOT, 'public', 'bg-whatsapp.svg');
if (fs.existsSync(paper)) fs.writeFileSync(paper, fs.readFileSync(paper, 'utf8').replace(/#F0E9DF/gi, '#EFF2F7'));
console.log(JSON.stringify({ changed, whitened, inScripts, main: recolour('#1daa61 #21c063 #00a884 #d9fdd3 #005c4b #161717 #f0f2f5 #667781 #efeae2') }));
