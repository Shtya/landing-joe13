// Converted from So7baFit backend/src/whatsapp/services/whatsapp-session.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, Logger } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { promises as fsp } from 'fs';
import * as path from 'path';
import { WhatsAppProviderSession } from '../entities/whatsapp.entity.js';
import { resolveWppUserDataDir } from '../utils/whatsapp-browser-profile.js';
export class WhatsAppSessionService {
    constructor(repo) {
        this.repo = repo;
        this.logger = new Logger(WhatsAppSessionService.name);
        this.algorithm = 'aes-256-gcm';
    }
    getKey() {
        const raw = process.env.WHATSAPP_SESSION_ENCRYPTION_KEY;
        if (!raw)
            throw new Error('WHATSAPP_SESSION_ENCRYPTION_KEY is not configured');
        const key = Buffer.from(raw, 'base64');
        if (key.length !== 32) {
            throw new Error('WHATSAPP_SESSION_ENCRYPTION_KEY must decode to 32 bytes');
        }
        return key;
    }
    encrypt(value) {
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv(this.algorithm, this.getKey(), iv);
        const encrypted = Buffer.concat([
            cipher.update(JSON.stringify(value), 'utf8'),
            cipher.final(),
        ]);
        return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64');
    }
    decrypt(encoded) {
        const payload = Buffer.from(encoded, 'base64');
        const iv = payload.subarray(0, 12);
        const tag = payload.subarray(12, 28);
        const ciphertext = payload.subarray(28);
        const decipher = crypto.createDecipheriv(this.algorithm, this.getKey(), iv);
        decipher.setAuthTag(tag);
        return JSON.parse(Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8'));
    }
    async load(accountId, providerName) {
        const row = await this.repo.findOne({
            where: { accountId, providerName, isActive: true },
        });
        return row ? this.decrypt(row.encryptedData) : undefined;
    }
    async save(accountId, providerName, data) {
        let row = await this.repo.findOne({ where: { accountId, providerName } });
        if (!row)
            row = this.repo.create({ accountId, providerName });
        row.encryptedData = this.encrypt(data);
        row.isActive = true;
        row.keyVersion = 1;
        await this.repo.save(row);
        return true;
    }
    async clear(accountId, providerName) {
        await this.repo.update({ accountId, providerName }, { isActive: false });
        return true;
    }
    /** Hard-delete the encrypted row — used when the account itself is removed. */
    async remove(accountId, providerName) {
        await this.repo.delete({ accountId, providerName });
        return true;
    }
    /** Multi-device WhatsApp keeps its linked-device keys in the Chromium profile,
     *  not in wppconnect's setToken hook — so this table stays empty for it. Boot
     *  restore must look at the profile on disk too, otherwise a restart always
     *  falls back to a QR scan even though the session is still usable. */
    async hasActiveSession(accountId, providerName = 'wppconnect') {
        const row = await this.repo.findOne({
            where: { accountId, providerName, isActive: true },
            select: ['id'],
        });
        if (row)
            return true;
        if (providerName === 'baileys') {
            const root = path.resolve(process.env.WHATSAPP_BAILEYS_DIR ||
                process.env.WHATSAPP_TOKEN_FOLDER ||
                path.join(process.cwd(), 'tokens', 'baileys'));
            try {
                const stats = await fsp.stat(path.join(root, accountId, 'creds.json'));
                return stats.isFile();
            }
            catch {
                return false;
            }
        }
        if (providerName !== 'wppconnect')
            return false;
        try {
            const stats = await fsp.stat(path.join(resolveWppUserDataDir(accountId), 'Default', 'IndexedDB'));
            return stats.isDirectory();
        }
        catch {
            return false;
        }
    }
    createWppTokenStore(accountId) {
        return {
            getToken: (_sessionName) => this.load(accountId, 'wppconnect'),
            setToken: async (_sessionName, tokenData) => {
                if (!tokenData)
                    return false;
                try {
                    return await this.save(accountId, 'wppconnect', tokenData);
                }
                catch (error) {
                    this.logger.warn(`Failed to save WPP token for ${accountId}: ${error instanceof Error ? error.message : String(error)}`);
                    return false;
                }
            },
            removeToken: (_sessionName) => this.clear(accountId, 'wppconnect'),
            listTokens: async () => {
                const token = await this.load(accountId, 'wppconnect');
                return token ? [accountId] : [];
            },
        };
    }
}
/* Converted from the Nest decorators of WhatsAppSessionService; read by lib/whatsapp/runtime. */
WhatsAppSessionService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (WhatsAppProviderSession), name: "repo" },
    ],
};
