// Converted from So7baFit backend/src/whatsapp/providers/baileys-loader.ts for JOE13 (see WHATSAPP_PORT.md).
import { patchBaileysProto } from './baileys-proto-extras.js';
let modulePromise = null;
/** Baileys is ESM-only — keep a native dynamic import under Nest CJS. */
const nativeImport = new Function('specifier', 'return import(specifier);');
export const loadBaileysModule = async () => {
    if (!modulePromise) {
        modulePromise = nativeImport('@whiskeysockets/baileys').then((mod) => {
            // read message fields newer than this Baileys (sound stickers); see baileys-proto-extras
            patchBaileysProto(mod.proto);
            return mod;
        });
    }
    return modulePromise;
};
