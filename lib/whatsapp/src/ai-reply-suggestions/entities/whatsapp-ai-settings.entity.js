// Converted from So7baFit backend/src/ai-reply-suggestions/entities/whatsapp-ai-settings.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryColumn, UpdateDateColumn, } from "typeorm";
import { User } from "../../../entities/global.entity.js";
import { WhatsAppAccount } from "../../whatsapp/entities/whatsapp.entity.js";
export const AI_REPLY_PROVIDERS = [
    "ai-free",
    "llm7-free",
    "pollinations-free",
    "browser-chatgpt",
    "dragify-free",
];
export const AI_REPLY_LANGUAGES = ["auto", "ar", "en"];
export const AI_REPLY_TONES = [
    "professional",
    "friendly",
    "egyptian",
    "sales",
    "support",
    "concise",
];
let WhatsAppAiSettings = class WhatsAppAiSettings {
};
__decorate([
    PrimaryColumn({ name: "account_id", type: "uuid" }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "accountId", void 0);
__decorate([
    OneToOne(() => WhatsAppAccount, { onDelete: "CASCADE" }),
    JoinColumn({ name: "account_id" }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppAiSettings.prototype, "account", void 0);
__decorate([
    Column({ type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAiSettings.prototype, "enabled", void 0);
__decorate([
    Column({ type: "varchar", length: 40, default: "ai-free" }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "provider", void 0);
__decorate([
    Column({ type: "varchar", length: 80, default: "auto" }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "model", void 0);
__decorate([
    Column({ name: "system_prompt", type: "text", nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "systemPrompt", void 0);
__decorate([
    Column({ name: "prompt_presets", type: "jsonb", default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiSettings.prototype, "promptPresets", void 0);
__decorate([
    Column({ name: "active_prompt_id", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "activePromptId", void 0);
__decorate([
    Column({ type: "text", nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "persona", void 0);
__decorate([
    Column({ type: "varchar", length: 10, default: "auto" }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "language", void 0);
__decorate([
    Column({ type: "varchar", length: 20, default: "professional" }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "tone", void 0);
__decorate([
    Column({ name: "suggestion_count", type: "smallint", default: 3 }),
    __metadata("design:type", Number)
], WhatsAppAiSettings.prototype, "suggestionCount", void 0);
__decorate([
    Column({ name: "context_message_limit", type: "smallint", default: 20 }),
    __metadata("design:type", Number)
], WhatsAppAiSettings.prototype, "contextMessageLimit", void 0);
__decorate([
    Column({ name: "updated_by", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiSettings.prototype, "updatedBy", void 0);
__decorate([
    ManyToOne(() => User, { nullable: true, onDelete: "SET NULL" }),
    JoinColumn({ name: "updated_by" }),
    __metadata("design:type", User)
], WhatsAppAiSettings.prototype, "updatedByUser", void 0);
__decorate([
    CreateDateColumn({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], WhatsAppAiSettings.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: "updated_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], WhatsAppAiSettings.prototype, "updated_at", void 0);
WhatsAppAiSettings = __decorate([
    Entity("whatsapp_ai_settings")
], WhatsAppAiSettings);
export { WhatsAppAiSettings };
