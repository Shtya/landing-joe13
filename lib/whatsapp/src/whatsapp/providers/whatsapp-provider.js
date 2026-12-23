// Converted from So7baFit backend/src/whatsapp/providers/whatsapp-provider.ts for JOE13 (see WHATSAPP_PORT.md).
/** The live socket cannot do this right now (offline) or at all (provider lacks it). */
export class WhatsAppProviderUnavailableError extends Error {
    constructor(reason, message) {
        super(message);
        this.reason = reason;
    }
}
