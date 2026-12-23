// Converted from So7baFit backend/src/transcription/transcription.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadGatewayException, BadRequestException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException, } from '../../runtime/nest-common.js';
import { ConfigService } from '../../runtime/nest-config.js';
import { InjectRepository } from '../../runtime/nest-typeorm.js';
import axios from 'axios';
import { Transcription, TranscriptionProviderCredential, } from '../../entities/transcription.entity.js';
import FormData from 'form-data';
import * as crypto from 'crypto';
import { createReadStream } from 'fs';
import { readFile, unlink } from 'fs/promises';
import { Repository } from 'typeorm';
import { AiFreeService } from '../ai-free/ai-free.service.js';
const CLOUD_PROVIDERS = ['groq', 'deepgram', 'assemblyai'];
export class TranscriptionService {
    constructor(transcriptionRepo, credentialRepo, config, aiFree) {
        this.transcriptionRepo = transcriptionRepo;
        this.credentialRepo = credentialRepo;
        this.config = config;
        this.aiFree = aiFree;
        this.logger = new Logger(TranscriptionService.name);
    }
    counts(text) {
        const trimmed = text.trim();
        return {
            wordCount: trimmed ? trimmed.split(/\s+/u).length : 0,
            characterCount: text.length,
        };
    }
    serviceError(error, fallback) {
        const data = error?.response?.data;
        const nested = data?.error;
        if (typeof nested === 'string' && nested.trim())
            return nested;
        if (nested?.message)
            return nested.message;
        if (typeof data?.detail === 'string' && data.detail.trim())
            return data.detail;
        if (typeof data?.message === 'string' && data.message.trim())
            return data.message;
        if (Array.isArray(data?.message) && data.message.length) {
            return data.message.map(String).join(', ');
        }
        if (error instanceof Error && error.message)
            return error.message;
        return fallback;
    }
    credentialEncryptionKey() {
        const configured = this.config.get('TRANSCRIPTION_CREDENTIAL_ENCRYPTION_KEY')?.trim();
        if (configured) {
            const key = Buffer.from(configured, 'base64');
            if (key.length !== 32) {
                throw new ServiceUnavailableException('TRANSCRIPTION_CREDENTIAL_ENCRYPTION_KEY must be a base64-encoded 32-byte key');
            }
            return key;
        }
        const jwtSecret = this.config.get('JWT_SECRET');
        if (!jwtSecret) {
            throw new ServiceUnavailableException('Configure TRANSCRIPTION_CREDENTIAL_ENCRYPTION_KEY before saving provider keys');
        }
        return crypto
            .createHash('sha256')
            .update(`so7bafit:transcription-credentials:${jwtSecret}`)
            .digest();
    }
    encryptCredential(value) {
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', this.credentialEncryptionKey(), iv);
        const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
        return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64');
    }
    decryptCredential(value) {
        const payload = Buffer.from(value, 'base64');
        const iv = payload.subarray(0, 12);
        const tag = payload.subarray(12, 28);
        const ciphertext = payload.subarray(28);
        const decipher = crypto.createDecipheriv('aes-256-gcm', this.credentialEncryptionKey(), iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    }
    assertCloudProvider(provider) {
        if (!CLOUD_PROVIDERS.includes(provider)) {
            throw new BadRequestException('Unsupported cloud transcription provider');
        }
    }
    providerEnvironmentKey(provider) {
        const names = {
            groq: 'GROQ_API_KEY',
            deepgram: 'DEEPGRAM_API_KEY',
            assemblyai: 'ASSEMBLYAI_API_KEY',
        };
        return this.config.get(names[provider])?.trim() || '';
    }
    async resolveProviderApiKey(provider) {
        const stored = await this.credentialRepo.findOne({ where: { provider } });
        if (stored) {
            try {
                return this.decryptCredential(stored.encryptedApiKey);
            }
            catch {
                throw new ServiceUnavailableException(`The saved ${provider} key cannot be decrypted. Save it again from Transcript settings.`);
            }
        }
        return this.providerEnvironmentKey(provider);
    }
    async credentialStatus(provider) {
        this.assertCloudProvider(provider);
        const stored = await this.credentialRepo.findOne({ where: { provider } });
        const environmentKey = this.providerEnvironmentKey(provider);
        return {
            configured: Boolean(stored || environmentKey),
            lastFour: stored?.keyLastFour || (environmentKey ? environmentKey.slice(-4) : null),
            source: stored ? 'database' : environmentKey ? 'environment' : null,
            updatedAt: stored?.updatedAt || null,
        };
    }
    /** Stored transcription key only — env fallback stays with the caller. */
    async tryReadStoredApiKey(provider) {
        if (!CLOUD_PROVIDERS.includes(provider))
            return null;
        const stored = await this.credentialRepo.findOne({ where: { provider } });
        if (!stored?.encryptedApiKey)
            return null;
        try {
            const key = this.decryptCredential(stored.encryptedApiKey)?.trim();
            if (!key)
                return null;
            return { key, lastFour: stored.keyLastFour || key.slice(-4) };
        }
        catch {
            return null;
        }
    }
    async saveCredential(userId, provider, apiKey) {
        this.assertCloudProvider(provider);
        const normalized = apiKey.trim();
        let stored = await this.credentialRepo.findOne({ where: { provider } });
        if (!stored)
            stored = this.credentialRepo.create({ provider });
        stored.encryptedApiKey = this.encryptCredential(normalized);
        stored.keyLastFour = normalized.slice(-4);
        stored.updatedBy = userId;
        await this.credentialRepo.save(stored);
        return this.credentialStatus(provider);
    }
    async removeCredential(provider) {
        this.assertCloudProvider(provider);
        await this.credentialRepo.delete({ provider });
        return this.credentialStatus(provider);
    }
    async transcribeLocal(file, language, customVocabulary) {
        const serviceUrl = this.config.get('TRANSCRIPTION_SERVICE_URL') || 'http://127.0.0.1:8000';
        const internalKey = this.config.get('TRANSCRIPTION_SERVICE_API_KEY') || '';
        const form = new FormData();
        form.append('file', createReadStream(file.path), {
            filename: file.originalname,
            contentType: file.mimetype,
        });
        form.append('language', language);
        if (customVocabulary)
            form.append('custom_vocabulary', customVocabulary);
        try {
            const response = await axios.post(`${serviceUrl.replace(/\/$/, '')}/transcribe`, form, {
                headers: {
                    ...form.getHeaders(),
                    ...(internalKey ? { 'x-internal-api-key': internalKey } : {}),
                },
                timeout: Number(this.config.get('TRANSCRIPTION_TIMEOUT_MS')) || 1_800_000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
            });
            return response.data;
        }
        catch (error) {
            throw new BadGatewayException(`Local transcription failed: ${String(this.serviceError(error, 'unknown error')).slice(0, 500)}`);
        }
    }
    async transcribeGroq(file, language, customVocabulary) {
        const apiKey = await this.resolveProviderApiKey('groq');
        if (!apiKey) {
            throw new ServiceUnavailableException('Groq is not configured. Add GROQ_API_KEY to backend/.env and restart the backend.');
        }
        if (file.size > 25 * 1024 * 1024) {
            throw new BadRequestException('Groq free tier accepts files up to 25 MB');
        }
        const startedAt = Date.now();
        const form = new FormData();
        form.append('file', createReadStream(file.path), {
            filename: file.originalname,
            contentType: file.mimetype,
        });
        form.append('model', this.config.get('GROQ_TRANSCRIPTION_MODEL') || 'whisper-large-v3-turbo');
        form.append('response_format', 'verbose_json');
        form.append('temperature', '0');
        if (language !== 'auto')
            form.append('language', language);
        if (customVocabulary)
            form.append('prompt', customVocabulary);
        try {
            const response = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', form, {
                headers: {
                    ...form.getHeaders(),
                    Authorization: `Bearer ${apiKey}`,
                },
                timeout: 600_000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
            });
            return {
                text: response.data.text,
                language: response.data.language,
                duration_seconds: Number(response.data.duration) || 0,
                processing_time_seconds: (Date.now() - startedAt) / 1000,
            };
        }
        catch (error) {
            throw new BadGatewayException(`Groq transcription failed: ${String(this.serviceError(error, 'unknown error')).slice(0, 500)}`);
        }
    }
    async transcribeDeepgram(file) {
        const apiKey = await this.resolveProviderApiKey('deepgram');
        if (!apiKey) {
            throw new ServiceUnavailableException('Deepgram is not configured. Save a Deepgram API key from Transcript settings.');
        }
        const startedAt = Date.now();
        try {
            const response = await axios.post('https://api.deepgram.com/v1/listen', createReadStream(file.path), {
                headers: {
                    Authorization: `Token ${apiKey}`,
                    'Content-Type': file.mimetype || 'application/octet-stream',
                },
                params: {
                    model: this.config.get('DEEPGRAM_TRANSCRIPTION_MODEL') || 'nova-3',
                    detect_language: true,
                    smart_format: true,
                    punctuate: true,
                },
                timeout: 600_000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
            });
            const channel = response.data?.results?.channels?.[0];
            const alternative = channel?.alternatives?.[0];
            return {
                text: alternative?.transcript || '',
                language: channel?.detected_language || response.data?.metadata?.detected_language,
                duration_seconds: Number(response.data?.metadata?.duration) || 0,
                processing_time_seconds: (Date.now() - startedAt) / 1000,
            };
        }
        catch (error) {
            throw new BadGatewayException(`Deepgram transcription failed: ${String(this.serviceError(error, 'unknown error')).slice(0, 500)}`);
        }
    }
    async transcribeAssemblyAI(file, language = 'auto') {
        const apiKey = await this.resolveProviderApiKey('assemblyai');
        if (!apiKey) {
            throw new ServiceUnavailableException('AssemblyAI is not configured. Save an AssemblyAI API key from Transcript settings.');
        }
        const startedAt = Date.now();
        const headers = { authorization: apiKey };
        try {
            const bytes = await readFile(file.path);
            if (!bytes.length) {
                throw new BadRequestException('Audio file is empty');
            }
            const upload = await axios.post('https://api.assemblyai.com/v2/upload', bytes, {
                headers: {
                    ...headers,
                    'Content-Type': 'application/octet-stream',
                    'Content-Length': String(bytes.length),
                },
                timeout: 600_000,
                maxBodyLength: Infinity,
                maxContentLength: Infinity,
            });
            const uploadUrl = upload.data?.upload_url;
            if (!uploadUrl)
                throw new Error('AssemblyAI did not return an upload URL');
            const createTranscript = async (payload) => {
                const created = await axios.post('https://api.assemblyai.com/v2/transcript', payload, { headers, timeout: 30_000 });
                const transcriptId = created.data?.id;
                if (!transcriptId)
                    throw new Error('AssemblyAI did not return a transcript id');
                return transcriptId;
            };
            const basePayload = {
                audio_url: uploadUrl,
                speech_models: ['universal-3-5-pro', 'universal-2'],
            };
            if (language === 'ar' || language === 'en') {
                basePayload.language_code = language;
            }
            else {
                basePayload.language_detection = true;
            }
            let transcriptId = await createTranscript(basePayload);
            const deadline = Date.now() + 1_800_000;
            let retriedWithoutDetection = false;
            while (Date.now() < deadline) {
                const response = await axios.get(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, { headers, timeout: 30_000 });
                const status = response.data?.status;
                if (status === 'completed') {
                    return {
                        text: response.data.text || '',
                        language: response.data.language_code,
                        duration_seconds: Number(response.data.audio_duration) || 0,
                        processing_time_seconds: (Date.now() - startedAt) / 1000,
                    };
                }
                if (status === 'error') {
                    const errText = String(response.data?.error || 'AssemblyAI transcription failed');
                    const detectionFailed = !retriedWithoutDetection &&
                        /language_detection/i.test(errText) &&
                        language === 'auto';
                    if (detectionFailed) {
                        retriedWithoutDetection = true;
                        transcriptId = await createTranscript({
                            audio_url: uploadUrl,
                            speech_models: ['universal-3-5-pro', 'universal-2'],
                            language_code: 'ar',
                        });
                        continue;
                    }
                    throw new Error(errText);
                }
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            throw new Error('AssemblyAI transcription timed out');
        }
        catch (error) {
            if (error instanceof HttpException)
                throw error;
            throw new BadGatewayException(`AssemblyAI transcription failed: ${String(this.serviceError(error, 'unknown error')).slice(0, 500)}`);
        }
    }
    async firstAvailableCloudProvider() {
        for (const provider of CLOUD_PROVIDERS) {
            try {
                const key = await this.resolveProviderApiKey(provider);
                if (key)
                    return provider;
            }
            catch {
                // Skip providers with broken stored keys.
            }
        }
        return null;
    }
    defaultTranscriptionProvider() {
        const configured = this.config.get('TRANSCRIPTION_DEFAULT_PROVIDER')?.trim().toLowerCase();
        if (configured && ['local', ...CLOUD_PROVIDERS].includes(configured)) {
            return configured;
        }
        return 'groq';
    }
    isLocalTranscriptionUnavailable(error) {
        const code = String(error?.code || '');
        if (['ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'ETIMEDOUT'].includes(code)) {
            return true;
        }
        const message = this.serviceError(error, '');
        return /ECONNREFUSED|ECONNRESET|ENOTFOUND|ETIMEDOUT|connect ECONNREFUSED|Local transcription failed: connect/i.test(message);
    }
    async runTranscriptionProvider(provider, file, language, customVocabulary) {
        switch (provider) {
            case 'groq':
                return this.transcribeGroq(file, language, customVocabulary);
            case 'deepgram':
                return this.transcribeDeepgram(file);
            case 'assemblyai':
                return this.transcribeAssemblyAI(file, language);
            default:
                return this.transcribeLocal(file, language, customVocabulary);
        }
    }
    async transcribe(userId, file, dto) {
        const language = dto?.language || 'auto';
        const provider = dto?.provider || this.defaultTranscriptionProvider();
        const customVocabulary = dto?.customVocabulary?.trim() || undefined;
        if (!['auto', 'ar', 'en'].includes(language)) {
            await unlink(file.path).catch(() => { });
            throw new BadRequestException('language must be auto, ar, or en');
        }
        if (!['local', 'groq', 'deepgram', 'assemblyai'].includes(provider)) {
            await unlink(file.path).catch(() => { });
            throw new BadRequestException('provider must be local, groq, deepgram, or assemblyai');
        }
        if ((dto?.customVocabulary?.length || 0) > 4000) {
            await unlink(file.path).catch(() => { });
            throw new BadRequestException('customVocabulary is too long');
        }
        let result;
        let usedProvider = provider;
        try {
            try {
                result = await this.runTranscriptionProvider(provider, file, language, customVocabulary);
            }
            catch (error) {
                if (provider === 'local' && this.isLocalTranscriptionUnavailable(error)) {
                    const fallback = await this.firstAvailableCloudProvider();
                    if (!fallback)
                        throw error;
                    this.logger.warn(`Local whisper unavailable at ${this.config.get('TRANSCRIPTION_SERVICE_URL') || 'http://127.0.0.1:8000'}; falling back to ${fallback}`);
                    result = await this.runTranscriptionProvider(fallback, file, language, customVocabulary);
                    usedProvider = fallback;
                }
                else {
                    throw error;
                }
            }
        }
        finally {
            await unlink(file.path).catch(() => { });
        }
        if (typeof result.text !== 'string') {
            throw new BadGatewayException('Transcription service returned an invalid response');
        }
        const counts = this.counts(result.text);
        const record = this.transcriptionRepo.create({
            userId,
            originalFileName: file.originalname,
            provider: usedProvider,
            text: result.text,
            requestedLanguage: language,
            detectedLanguage: result.language || null,
            customVocabulary: customVocabulary || null,
            durationSeconds: Number(result.duration_seconds) || 0,
            processingTimeSeconds: Number(result.processing_time_seconds) || 0,
            ...counts,
        });
        return this.transcriptionRepo.save(record);
    }
    async createFromText(userId, dto) {
        const text = String(dto?.text || '').trim();
        if (!text)
            throw new BadRequestException('text is required');
        if (text.length > 2_000_000) {
            throw new BadRequestException('Transcript text is too long');
        }
        const language = dto?.language || 'auto';
        if (!['auto', 'ar', 'en'].includes(language)) {
            throw new BadRequestException('language must be auto, ar, or en');
        }
        const originalFileName = String(dto?.originalFileName || 'whatsapp-selection.txt').slice(0, 255);
        const record = this.transcriptionRepo.create({
            userId,
            originalFileName,
            provider: 'local',
            text,
            requestedLanguage: language,
            detectedLanguage: null,
            customVocabulary: null,
            durationSeconds: 0,
            processingTimeSeconds: 0,
            ...this.counts(text),
        });
        return this.transcriptionRepo.save(record);
    }
    async list(userId, limit = 25) {
        const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
        return this.transcriptionRepo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: safeLimit,
        });
    }
    async update(userId, id, text) {
        const record = await this.transcriptionRepo.findOne({ where: { id, userId } });
        if (!record)
            throw new NotFoundException('Transcription not found');
        if (typeof text !== 'string')
            throw new BadRequestException('text is required');
        record.text = text;
        Object.assign(record, this.counts(text));
        return this.transcriptionRepo.save(record);
    }
    async remove(userId, id) {
        const record = await this.transcriptionRepo.findOne({ where: { id, userId } });
        if (!record)
            throw new NotFoundException('Transcription not found');
        await this.transcriptionRepo.remove(record);
        return { ok: true };
    }
    detectScriptLocale(text) {
        const sample = String(text || '');
        const arabicChars = (sample.match(/[\u0600-\u06FF]/g) || []).length;
        const latinChars = (sample.match(/[A-Za-z]/g) || []).length;
        if (arabicChars === 0 && latinChars === 0)
            return 'en';
        return arabicChars >= latinChars ? 'ar' : 'en';
    }
    resolveLocale(locale, requestedLanguage, text) {
        const explicit = String(locale || '').toLowerCase();
        if (explicit === 'auto' || !explicit) {
            return this.detectScriptLocale(text);
        }
        if (explicit.startsWith('ar'))
            return 'ar';
        if (explicit.startsWith('en'))
            return 'en';
        const requested = String(requestedLanguage || '').toLowerCase();
        if (requested.startsWith('ar'))
            return 'ar';
        if (requested.startsWith('en'))
            return 'en';
        return this.detectScriptLocale(text);
    }
    looksTranslated(source, enhanced) {
        const sourceLocale = this.detectScriptLocale(source);
        const outputLocale = this.detectScriptLocale(enhanced);
        if (sourceLocale === outputLocale)
            return false;
        const sourceAr = (source.match(/[\u0600-\u06FF]/g) || []).length;
        const outputAr = (enhanced.match(/[\u0600-\u06FF]/g) || []).length;
        const sourceEn = (source.match(/[A-Za-z]/g) || []).length;
        const outputEn = (enhanced.match(/[A-Za-z]/g) || []).length;
        if (sourceLocale === 'ar') {
            return sourceAr >= 20 && outputAr < Math.max(8, sourceAr * 0.35);
        }
        return sourceEn >= 20 && outputEn < Math.max(8, sourceEn * 0.35);
    }
    tryParseJson(text) {
        const raw = String(text || '').trim();
        if (!raw)
            return null;
        const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1]?.trim();
        const candidate = fenced || raw;
        try {
            return JSON.parse(candidate);
        }
        catch {
            const start = candidate.indexOf('{');
            const end = candidate.lastIndexOf('}');
            if (start >= 0 && end > start) {
                try {
                    return JSON.parse(candidate.slice(start, end + 1));
                }
                catch {
                    return null;
                }
            }
            return null;
        }
    }
    asObject(value) {
        return value && typeof value === 'object' && !Array.isArray(value)
            ? value
            : {};
    }
    asStringArray(value, limit = 24) {
        if (!Array.isArray(value))
            return [];
        return value
            .map(item => String(item || '').trim())
            .filter(Boolean)
            .slice(0, limit);
    }
    localEnhanceTranscript(text) {
        return String(text || '')
            .replace(/\u00a0/g, ' ')
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .replace(/[ \t]{2,}/g, ' ')
            .replace(/\s+([,.!?؟،؛:…])/g, '$1')
            .trim();
    }
    extractEnhancedText(reply, fallback) {
        const parsed = this.asObject(this.tryParseJson(reply));
        const fromJson = String(parsed.enhancedText || parsed.text || parsed.correctedText || parsed.result || '').trim();
        if (fromJson) {
            return {
                enhancedText: fromJson,
                changesSummary: this.asStringArray(parsed.changesSummary || parsed.changes || parsed.summary, 12),
            };
        }
        const raw = String(reply || '').trim();
        if (!raw) {
            return { enhancedText: fallback, changesSummary: [] };
        }
        const cleaned = raw
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```$/i, '')
            .trim();
        if (cleaned.startsWith('{')) {
            return { enhancedText: fallback, changesSummary: [] };
        }
        if (cleaned.length >= Math.max(12, Math.floor(fallback.length * 0.35))) {
            return {
                enhancedText: cleaned,
                changesSummary: ['Corrected formatting from free AI response.'],
            };
        }
        return { enhancedText: fallback, changesSummary: [] };
    }
    async enhance(user, id, dto) {
        const userId = String(user?.id || '');
        const record = await this.transcriptionRepo.findOne({ where: { id, userId } });
        if (!record)
            throw new NotFoundException('Transcription not found');
        const before = String(dto?.text ?? record.text ?? '').trim();
        if (!before)
            throw new BadRequestException('Transcript text is required');
        if (before.length > 2_000_000) {
            throw new BadRequestException('Transcript text is too long');
        }
        const locale = this.detectScriptLocale(before);
        const mode = dto?.mode || 'full';
        const apply = dto?.apply === true;
        const system = `You clean speech-to-text transcripts for JOE13.
Fix wrong words, spelling, punctuation, spacing, and unclear sentences using context only.
Keep the same language (Arabic dialect / English / mixed). Never translate. Never summarize. Never invent facts.
Return ONLY JSON: {"enhancedText":"...","changesSummary":["..."]}`;
        const userMessage = `Mode: ${mode}
Language: ${locale}
Correct this transcript in-place and return JSON only.

---
${before.slice(0, 60_000)}`;
        let enhancedText = before;
        let changesSummary = [];
        let provider = null;
        let model = null;
        let usedLocalFallback = false;
        const enhanceProviders = [
            'llm7-free',
            'pollinations-free',
            'browser-chatgpt',
        ];
        const preferredProvider = dto?.provider &&
            enhanceProviders.includes(dto.provider)
            ? dto.provider
            : undefined;
        try {
            const ai = await this.aiFree.chat(user, {
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: userMessage },
                ],
                allowFallback: true,
                useProjectKnowledge: false,
                ...(preferredProvider ? { provider: preferredProvider } : {}),
                feature: 'transcription.enhance',
                maxTokens: 4096,
                httpTimeoutMs: 75_000,
            });
            const extracted = this.extractEnhancedText(ai?.reply, before);
            const translated = this.looksTranslated(before, extracted.enhancedText);
            enhancedText = translated ? before : extracted.enhancedText;
            changesSummary = translated
                ? [
                    locale === 'ar'
                        ? 'تم الإبقاء على لغة المصدر وتجاهل تحويل النص للغة أخرى.'
                        : 'Enhancement stayed in the source language; a translated rewrite was discarded.',
                ]
                : extracted.changesSummary;
            provider = ai?.provider || null;
            model = ai?.actualModel || null;
        }
        catch (error) {
            enhancedText = this.localEnhanceTranscript(before);
            usedLocalFallback = true;
            changesSummary = [
                enhancedText !== before
                    ? locale === 'ar'
                        ? 'تعذر الوصول لمزوّد الذكاء الاصطناعي؛ تم تنظيف المسافات وعلامات الترقيم محلياً.'
                        : 'Free AI was unavailable; applied local spacing and punctuation cleanup.'
                    : locale === 'ar'
                        ? 'تعذر الوصول لمزوّد الذكاء الاصطناعي حالياً. جرّب مرة أخرى بعد قليل.'
                        : 'Free AI enhance is temporarily unavailable. Try again shortly.',
            ];
            provider = 'local-fallback';
            this.logger.warn(`Transcription enhance AI failed for ${id}; ${enhancedText !== before ? 'used local cleanup' : 'returned original text'}: ${error instanceof Error ? error.message : String(error)}`);
        }
        if (!record.originalText) {
            record.originalText = before;
        }
        record.enhancedText = enhancedText;
        record.enhancementMeta = {
            mode,
            locale,
            changesSummary,
            provider,
            model,
            usedLocalFallback,
            enhancedAt: new Date().toISOString(),
        };
        if (apply) {
            record.text = enhancedText;
            Object.assign(record, this.counts(enhancedText));
        }
        const saved = await this.transcriptionRepo.save(record);
        return {
            id: saved.id,
            originalText: before,
            enhancedText,
            changesSummary,
            provider,
            applied: apply,
            usedLocalFallback,
            transcription: saved,
        };
    }
    async memorize(user, id, dto) {
        const userId = String(user?.id || '');
        const record = await this.transcriptionRepo.findOne({ where: { id, userId } });
        if (!record)
            throw new NotFoundException('Transcription not found');
        const source = String(dto?.text ?? record.enhancedText ?? record.text ?? '').trim();
        if (!source)
            throw new BadRequestException('Transcript text is required');
        const locale = this.resolveLocale(dto?.locale, record.requestedLanguage, source);
        const depth = dto?.depth || 'detailed';
        const includeFlashcards = dto?.includeFlashcards !== false;
        const system = `You are a study coach that turns speech transcripts into memorable, detailed notes for JOE13.
Expand unclear spoken ideas into clearer explanations WITHOUT inventing unsupported facts.
Add helpful context, definitions, and study cues based on what the speaker actually talked about.
${locale === 'ar' ? 'Respond in Arabic.' : 'Respond in clear English.'}
Depth: ${depth}
Reply with ONLY valid JSON (no markdown fences):
{
  "tldr": string,
  "expandedNotes": string,
  "keyPoints": string[],
  "terms": [{ "term": string, "definition": string }],
  "remember": string[],
  "flashcards": [{ "front": string, "back": string, "difficulty": "easy"|"medium"|"hard" }],
  "openQuestions": string[]
}
Rules:
- expandedNotes should add more detail and clarity than the raw transcript
- keep flashcards ${includeFlashcards ? 'useful (4-10 cards)' : 'as an empty array'}
- do not invent URLs or fake citations`;
        const userMessage = `Create a memorize pack from this transcript.\nDepth: ${depth}\nLocale: ${locale}\n\n--- TRANSCRIPT ---\n${source.slice(0, 100_000)}`;
        const ai = await this.aiFree.chat(user, {
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: userMessage },
            ],
            allowFallback: true,
            useProjectKnowledge: false,
        });
        const parsed = this.asObject(this.tryParseJson(ai?.reply));
        const terms = Array.isArray(parsed.terms)
            ? parsed.terms
                .map((item) => ({
                term: String(item?.term || '').trim(),
                definition: String(item?.definition || '').trim(),
            }))
                .filter(item => item.term && item.definition)
                .slice(0, 20)
            : [];
        const flashcards = Array.isArray(parsed.flashcards)
            ? parsed.flashcards
                .map((item) => ({
                front: String(item?.front || '').trim(),
                back: String(item?.back || '').trim(),
                difficulty: ['easy', 'medium', 'hard'].includes(item?.difficulty)
                    ? item.difficulty
                    : 'medium',
            }))
                .filter(item => item.front && item.back)
                .slice(0, includeFlashcards ? 12 : 0)
            : [];
        const memorize = {
            tldr: String(parsed.tldr || '').trim(),
            expandedNotes: String(parsed.expandedNotes || '').trim(),
            keyPoints: this.asStringArray(parsed.keyPoints, 12),
            terms,
            remember: this.asStringArray(parsed.remember, 12),
            flashcards,
            openQuestions: this.asStringArray(parsed.openQuestions, 10),
            provider: ai?.provider || null,
            model: ai?.actualModel || null,
            createdAt: new Date().toISOString(),
            depth,
            locale,
        };
        if (!memorize.tldr && !memorize.expandedNotes) {
            throw new BadGatewayException('AI did not return a usable memorize payload');
        }
        record.memorizePayload = memorize;
        const saved = await this.transcriptionRepo.save(record);
        return {
            id: saved.id,
            memorize,
            transcription: saved,
        };
    }
    async summarize(user, id, dto) {
        const userId = String(user?.id || '');
        const record = await this.transcriptionRepo.findOne({ where: { id, userId } });
        if (!record)
            throw new NotFoundException('Transcription not found');
        const source = String(dto?.text ?? record.enhancedText ?? record.text ?? '').trim();
        if (!source)
            throw new BadRequestException('Transcript text is required');
        if (source.length > 2_000_000) {
            throw new BadRequestException('Transcript text is too long');
        }
        const locale = this.detectScriptLocale(source);
        const system = `You are a CRM assistant for JOE13 WhatsApp conversations.
Read a timeline of text tickets and voice transcripts. Infer what the person is asking for and summarize it.
Do NOT invent facts, products, prices, dates, or names that are not supported by the source.
Keep mixed Arabic/English as written.
${locale === 'ar' ? 'Respond in Arabic, the same language as the source.' : 'Respond in clear English, the same language as the source.'}
Never translate the source into a different language.
Reply with ONLY valid JSON (no markdown fences):
{
  "tldr": string,
  "request": string,
  "context": string,
  "asks": string[],
  "nextSteps": string[]
}
Rules:
- tldr: 1-2 sentences
- request: the concrete ask / ticket
- context: useful surrounding detail
- asks: distinct requests (max 8)
- nextSteps: practical follow-ups (max 6), not fabricated commitments`;
        const userMessage = `Summarize this WhatsApp selection and extract the request.\nLocale: ${locale}\n\n--- TIMELINE ---\n${source.slice(0, 100_000)}`;
        const ai = await this.aiFree.chat(user, {
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: userMessage },
            ],
            allowFallback: true,
            useProjectKnowledge: false,
        });
        const parsed = this.asObject(this.tryParseJson(ai?.reply));
        const summary = {
            tldr: String(parsed.tldr || '').trim(),
            request: String(parsed.request || '').trim(),
            context: String(parsed.context || '').trim(),
            asks: this.asStringArray(parsed.asks, 8),
            nextSteps: this.asStringArray(parsed.nextSteps, 6),
            provider: ai?.provider || null,
            model: ai?.actualModel || null,
            createdAt: new Date().toISOString(),
            locale,
        };
        if (!summary.tldr && !summary.request) {
            throw new BadGatewayException('AI did not return a usable summary');
        }
        record.summaryPayload = summary;
        const saved = await this.transcriptionRepo.save(record);
        return {
            id: saved.id,
            summary,
            transcription: saved,
        };
    }
}
/* Converted from the Nest decorators of TranscriptionService; read by lib/whatsapp/runtime. */
TranscriptionService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (Transcription), name: "transcriptionRepo" },
        { repo: () => (TranscriptionProviderCredential), name: "credentialRepo" },
        { type: () => (ConfigService), name: "config" },
        { type: () => (AiFreeService), name: "aiFree" },
    ],
};
