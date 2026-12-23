// Converted from So7baFit backend/src/phone-intelligence/phone-credentials.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Injectable, ServiceUnavailableException, } from '../../runtime/nest-common.js';
import { ConfigService } from '../../runtime/nest-config.js';
import { InjectRepository } from '../../runtime/nest-typeorm.js';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { PhoneIntelligenceCredential } from './entities/phone-intelligence.entity.js';
import { getProviderCatalog, PHONE_CREDENTIAL_PROVIDERS, PHONE_PROVIDER_CATALOG, } from './phone-provider-catalog.js';
export class PhoneCredentialsService {
    constructor(credentialRepo, config) {
        this.credentialRepo = credentialRepo;
        this.config = config;
    }
    catalog() {
        return PHONE_PROVIDER_CATALOG.map(item => ({
            id: item.id,
            name: item.name,
            purposeEn: item.purposeEn,
            purposeAr: item.purposeAr,
            docsUrl: item.docsUrl,
            signupUrl: item.signupUrl,
            stepsEn: item.stepsEn,
            stepsAr: item.stepsAr,
            fields: item.fields.map(f => ({
                key: f.key,
                labelEn: f.labelEn,
                labelAr: f.labelAr,
                placeholder: f.placeholder,
                secret: Boolean(f.secret),
            })),
        }));
    }
    async listStatus() {
        const statuses = await Promise.all(PHONE_CREDENTIAL_PROVIDERS.map(provider => this.credentialStatus(provider)));
        return {
            providers: statuses,
            catalog: this.catalog(),
            localCarrierGuess: true,
            ddgSearchEnabled: !['0', 'false', 'no', 'off'].includes(String(this.config.get('PHONE_DDG_SEARCH') ?? 'true').toLowerCase()),
            note: 'Keys are encrypted at rest. Env vars still work as fallback if no DB key is saved.',
        };
    }
    async credentialStatus(provider) {
        const id = this.assertProvider(provider);
        const catalog = getProviderCatalog(id);
        const stored = await this.credentialRepo.findOne({ where: { provider: id } });
        const envPayload = this.envPayload(id);
        const envConfigured = this.isPayloadComplete(id, envPayload);
        return {
            provider: id,
            name: catalog.name,
            configured: Boolean(stored) || envConfigured,
            lastFour: stored?.keyLastFour || this.maskFromPayload(envPayload),
            source: stored ? 'database' : envConfigured ? 'environment' : null,
            updatedAt: stored?.updatedAt || null,
            fields: catalog.fields.map(f => f.key),
        };
    }
    async saveCredential(userId, provider, fields) {
        const id = this.assertProvider(provider);
        const catalog = getProviderCatalog(id);
        const normalized = {};
        for (const field of catalog.fields) {
            const raw = String(fields?.[field.key] ?? '').trim();
            const min = field.minLength || 4;
            if (!raw || raw.length < min) {
                throw new BadRequestException(`${field.labelEn} is required (min ${min} characters)`);
            }
            normalized[field.key] = raw;
        }
        let stored = await this.credentialRepo.findOne({ where: { provider: id } });
        if (!stored)
            stored = this.credentialRepo.create({ provider: id });
        stored.encryptedPayload = this.encrypt(JSON.stringify(normalized));
        stored.keyLastFour = this.maskFromPayload(normalized);
        stored.updatedBy = userId || null;
        await this.credentialRepo.save(stored);
        return this.credentialStatus(id);
    }
    async removeCredential(provider) {
        const id = this.assertProvider(provider);
        await this.credentialRepo.delete({ provider: id });
        return this.credentialStatus(id);
    }
    /** Resolve secrets for runtime API calls (DB first, then env). */
    async resolve(provider) {
        const stored = await this.credentialRepo.findOne({ where: { provider } });
        if (stored) {
            try {
                const parsed = JSON.parse(this.decrypt(stored.encryptedPayload));
                if (this.isPayloadComplete(provider, parsed))
                    return parsed;
            }
            catch {
                throw new ServiceUnavailableException(`Saved ${provider} credentials cannot be decrypted. Save them again from Phone Check settings.`);
            }
        }
        const envPayload = this.envPayload(provider);
        return this.isPayloadComplete(provider, envPayload) ? envPayload : null;
    }
    assertProvider(provider) {
        if (!PHONE_CREDENTIAL_PROVIDERS.includes(provider)) {
            throw new BadRequestException('Unsupported phone intelligence provider');
        }
        return provider;
    }
    isPayloadComplete(provider, payload) {
        const catalog = getProviderCatalog(provider);
        if (!catalog)
            return false;
        return catalog.fields.every(f => Boolean(String(payload?.[f.key] || '').trim()));
    }
    envPayload(provider) {
        switch (provider) {
            case 'twilio':
                return {
                    accountSid: this.config.get('TWILIO_ACCOUNT_SID')?.trim() || '',
                    authToken: this.config.get('TWILIO_AUTH_TOKEN')?.trim() || '',
                };
            case 'abstract':
                return { apiKey: this.config.get('ABSTRACT_API_KEY')?.trim() || '' };
            case 'numverify':
                return { apiKey: this.config.get('NUMVERIFY_API_KEY')?.trim() || '' };
            case 'serpapi':
                return { apiKey: this.config.get('SERPAPI_API_KEY')?.trim() || '' };
            case 'google_cse':
                return {
                    apiKey: this.config.get('GOOGLE_CSE_API_KEY')?.trim() || '',
                    cx: this.config.get('GOOGLE_CSE_CX')?.trim() || '',
                };
            default:
                return {};
        }
    }
    maskFromPayload(payload) {
        const secret = payload.authToken || payload.apiKey || payload.accountSid || Object.values(payload)[0];
        if (!secret || secret.length < 4)
            return null;
        return secret.slice(-4);
    }
    encryptionKey() {
        const jwtSecret = this.config.get('JWT_SECRET') || 'so7bafit-dev-secret';
        return createHash('sha256')
            .update(`so7bafit:phone-intelligence-credentials:${jwtSecret}`)
            .digest();
    }
    encrypt(value) {
        const iv = randomBytes(12);
        const cipher = createCipheriv('aes-256-gcm', this.encryptionKey(), iv);
        const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
        return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64');
    }
    decrypt(value) {
        const payload = Buffer.from(value, 'base64');
        const iv = payload.subarray(0, 12);
        const tag = payload.subarray(12, 28);
        const ciphertext = payload.subarray(28);
        const decipher = createDecipheriv('aes-256-gcm', this.encryptionKey(), iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    }
}
/* Converted from the Nest decorators of PhoneCredentialsService; read by lib/whatsapp/runtime. */
PhoneCredentialsService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (PhoneIntelligenceCredential), name: "credentialRepo" },
        { type: () => (ConfigService), name: "config" },
    ],
};
