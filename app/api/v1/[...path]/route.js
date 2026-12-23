import path from 'path';
import { pathToFileURL } from 'url';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/*
 * The WhatsApp backend (lib/whatsapp, moved from So7baFit's NestJS server) answers every
 * /api/v1/... request. It is loaded with Node's own import, not bundled by Next, so the
 * route and server.mjs share one running backend: one database pool, one set of linked
 * WhatsApp numbers, one socket server.
 */
const entry = pathToFileURL(path.join(process.cwd(), 'lib', 'whatsapp', 'index.js')).href;
const backend = () => import(/* webpackIgnore: true */ entry).then(mod => mod.getWhatsApp());

async function handle(request) {
  try {
    const wa = await backend();
    return await wa.handle(request);
  } catch (error) {
    console.error('[whatsapp] request failed before reaching the backend:', error);
    return Response.json(
      { statusCode: 503, message: 'WhatsApp is not available right now. Check the server log.', error: 'Service Unavailable' },
      { status: 503 },
    );
  }
}

export const GET = handle;
export const HEAD = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
