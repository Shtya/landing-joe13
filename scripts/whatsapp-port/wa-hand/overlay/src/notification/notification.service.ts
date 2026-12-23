// JOE13 stand-in for So7baFit's NotificationService (the in-app bell). JOE13 has no
// notification centre yet, so saved notifications are skipped. Incoming-message alerts in the
// WhatsApp screen do not depend on this: they come over the WhatsApp socket.
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationService {
	private readonly logger = new Logger('Notifications');

	async create(dto: { type?: string; title?: string; userId?: string }): Promise<null> {
		this.logger.debug(`Skipped in-app notification "${dto?.title || dto?.type || ''}" for ${dto?.userId || 'all'}`);
		return null;
	}
}
