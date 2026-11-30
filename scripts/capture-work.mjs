/*
 * Sharp, full-page screenshots for the Work section and project pages.
 *
 *   node scripts/capture-work.mjs <out.png> <url> [maxHeightCss=5400]
 *
 * Renders at 1440 CSS px wide with deviceScaleFactor 2 (a 2880 px wide image)
 * and captures the page screen by screen, then stitches the screens.
 * Screen-by-screen is deliberate: capturing the whole page at once makes
 * Chrome resize the viewport, which stretches 100vh heroes.
 *
 * Every screen is shot in a fresh tab (load, walk down so scroll-reveals and
 * lazy images fire, stop at the screen, capture). Headless Chrome tends to
 * stop producing frames after the first capture on animation-heavy pages, and
 * a fresh tab's first capture is reliable. Fixed and sticky elements (headers,
 * chat buttons) are hidden on every screen but the first so they don't repeat.
 * Screens are taken as JPEG q95 with optimizeForSpeed: the PNG path makes
 * headless hang on image-heavy pages at 2x.
 *
 * Needs Chrome and `sharp` (not a project dependency). For sharp, either run
 * it with `npx -y -p sharp@0.33.5 node scripts/capture-work.mjs …`, or point
 * SHARP_FROM at any folder whose node_modules has sharp.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const [out, url, maxArg] = process.argv.slice(2);
if (!out || !url) {
  console.error('usage: node scripts/capture-work.mjs <out.png> <url> [maxHeightCss]');
  process.exit(1);
}
const require = createRequire(process.env.SHARP_FROM ? path.join(process.env.SHARP_FROM, 'x.js') : import.meta.url);
const sharp = require('sharp');

const W = 1440;
const H = 900;
const DPR = Number(process.env.DPR) || 2;
const MAX = Number(maxArg) || 5400;
const PORT = 9300 + Math.floor(Math.random() * 400);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => process.env.DEBUG && console.error('[capture]', ...a);
const withTimeout = (p, ms, what) => Promise.race([p, sleep(ms).then(() => Promise.reject(new Error(`${what} timed out`)))]);

const chrome = spawn(CHROME, [
  '--headless=new',
  '--hide-scrollbars',
  // a real 2x window: Emulation.setDeviceMetricsOverride at 2x makes headless
  // stop producing frames beyond the first screen on heavier pages
  '--force-device-scale-factor=' + DPR,
  `--window-size=${W},${H + 95}`, // headless keeps ~95px of window chrome: this leaves a ~900px viewport
  '--no-first-run',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(path.join(tmpdir(), 'j13-cap-'))}`,
  'about:blank',
], { stdio: 'ignore' });

const api = (p, method = 'GET') => fetch(`http://127.0.0.1:${PORT}${p}`, { method }).then((r) => r.json());
for (let i = 0; i < 50; i++) {
  try { await api('/json/version'); break; } catch { await sleep(200); }
}

// Open a tab, load the page, walk to scroll position y, capture one screen.
async function shoot(y, hideFixed) {
  const tab = (await api('/json/list')).find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method) listeners.forEach((fn) => fn(msg));
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    const loaded = new Promise((r) => listeners.push((m) => m.method === 'Page.loadEventFired' && r()));
    await send('Page.navigate', { url });
    await Promise.race([loaded, sleep(30000)]);
    await sleep(3500); // intros and hero animations
    // What scrolls: the document, or (some landing pages) an inner element.
    const info = await evaluate(`(async () => {
      const doc = document.scrollingElement;
      let sc = doc;
      if (doc.scrollHeight <= innerHeight + 50) {
        let best = 0;
        document.querySelectorAll('body *').forEach(el => {
          const extra = el.scrollHeight - el.clientHeight;
          if (extra > best && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) { best = extra; sc = el; }
        });
      }
      // Slide the content up with a transform rather than scrolling: headless
      // stops producing frames after a real scroll on some pages. Elements still
      // cross the viewport, so scroll-reveals and lazy images fire as usual.
      const host = sc === document.scrollingElement ? document.body : sc.firstElementChild;
      const height = sc.scrollHeight;
      const move = (p) => { host.style.transform = 'translateY(' + (-p) + 'px)'; };
      const end = Math.min(${y}, height - innerHeight);
      for (let p = 0; p < end; p += 450) { move(p); await new Promise(r => setTimeout(r, 220)); }
      move(Math.max(0, end));
      await new Promise(r => setTimeout(r, 1500));
      ${hideFixed ? `document.querySelectorAll('body *').forEach(el => { const p = getComputedStyle(el).position; if (p === 'fixed' || p === 'sticky') el.style.visibility = 'hidden'; });` : ''}
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { height, top: Math.max(0, end), vh: innerHeight };
    })()`);
    const { data } = await withTimeout(send('Page.captureScreenshot', { format: 'jpeg', quality: 95, optimizeForSpeed: true }), 20000, 'capture');
    return { ...info, buf: Buffer.from(data, 'base64') };
  } finally {
    ws.close();
  }
}

try {
  const first = await shoot(0, false);
  const total = Math.min(first.height, MAX);
  log('page height', first.height);
  // the real viewport can be a little shorter than the window: step by it
  const VH = first.vh;
  log('viewport', VH);
  const tiles = [{ buf: first.buf, y: 0 }];
  for (let y = VH; y < total; y += VH) {
    let shot;
    for (let attempt = 0; attempt < 3 && !shot; attempt++) {
      try { shot = await shoot(y, !process.env.KEEP_FIXED); } catch (e) { log('retry', y, e.message); }
    }
    if (!shot) throw new Error('could not capture at ' + y);
    log('tile', y, shot.top);
    tiles.push({ buf: shot.buf, y: shot.top });
    if (shot.top < y) break; // reached the bottom
  }
  const height = Math.min(total, tiles[tiles.length - 1].y + VH);
  const composite = tiles.map((t) => ({ input: t.buf, left: 0, top: t.y * DPR }));
  await sharp({ create: { width: W * DPR, height: height * DPR, channels: 3, background: '#000' } })
    .composite(composite)
    .png()
    .toFile(out);
  console.log(`${out}: ${W * DPR}×${height * DPR}`);
} finally {
  chrome.kill();
}
