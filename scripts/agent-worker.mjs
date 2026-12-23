/*
 * Keeps campaigns moving when nobody has the dashboard open:
 *   npm run agent:worker
 * Run it beside the site (pm2, a service, a container).
 */
import './env.mjs';

const url = `${process.env.WORKER_TARGET_URL || 'http://localhost:3000'}/api/agent/tick`;
if (!process.env.CRON_SECRET) {
  console.error('CRON_SECRET is missing. Add it to .env.local first.');
  process.exit(1);
}
console.log(`Agent worker → ${url}`);

for (;;) {
  try {
    const res = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${process.env.CRON_SECRET}` }, signal: AbortSignal.timeout(60000) });
    const body = await res.json();
    if (!res.ok) console.error(new Date().toISOString(), res.status, body.error);
    else if (body.placed || body.finished) console.log(new Date().toISOString(), `placed ${body.placed}, finished ${body.finished}`);
  } catch (err) {
    console.error(new Date().toISOString(), err.message);
  }
  await new Promise((resolve) => setTimeout(resolve, 10000));
}
