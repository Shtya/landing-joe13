// Converted from So7baFit backend/src/ai/entities/ai.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
let AiSettingsEntity = class AiSettingsEntity {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], AiSettingsEntity.prototype, "id", void 0);
__decorate([
    Index(),
    Column({ name: 'workspace_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiSettingsEntity.prototype, "workspaceId", void 0);
__decorate([
    Column({ name: 'timezone', type: 'varchar', length: 80, default: 'Africa/Cairo' }),
    __metadata("design:type", String)
], AiSettingsEntity.prototype, "timezone", void 0);
__decorate([
    Column({ name: 'monthly_cost_limit', type: 'decimal', precision: 12, scale: 6, default: 20 }),
    __metadata("design:type", String)
], AiSettingsEntity.prototype, "monthlyCostLimit", void 0);
__decorate([
    Column({ name: 'monthly_request_limit', type: 'int', default: 1000 }),
    __metadata("design:type", Number)
], AiSettingsEntity.prototype, "monthlyRequestLimit", void 0);
__decorate([
    Column({ name: 'monthly_image_limit', type: 'int', default: 100 }),
    __metadata("design:type", Number)
], AiSettingsEntity.prototype, "monthlyImageLimit", void 0);
__decorate([
    Column({ name: 'safety_buffer_percent', type: 'decimal', precision: 5, scale: 2, default: 0 }),
    __metadata("design:type", String)
], AiSettingsEntity.prototype, "safetyBufferPercent", void 0);
__decorate([
    Column({ name: 'warnings_enabled', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], AiSettingsEntity.prototype, "warningsEnabled", void 0);
__decorate([
    Column({ name: 'feature_defaults', type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], AiSettingsEntity.prototype, "featureDefaults", void 0);
__decorate([
    Column({ name: 'provider_limits', type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], AiSettingsEntity.prototype, "providerLimits", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiSettingsEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiSettingsEntity.prototype, "updatedAt", void 0);
AiSettingsEntity = __decorate([
    Entity('ai_settings'),
    Index('uq_ai_settings_workspace', ['workspaceId'], { unique: true })
], AiSettingsEntity);
export { AiSettingsEntity };
let AiProviderCredentialEntity = class AiProviderCredentialEntity {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], AiProviderCredentialEntity.prototype, "id", void 0);
__decorate([
    Index(),
    Column({ name: 'workspace_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiProviderCredentialEntity.prototype, "workspaceId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], AiProviderCredentialEntity.prototype, "provider", void 0);
__decorate([
    Column({ name: 'encrypted_api_key', type: 'text' }),
    __metadata("design:type", String)
], AiProviderCredentialEntity.prototype, "encryptedApiKey", void 0);
__decorate([
    Column({ name: 'key_last4', type: 'varchar', length: 4, nullable: true }),
    __metadata("design:type", String)
], AiProviderCredentialEntity.prototype, "keyLast4", void 0);
__decorate([
    Column({ name: 'verified_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], AiProviderCredentialEntity.prototype, "verifiedAt", void 0);
__decorate([
    Column({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiProviderCredentialEntity.prototype, "updatedBy", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiProviderCredentialEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiProviderCredentialEntity.prototype, "updatedAt", void 0);
AiProviderCredentialEntity = __decorate([
    Entity('ai_provider_credentials'),
    Index('uq_ai_credentials_workspace_provider', ['workspaceId', 'provider'], { unique: true })
], AiProviderCredentialEntity);
export { AiProviderCredentialEntity };
let AiModelEntity = class AiModelEntity {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], AiModelEntity.prototype, "id", void 0);
__decorate([
    Index(),
    Column({ name: 'workspace_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiModelEntity.prototype, "workspaceId", void 0);
__decorate([
    Column({ name: 'model_key', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], AiModelEntity.prototype, "modelKey", void 0);
__decorate([
    Column({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], AiModelEntity.prototype, "name", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], AiModelEntity.prototype, "provider", void 0);
__decorate([
    Column({ type: 'varchar', length: 16 }),
    __metadata("design:type", String)
], AiModelEntity.prototype, "type", void 0);
__decorate([
    Column({ type: 'jsonb', default: {} }),
    __metadata("design:type", Object)
], AiModelEntity.prototype, "pricing", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], AiModelEntity.prototype, "enabled", void 0);
__decorate([
    Column({ name: 'is_default', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AiModelEntity.prototype, "isDefault", void 0);
__decorate([
    Column({ type: 'varchar', length: 24, default: 'custom' }),
    __metadata("design:type", String)
], AiModelEntity.prototype, "tier", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AiModelEntity.prototype, "system", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiModelEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiModelEntity.prototype, "updatedAt", void 0);
AiModelEntity = __decorate([
    Entity('ai_models'),
    Index('uq_ai_models_workspace_key', ['workspaceId', 'modelKey'], { unique: true }),
    Index('idx_ai_models_workspace_type_default', ['workspaceId', 'type', 'isDefault'])
], AiModelEntity);
export { AiModelEntity };
let AiUsagePeriodEntity = class AiUsagePeriodEntity {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], AiUsagePeriodEntity.prototype, "id", void 0);
__decorate([
    Index(),
    Column({ name: 'workspace_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiUsagePeriodEntity.prototype, "workspaceId", void 0);
__decorate([
    Column({ name: 'period_key', type: 'varchar', length: 7 }),
    __metadata("design:type", String)
], AiUsagePeriodEntity.prototype, "periodKey", void 0);
__decorate([
    Column({ name: 'request_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsagePeriodEntity.prototype, "requestCount", void 0);
__decorate([
    Column({ name: 'image_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsagePeriodEntity.prototype, "imageCount", void 0);
__decorate([
    Column({ name: 'estimated_cost', type: 'decimal', precision: 14, scale: 8, default: 0 }),
    __metadata("design:type", String)
], AiUsagePeriodEntity.prototype, "estimatedCost", void 0);
__decorate([
    Column({ name: 'reserved_requests', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsagePeriodEntity.prototype, "reservedRequests", void 0);
__decorate([
    Column({ name: 'reserved_images', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsagePeriodEntity.prototype, "reservedImages", void 0);
__decorate([
    Column({ name: 'reserved_cost', type: 'decimal', precision: 14, scale: 8, default: 0 }),
    __metadata("design:type", String)
], AiUsagePeriodEntity.prototype, "reservedCost", void 0);
__decorate([
    Column({ name: 'last_warning_level', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], AiUsagePeriodEntity.prototype, "lastWarningLevel", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiUsagePeriodEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiUsagePeriodEntity.prototype, "updatedAt", void 0);
AiUsagePeriodEntity = __decorate([
    Entity('ai_usage_periods'),
    Index('uq_ai_usage_period', ['workspaceId', 'periodKey'], { unique: true })
], AiUsagePeriodEntity);
export { AiUsagePeriodEntity };
let AiUsageLogEntity = class AiUsageLogEntity {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "id", void 0);
__decorate([
    Index(),
    Column({ name: 'workspace_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "workspaceId", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "userId", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "feature", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "provider", void 0);
__decorate([
    Column({ name: 'model_key', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "modelKey", void 0);
__decorate([
    Column({ type: 'varchar', length: 16 }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "type", void 0);
__decorate([
    Column({ name: 'prompt_tokens', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "promptTokens", void 0);
__decorate([
    Column({ name: 'completion_tokens', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "completionTokens", void 0);
__decorate([
    Column({ name: 'total_tokens', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "totalTokens", void 0);
__decorate([
    Column({ name: 'image_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "imageCount", void 0);
__decorate([
    Column({ name: 'estimated_cost', type: 'decimal', precision: 14, scale: 8, default: 0 }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "estimatedCost", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'success' }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "status", void 0);
__decorate([
    Column({ name: 'error_code', type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "errorCode", void 0);
__decorate([
    Column({ name: 'error_message', type: 'varchar', length: 400, nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "errorMessage", void 0);
__decorate([
    Column({ name: 'duration_ms', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "durationMs", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AiUsageLogEntity.prototype, "createdAt", void 0);
AiUsageLogEntity = __decorate([
    Entity('ai_usage_logs'),
    Index('idx_ai_usage_workspace_created', ['workspaceId', 'createdAt']),
    Index('idx_ai_usage_workspace_model', ['workspaceId', 'modelKey'])
], AiUsageLogEntity);
export { AiUsageLogEntity };
export const AI_ENTITIES = [
    AiSettingsEntity,
    AiProviderCredentialEntity,
    AiModelEntity,
    AiUsagePeriodEntity,
    AiUsageLogEntity,
];
