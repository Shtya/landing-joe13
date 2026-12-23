// Keys the WhatsApp code reads from the environment. When one is not set, a random value is
// made once and kept in storage/whatsapp-keys.json so linked numbers survive restarts.
// Losing that file means scanning the QR code again: back it up, or set the variables.
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { Logger } from '../runtime/nest-common.js';

const logger = new Logger('WhatsAppKeys');
const KEYS = {
	JWT_SECRET: () => randomBytes(48).toString('base64url'),
	WHATSAPP_MEDIA_SIGNING_SECRET: () => randomBytes(48).toString('base64url'),
	WHATSAPP_SESSION_ENCRYPTION_KEY: () => randomBytes(32).toString('base64'),
};

export async function ensureSecrets(storageDir) {
	const missing = Object.keys(KEYS).filter(name => !process.env[name]);
	if (!missing.length) return;
	const file = path.join(storageDir, 'whatsapp-keys.json');
	let saved = {};
	try {
		saved = JSON.parse(await fs.readFile(file, 'utf8'));
	} catch {
		saved = {};
	}
	let changed = false;
	for (const name of missing) {
		if (!saved[name]) {
			saved[name] = KEYS[name]();
			changed = true;
		}
		process.env[name] = saved[name];
	}
	if (changed) {
		await fs.mkdir(storageDir, { recursive: true });
		await fs.writeFile(file, JSON.stringify(saved, null, 2), { mode: 0o600 });
		logger.warn(`Created ${missing.join(', ')} in ${file}. Keep a copy of this file, or set these variables on the server.`);
	}
}
