// Runs the site with the WhatsApp live connection on the same port.
//   npm run dev     → node server.mjs          (development, hot reload)
//   npm run start   → node server.mjs --prod   (after npm run build)
// `next dev` / `next start` still work for the rest of the site, but WhatsApp then
// gets no live updates (new messages appear only after a refresh).
import http from 'http';
import next from 'next';
import './scripts/env.mjs';

const dev = !process.argv.includes('--prod');
const port = Number(process.env.PORT || 3000);
// Next.js sends some requests back to itself at this name, so listen where it resolves.
const hostname = process.env.NEXT_HOSTNAME || 'localhost';
const listenOn = process.env.HOST; // unset: every address, as `next start`

const app = next({ dev, hostname, port });
await app.prepare();
const handle = app.getRequestHandler();
const upgrade = app.getUpgradeHandler();

const server = http.createServer((req, res) => handle(req, res));
// socket.io takes its own /socket.io/ upgrades; everything else (hot reload) goes to Next.
server.on('upgrade', (req, socket, head) => {
  if (req.url?.startsWith('/socket.io/')) return;
  upgrade(req, socket, head);
});

// A WhatsApp failure is logged and the rest of the site keeps working.
const whatsapp = import('./lib/whatsapp/index.js')
  .then(({ getWhatsApp }) => getWhatsApp({ httpServer: server }))
  .catch(error => {
    console.error('[whatsapp] did not start; the rest of the site keeps working.', error);
    return null;
  });

const ready = () => {
  console.log(`> Ready on http://localhost:${port} (${dev ? 'development' : 'production'})`);
};
if (listenOn) server.listen(port, listenOn, ready);
else server.listen(port, ready);

let closing = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    if (closing) return;
    closing = true;
    const wa = await whatsapp;
    await Promise.race([wa?.shutdown(signal), new Promise(r => setTimeout(r, 8000))]).catch(() => undefined);
    server.close();
    process.exit(0);
  });
}
