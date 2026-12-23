// JOE13 stand-in for So7baFit's WebPushService (browser push when the tab is closed).
// Push needs VAPID keys and a subscriptions table; until those are added, pushes are skipped.
import { Injectable } from '@nestjs/common';

@Injectable()
export class WebPushService {
	async sendToUser(_userId: string, _payload: Record<string, unknown>): Promise<void> {
		return;
	}
}
