// Converted from So7baFit backend/src/ai-content-studio/services/studio-secrets.service.ts for JOE13 (see WHATSAPP_PORT.md).
// JOE13 stand-in for So7baFit's StudioSecretsService (AI provider keys shared with the content
// studio). JOE13 has no studio, so there are no shared keys: the voice changer keeps its own
// encrypted keys in whatsapp_voice_changer_credentials.
import { Injectable } from '../../../runtime/nest-common.js';
export class StudioSecretsService {
    async getDbSecrets(_userId) {
        return {};
    }
    async upsertSecrets(_userId, _patch) {
        return;
    }
}
/* Converted from the Nest decorators of StudioSecretsService; read by lib/whatsapp/runtime. */
StudioSecretsService.__nest = {
    kind: 'service',
};
