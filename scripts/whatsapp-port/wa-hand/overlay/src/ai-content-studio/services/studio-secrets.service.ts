// JOE13 stand-in for So7baFit's StudioSecretsService (AI provider keys shared with the content
// studio). JOE13 has no studio, so there are no shared keys: the voice changer keeps its own
// encrypted keys in whatsapp_voice_changer_credentials.
import { Injectable } from '@nestjs/common';

export type StudioSecretsPayload = Record<string, string | undefined>;

@Injectable()
export class StudioSecretsService {
	async getDbSecrets(_userId: string): Promise<StudioSecretsPayload> {
		return {};
	}

	async upsertSecrets(_userId: string, _patch: StudioSecretsPayload): Promise<void> {
		return;
	}
}
