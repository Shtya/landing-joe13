// Converted from So7baFit backend/src/phone-intelligence/entities/phone-intelligence.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
export var PhoneReportCategory;
(function (PhoneReportCategory) {
    PhoneReportCategory["FRAUD"] = "fraud";
    PhoneReportCategory["SPAM"] = "spam";
    PhoneReportCategory["SALES"] = "sales";
    PhoneReportCategory["DELIVERY"] = "delivery";
    PhoneReportCategory["TRUSTED_BUSINESS"] = "trusted_business";
    PhoneReportCategory["PERSONAL"] = "personal";
    PhoneReportCategory["THREAT"] = "threat";
    PhoneReportCategory["UNKNOWN"] = "unknown";
})(PhoneReportCategory || (PhoneReportCategory = {}));
export var PublicMatchSourceType;
(function (PublicMatchSourceType) {
    PublicMatchSourceType["BUSINESS"] = "business";
    PublicMatchSourceType["DIRECTORY"] = "directory";
    PublicMatchSourceType["AD"] = "ad";
    PublicMatchSourceType["NEWS"] = "news";
    PublicMatchSourceType["SOCIAL_PUBLIC"] = "social_public";
    PublicMatchSourceType["USER_COMMENT"] = "user_comment";
    PublicMatchSourceType["OTHER"] = "other";
})(PublicMatchSourceType || (PublicMatchSourceType = {}));
let PhoneLookup = class PhoneLookup {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PhoneLookup.prototype, "id", void 0);
__decorate([
    Index('idx_phone_lookups_phone_hash'),
    Column({ name: 'phone_hash', type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "phoneHash", void 0);
__decorate([
    Column({ name: 'e164_masked', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "e164Masked", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], PhoneLookup.prototype, "valid", void 0);
__decorate([
    Column({ type: 'varchar', length: 8, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "countryCode", void 0);
__decorate([
    Column({ type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "country", void 0);
__decorate([
    Column({ type: 'varchar', length: 128, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "carrier", void 0);
__decorate([
    Column({ name: 'line_type', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "lineType", void 0);
__decorate([
    Column({ name: 'risk_score', type: 'float', nullable: true }),
    __metadata("design:type", Number)
], PhoneLookup.prototype, "riskScore", void 0);
__decorate([
    Column({ name: 'risk_level', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "riskLevel", void 0);
__decorate([
    Column({ name: 'caller_name', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "callerName", void 0);
__decorate([
    Column({ name: 'caller_name_source', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "callerNameSource", void 0);
__decorate([
    Column({ name: 'provider_used', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], PhoneLookup.prototype, "providerUsed", void 0);
__decorate([
    Column({ name: 'raw_provider', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PhoneLookup.prototype, "rawProvider", void 0);
__decorate([
    CreateDateColumn({ name: 'checked_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneLookup.prototype, "checkedAt", void 0);
PhoneLookup = __decorate([
    Entity('phone_lookups')
], PhoneLookup);
export { PhoneLookup };
let PhoneReport = class PhoneReport {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PhoneReport.prototype, "id", void 0);
__decorate([
    Index('idx_phone_reports_phone_hash'),
    Column({ name: 'phone_hash', type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], PhoneReport.prototype, "phoneHash", void 0);
__decorate([
    Column({ name: 'country_code', type: 'varchar', length: 8, nullable: true }),
    __metadata("design:type", String)
], PhoneReport.prototype, "countryCode", void 0);
__decorate([
    Column({
        type: 'varchar',
        length: 32,
        default: PhoneReportCategory.UNKNOWN,
    }),
    __metadata("design:type", String)
], PhoneReport.prototype, "category", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PhoneReport.prototype, "comment", void 0);
__decorate([
    Index('idx_phone_reports_reporter'),
    Column({ name: 'reporter_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], PhoneReport.prototype, "reporterUserId", void 0);
__decorate([
    Column({ name: 'ip_hash', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], PhoneReport.prototype, "ipHash", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneReport.prototype, "createdAt", void 0);
PhoneReport = __decorate([
    Entity('phone_reports'),
    Index('idx_phone_reports_hash_created', ['phoneHash', 'createdAt'])
], PhoneReport);
export { PhoneReport };
let PublicMatch = class PublicMatch {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PublicMatch.prototype, "id", void 0);
__decorate([
    Index('idx_public_matches_phone_hash'),
    Column({ name: 'phone_hash', type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], PublicMatch.prototype, "phoneHash", void 0);
__decorate([
    Column({ type: 'varchar', length: 512 }),
    __metadata("design:type", String)
], PublicMatch.prototype, "title", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PublicMatch.prototype, "snippet", void 0);
__decorate([
    Column({ name: 'source_url', type: 'varchar', length: 1024 }),
    __metadata("design:type", String)
], PublicMatch.prototype, "sourceUrl", void 0);
__decorate([
    Column({
        name: 'source_type',
        type: 'varchar',
        length: 32,
        default: PublicMatchSourceType.OTHER,
    }),
    __metadata("design:type", String)
], PublicMatch.prototype, "sourceType", void 0);
__decorate([
    Column({ name: 'possible_name', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], PublicMatch.prototype, "possibleName", void 0);
__decorate([
    Column({ name: 'confidence_score', type: 'float', default: 0.4 }),
    __metadata("design:type", Number)
], PublicMatch.prototype, "confidenceScore", void 0);
__decorate([
    Column({ name: 'is_official', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], PublicMatch.prototype, "isOfficial", void 0);
__decorate([
    CreateDateColumn({ name: 'discovered_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PublicMatch.prototype, "discoveredAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PublicMatch.prototype, "updatedAt", void 0);
PublicMatch = __decorate([
    Entity('public_matches'),
    Index('uq_public_matches_hash_url', ['phoneHash', 'sourceUrl'], { unique: true })
], PublicMatch);
export { PublicMatch };
/** Encrypted API credentials for phone-intelligence providers (app-wide). */
let PhoneIntelligenceCredential = class PhoneIntelligenceCredential {
};
__decorate([
    PrimaryColumn({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], PhoneIntelligenceCredential.prototype, "provider", void 0);
__decorate([
    Column({ name: 'encrypted_payload', type: 'text' }),
    __metadata("design:type", String)
], PhoneIntelligenceCredential.prototype, "encryptedPayload", void 0);
__decorate([
    Column({ name: 'key_last_four', type: 'varchar', length: 8, nullable: true }),
    __metadata("design:type", String)
], PhoneIntelligenceCredential.prototype, "keyLastFour", void 0);
__decorate([
    Column({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], PhoneIntelligenceCredential.prototype, "updatedBy", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneIntelligenceCredential.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneIntelligenceCredential.prototype, "updatedAt", void 0);
PhoneIntelligenceCredential = __decorate([
    Entity('phone_intelligence_credentials')
], PhoneIntelligenceCredential);
export { PhoneIntelligenceCredential };
export var PhoneEnrichmentStatus;
(function (PhoneEnrichmentStatus) {
    PhoneEnrichmentStatus["QUEUED"] = "queued";
    PhoneEnrichmentStatus["RUNNING"] = "running";
    PhoneEnrichmentStatus["DONE"] = "done";
    PhoneEnrichmentStatus["FAILED"] = "failed";
})(PhoneEnrichmentStatus || (PhoneEnrichmentStatus = {}));
export var PhoneEnrichmentStepStatus;
(function (PhoneEnrichmentStepStatus) {
    PhoneEnrichmentStepStatus["PENDING"] = "pending";
    PhoneEnrichmentStepStatus["RUNNING"] = "running";
    PhoneEnrichmentStepStatus["DONE"] = "done";
    PhoneEnrichmentStepStatus["SKIPPED"] = "skipped";
    PhoneEnrichmentStepStatus["FAILED"] = "failed";
})(PhoneEnrichmentStepStatus || (PhoneEnrichmentStepStatus = {}));
/** User-managed public search / directory sites used during deep phone checks. */
let PhoneSearchSite = class PhoneSearchSite {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PhoneSearchSite.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], PhoneSearchSite.prototype, "name", void 0);
__decorate([
    Column({ name: 'url_template', type: 'varchar', length: 1024 }),
    __metadata("design:type", String)
], PhoneSearchSite.prototype, "urlTemplate", void 0);
__decorate([
    Column({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], PhoneSearchSite.prototype, "domain", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'engine' }),
    __metadata("design:type", String)
], PhoneSearchSite.prototype, "mode", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], PhoneSearchSite.prototype, "enabled", void 0);
__decorate([
    Column({ name: 'needs_login', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], PhoneSearchSite.prototype, "needsLogin", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PhoneSearchSite.prototype, "notes", void 0);
__decorate([
    Column({ name: 'sort_order', type: 'int', default: 100 }),
    __metadata("design:type", Number)
], PhoneSearchSite.prototype, "sortOrder", void 0);
__decorate([
    Column({ name: 'is_builtin', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], PhoneSearchSite.prototype, "isBuiltin", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneSearchSite.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneSearchSite.prototype, "updatedAt", void 0);
PhoneSearchSite = __decorate([
    Entity('phone_search_sites')
], PhoneSearchSite);
export { PhoneSearchSite };
let PhoneEnrichmentJob = class PhoneEnrichmentJob {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "id", void 0);
__decorate([
    Index('idx_phone_enrichment_jobs_status'),
    Column({ type: 'varchar', length: 16, default: PhoneEnrichmentStatus.QUEUED }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "status", void 0);
__decorate([
    Column({ name: 'phone_hash', type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "phoneHash", void 0);
__decorate([
    Column({ name: 'e164_masked', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "e164Masked", void 0);
__decorate([
    Column({ name: 'e164', type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "e164", void 0);
__decorate([
    Column({ name: 'country_code', type: 'varchar', length: 8, nullable: true }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "countryCode", void 0);
__decorate([
    Column({ name: 'user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "userId", void 0);
__decorate([
    Column({ name: 'progress_percent', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], PhoneEnrichmentJob.prototype, "progressPercent", void 0);
__decorate([
    Column({ name: 'current_step', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "currentStep", void 0);
__decorate([
    Column({ type: 'jsonb', default: [] }),
    __metadata("design:type", Array)
], PhoneEnrichmentJob.prototype, "steps", void 0);
__decorate([
    Column({ name: 'partial_result', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PhoneEnrichmentJob.prototype, "partialResult", void 0);
__decorate([
    Column({ name: 'final_result', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PhoneEnrichmentJob.prototype, "finalResult", void 0);
__decorate([
    Column({ name: 'error_message', type: 'text', nullable: true }),
    __metadata("design:type", String)
], PhoneEnrichmentJob.prototype, "errorMessage", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneEnrichmentJob.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PhoneEnrichmentJob.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'finished_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], PhoneEnrichmentJob.prototype, "finishedAt", void 0);
PhoneEnrichmentJob = __decorate([
    Entity('phone_enrichment_jobs'),
    Index('idx_phone_enrichment_jobs_hash', ['phoneHash']),
    Index('idx_phone_enrichment_jobs_user', ['userId'])
], PhoneEnrichmentJob);
export { PhoneEnrichmentJob };
