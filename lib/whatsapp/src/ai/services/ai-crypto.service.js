// Converted from So7baFit backend/src/ai/services/ai-crypto.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { Injectable } from '../../../runtime/nest-common.js';
import { ConfigService } from '../../../runtime/nest-config.js';
export class AiCryptoService {
    constructor(config) {
        this.config = config;
    }
    encryptionKey() {
        const dedicated = this.config.get('AI_MODULE_ENCRYPTION_KEY')?.trim();
        if (dedicated) {
            const key = Buffer.from(dedicated, 'base64');
            if (key.length !== 32) {
                throw new Error('AI_MODULE_ENCRYPTION_KEY must decode to 32 bytes');
            }
            return key;
        }
        const jwtSecret = this.config.get('JWT_SECRET') || 'so7bafit-dev-secret';
        return createHash('sha256').update(`so7bafit:ai-module-secrets:${jwtSecret}`).digest();
    }
    encrypt(value) {
        const iv = randomBytes(12);
        const cipher = createCipheriv('aes-256-gcm', this.encryptionKey(), iv);
        const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
        return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64');
    }
    decrypt(encoded) {
        const payload = Buffer.from(encoded, 'base64');
        const iv = payload.subarray(0, 12);
        const tag = payload.subarray(12, 28);
        const ciphertext = payload.subarray(28);
        const decipher = createDecipheriv('aes-256-gcm', this.encryptionKey(), iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    }
    last4(value) {
        if (!value)
            return null;
        const trimmed = value.trim();
        if (trimmed.length <= 4)
            return trimmed;
        return trimmed.slice(-4);
    }
    mask(value) {
        const last = this.last4(value);
        return last ? `••••••••${last}` : null;
    }
}
/* Converted from the Nest decorators of AiCryptoService; read by lib/whatsapp/runtime. */
AiCryptoService.__nest = {
    kind: 'service',
    inject: [
        { type: () => (ConfigService), name: "config" },
    ],
};
