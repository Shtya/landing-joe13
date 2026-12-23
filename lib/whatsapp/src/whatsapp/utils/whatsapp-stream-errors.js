// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-stream-errors.ts for JOE13 (see WHATSAPP_PORT.md).
import { Logger, StreamableFile } from '../../../runtime/nest-common.js';
import { pipeline } from 'stream';
const CLIENT_ABORT_CODES = new Set(['ERR_STREAM_PREMATURE_CLOSE', 'ECONNRESET', 'EPIPE', 'ECONNABORTED']);
const logger = new Logger('WhatsAppMediaStream');
/** The browser cancelled the request (chat switch, scroll, seek) — not a server fault. */
export function isClientAbortError(error) {
    const err = error;
    return Boolean(err && (CLIENT_ABORT_CODES.has(String(err.code)) || /premature close/i.test(String(err.message))));
}
function logStreamError(error) {
    if (isClientAbortError(error))
        return;
    logger.warn(`Media stream failed: ${error?.message || String(error)}`);
}
export function quietStreamableFile(stream) {
    return new StreamableFile(stream).setErrorLogger(logStreamError);
}
/** `.pipe(res)` leaves read errors unhandled (process-level 'error'); pipeline cleans up both ends. */
export function pipeFileToResponse(stream, res) {
    pipeline(stream, res, error => {
        if (error)
            logStreamError(error);
    });
}
