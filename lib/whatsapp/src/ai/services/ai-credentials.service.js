// Converted from So7baFit backend/src/ai/services/ai-credentials.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { Repository } from 'typeorm';
import { AiProviderCredentialEntity } from '../entities/ai.entity.js';
import { AiCryptoService } from './ai-crypto.service.js';
import { aiNotConfigured } from '../ai.errors.js';
export class AiCredentialsService {
    constructor(repo, crypto) {
        this.repo = repo;
        this.crypto = crypto;
    }
    async publicStatus(workspaceId, provider) {
        const row = await this.repo.findOne({ where: { workspaceId, provider } });
        if (!row) {
            return { provider, configured: false, last4: null, verifiedAt: null, updatedAt: null };
        }
        return {
            provider,
            configured: true,
            last4: row.keyLast4,
            masked: row.keyLast4 ? `••••••••${row.keyLast4}` : '••••',
            verifiedAt: row.verifiedAt,
            updatedAt: row.updatedAt,
        };
    }
    async save(workspaceId, provider, apiKey, userId) {
        const normalized = String(apiKey || '').trim();
        if (!normalized)
            throw aiNotConfigured(provider);
        let row = await this.repo.findOne({ where: { workspaceId, provider } });
        if (!row)
            row = this.repo.create({ workspaceId, provider });
        row.encryptedApiKey = this.crypto.encrypt(normalized);
        row.keyLast4 = this.crypto.last4(normalized);
        row.updatedBy = userId || null;
        row.verifiedAt = null;
        await this.repo.save(row);
        return this.publicStatus(workspaceId, provider);
    }
    async markVerified(workspaceId, provider) {
        await this.repo.update({ workspaceId, provider }, { verifiedAt: new Date() });
        return this.publicStatus(workspaceId, provider);
    }
    async remove(workspaceId, provider) {
        await this.repo.delete({ workspaceId, provider });
        return { provider, configured: false, last4: null };
    }
    async getApiKey(workspaceId, provider) {
        const row = await this.repo.findOne({ where: { workspaceId, provider } });
        if (!row?.encryptedApiKey)
            throw aiNotConfigured(provider);
        try {
            const key = this.crypto.decrypt(row.encryptedApiKey)?.trim();
            if (!key)
                throw aiNotConfigured(provider);
            return key;
        }
        catch (err) {
            if (err?.aiCode === 'AI_NOT_CONFIGURED')
                throw err;
            throw aiNotConfigured(provider);
        }
    }
}
/* Converted from the Nest decorators of AiCredentialsService; read by lib/whatsapp/runtime. */
AiCredentialsService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (AiProviderCredentialEntity), name: "repo" },
        { type: () => (AiCryptoService), name: "crypto" },
    ],
};
