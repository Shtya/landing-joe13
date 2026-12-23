// Converted from So7baFit backend/src/whatsapp-demo/entities/whatsapp-demo.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn, } from 'typeorm';
export var DemoConversationSourceType;
(function (DemoConversationSourceType) {
    DemoConversationSourceType["FAKE"] = "fake";
    DemoConversationSourceType["REAL_OVERLAY"] = "real_overlay";
})(DemoConversationSourceType || (DemoConversationSourceType = {}));
export var DemoMessageDirection;
(function (DemoMessageDirection) {
    DemoMessageDirection["INBOUND"] = "inbound";
    DemoMessageDirection["OUTBOUND"] = "outbound";
    DemoMessageDirection["SYSTEM"] = "system";
})(DemoMessageDirection || (DemoMessageDirection = {}));
export var DemoMessageStatus;
(function (DemoMessageStatus) {
    DemoMessageStatus["PENDING"] = "pending";
    DemoMessageStatus["SENT"] = "sent";
    DemoMessageStatus["DELIVERED"] = "delivered";
    DemoMessageStatus["READ"] = "read";
    DemoMessageStatus["PLAYED"] = "played";
    DemoMessageStatus["FAILED"] = "failed";
})(DemoMessageStatus || (DemoMessageStatus = {}));
export var DemoDeletedMode;
(function (DemoDeletedMode) {
    DemoDeletedMode["NONE"] = "none";
    DemoDeletedMode["FOR_ME"] = "for_me";
    DemoDeletedMode["FOR_EVERYONE"] = "for_everyone";
})(DemoDeletedMode || (DemoDeletedMode = {}));
export var DemoPresenceStatus;
(function (DemoPresenceStatus) {
    DemoPresenceStatus["ONLINE"] = "online";
    DemoPresenceStatus["OFFLINE"] = "offline";
    DemoPresenceStatus["AWAY"] = "away";
    DemoPresenceStatus["TYPING"] = "typing";
    DemoPresenceStatus["RECORDING"] = "recording";
})(DemoPresenceStatus || (DemoPresenceStatus = {}));
export var DemoEventType;
(function (DemoEventType) {
    DemoEventType["TYPING"] = "typing";
    DemoEventType["RECORDING"] = "recording";
    DemoEventType["INCOMING_MESSAGE"] = "incoming_message";
})(DemoEventType || (DemoEventType = {}));
export var DemoAttachmentKind;
(function (DemoAttachmentKind) {
    DemoAttachmentKind["IMAGE"] = "image";
    DemoAttachmentKind["VIDEO"] = "video";
    DemoAttachmentKind["AUDIO"] = "audio";
    DemoAttachmentKind["DOCUMENT"] = "document";
    DemoAttachmentKind["STICKER"] = "sticker";
})(DemoAttachmentKind || (DemoAttachmentKind = {}));
class DemoBaseEntity {
}
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], DemoBaseEntity.prototype, "id", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], DemoBaseEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], DemoBaseEntity.prototype, "updatedAt", void 0);
class OwnedDemoEntity extends DemoBaseEntity {
}
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], OwnedDemoEntity.prototype, "userId", void 0);
__decorate([
    Index(),
    Column({ name: 'tenant_admin_id', type: 'uuid' }),
    __metadata("design:type", String)
], OwnedDemoEntity.prototype, "tenantAdminId", void 0);
let WhatsAppDemoProfile = class WhatsAppDemoProfile extends OwnedDemoEntity {
};
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppDemoProfile.prototype, "name", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'en' }),
    __metadata("design:type", String)
], WhatsAppDemoProfile.prototype, "locale", void 0);
__decorate([
    Column({ name: 'random_seed', type: 'int', default: 1 }),
    __metadata("design:type", Number)
], WhatsAppDemoProfile.prototype, "randomSeed", void 0);
__decorate([
    OneToMany(() => WhatsAppDemoContact, (contact) => contact.profile),
    __metadata("design:type", Array)
], WhatsAppDemoProfile.prototype, "contacts", void 0);
__decorate([
    OneToMany(() => WhatsAppDemoConversation, (conversation) => conversation.profile),
    __metadata("design:type", Array)
], WhatsAppDemoProfile.prototype, "conversations", void 0);
__decorate([
    OneToMany(() => WhatsAppDemoEvent, (event) => event.profile),
    __metadata("design:type", Array)
], WhatsAppDemoProfile.prototype, "events", void 0);
WhatsAppDemoProfile = __decorate([
    Entity('whatsapp_demo_profiles'),
    Index(['userId', 'tenantAdminId'])
], WhatsAppDemoProfile);
export { WhatsAppDemoProfile };
let WhatsAppDemoSettings = class WhatsAppDemoSettings extends OwnedDemoEntity {
};
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoSettings.prototype, "enabled", void 0);
__decorate([
    Column({ name: 'active_profile_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoSettings.prototype, "activeProfileId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoProfile, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'active_profile_id' }),
    __metadata("design:type", WhatsAppDemoProfile)
], WhatsAppDemoSettings.prototype, "activeProfile", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], WhatsAppDemoSettings.prototype, "flags", void 0);
WhatsAppDemoSettings = __decorate([
    Entity('whatsapp_demo_settings'),
    Unique('uq_whatsapp_demo_settings_owner', ['userId', 'tenantAdminId'])
], WhatsAppDemoSettings);
export { WhatsAppDemoSettings };
let WhatsAppDemoContact = class WhatsAppDemoContact extends OwnedDemoEntity {
};
__decorate([
    Column({ name: 'profile_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "profileId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoProfile, (profile) => profile.contacts, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'profile_id' }),
    __metadata("design:type", WhatsAppDemoProfile)
], WhatsAppDemoContact.prototype, "profile", void 0);
__decorate([
    Column({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "name", void 0);
__decorate([
    Column({ name: 'photo_attachment_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "photoAttachmentId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoAttachment, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'photo_attachment_id' }),
    __metadata("design:type", Object)
], WhatsAppDemoContact.prototype, "photoAttachment", void 0);
__decorate([
    Column({ name: 'avatar_color', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "avatarColor", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "phone", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "about", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoContact.prototype, "verified", void 0);
__decorate([
    Column({ name: 'presence_status', type: 'enum', enum: DemoPresenceStatus, default: DemoPresenceStatus.OFFLINE }),
    __metadata("design:type", String)
], WhatsAppDemoContact.prototype, "presenceStatus", void 0);
__decorate([
    Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppDemoContact.prototype, "lastSeenAt", void 0);
WhatsAppDemoContact = __decorate([
    Entity('whatsapp_demo_contacts'),
    Index(['profileId', 'userId', 'tenantAdminId'])
], WhatsAppDemoContact);
export { WhatsAppDemoContact };
let WhatsAppDemoConversation = class WhatsAppDemoConversation extends OwnedDemoEntity {
};
__decorate([
    Column({ name: 'profile_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppDemoConversation.prototype, "profileId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoProfile, (profile) => profile.conversations, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'profile_id' }),
    __metadata("design:type", WhatsAppDemoProfile)
], WhatsAppDemoConversation.prototype, "profile", void 0);
__decorate([
    Column({ name: 'source_type', type: 'enum', enum: DemoConversationSourceType }),
    __metadata("design:type", String)
], WhatsAppDemoConversation.prototype, "sourceType", void 0);
__decorate([
    Column({ name: 'contact_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoConversation.prototype, "contactId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoContact, { nullable: true, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'contact_id' }),
    __metadata("design:type", WhatsAppDemoContact)
], WhatsAppDemoConversation.prototype, "contact", void 0);
__decorate([
    Column({ name: 'real_account_id', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoConversation.prototype, "realAccountId", void 0);
__decorate([
    Column({ name: 'real_conversation_id', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoConversation.prototype, "realConversationId", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoConversation.prototype, "pinned", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoConversation.prototype, "archived", void 0);
__decorate([
    Column({ name: 'unread_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppDemoConversation.prototype, "unreadCount", void 0);
__decorate([
    Column({ name: 'muted_until', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppDemoConversation.prototype, "mutedUntil", void 0);
__decorate([
    Column({ name: 'manual_order', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppDemoConversation.prototype, "manualOrder", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], WhatsAppDemoConversation.prototype, "overrides", void 0);
__decorate([
    OneToMany(() => WhatsAppDemoMessage, (message) => message.conversation),
    __metadata("design:type", Array)
], WhatsAppDemoConversation.prototype, "messages", void 0);
WhatsAppDemoConversation = __decorate([
    Entity('whatsapp_demo_conversations'),
    Index(['profileId', 'userId', 'tenantAdminId']),
    Unique('uq_demo_real_overlay', ['profileId', 'realAccountId', 'realConversationId'])
], WhatsAppDemoConversation);
export { WhatsAppDemoConversation };
let WhatsAppDemoMessage = class WhatsAppDemoMessage extends OwnedDemoEntity {
};
__decorate([
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoConversation, (conversation) => conversation.messages, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppDemoConversation)
], WhatsAppDemoMessage.prototype, "conversation", void 0);
__decorate([
    Column({ type: 'enum', enum: DemoMessageDirection }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "direction", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "type", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "text", void 0);
__decorate([
    Column({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppDemoMessage.prototype, "timestamp", void 0);
__decorate([
    Column({ type: 'enum', enum: DemoMessageStatus, default: DemoMessageStatus.SENT }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "status", void 0);
__decorate([
    Column({ name: 'show_read_receipt', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppDemoMessage.prototype, "showReadReceipt", void 0);
__decorate([
    Column({ name: 'reply_to_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "replyToId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoMessage, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'reply_to_id' }),
    __metadata("design:type", WhatsAppDemoMessage)
], WhatsAppDemoMessage.prototype, "replyTo", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoMessage.prototype, "forwarded", void 0);
__decorate([
    Column({ name: 'edited_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppDemoMessage.prototype, "editedAt", void 0);
__decorate([
    Column({ name: 'deleted_mode', type: 'enum', enum: DemoDeletedMode, default: DemoDeletedMode.NONE }),
    __metadata("design:type", String)
], WhatsAppDemoMessage.prototype, "deletedMode", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WhatsAppDemoMessage.prototype, "location", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], WhatsAppDemoMessage.prototype, "metadata", void 0);
__decorate([
    OneToMany(() => WhatsAppDemoAttachment, (attachment) => attachment.message),
    __metadata("design:type", Array)
], WhatsAppDemoMessage.prototype, "attachments", void 0);
__decorate([
    OneToMany(() => WhatsAppDemoReaction, (reaction) => reaction.message),
    __metadata("design:type", Array)
], WhatsAppDemoMessage.prototype, "reactions", void 0);
WhatsAppDemoMessage = __decorate([
    Entity('whatsapp_demo_messages'),
    Index(['conversationId', 'timestamp']),
    Index(['userId', 'tenantAdminId'])
], WhatsAppDemoMessage);
export { WhatsAppDemoMessage };
let WhatsAppDemoAttachment = class WhatsAppDemoAttachment extends OwnedDemoEntity {
};
__decorate([
    Column({ name: 'profile_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "profileId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoProfile, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'profile_id' }),
    __metadata("design:type", WhatsAppDemoProfile)
], WhatsAppDemoAttachment.prototype, "profile", void 0);
__decorate([
    Column({ name: 'message_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoMessage, (message) => message.attachments, { nullable: true, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppDemoMessage)
], WhatsAppDemoAttachment.prototype, "message", void 0);
__decorate([
    Column({ type: 'enum', enum: DemoAttachmentKind }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "kind", void 0);
__decorate([
    Column({ name: 'storage_key', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "storageKey", void 0);
__decorate([
    Column({ name: 'file_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "fileName", void 0);
__decorate([
    Column({ name: 'mime_type', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "mimeType", void 0);
__decorate([
    Column({ name: 'size_bytes', type: 'bigint' }),
    __metadata("design:type", String)
], WhatsAppDemoAttachment.prototype, "sizeBytes", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppDemoAttachment.prototype, "width", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppDemoAttachment.prototype, "height", void 0);
__decorate([
    Column({ name: 'duration_ms', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppDemoAttachment.prototype, "durationMs", void 0);
WhatsAppDemoAttachment = __decorate([
    Entity('whatsapp_demo_attachments'),
    Index(['profileId', 'userId', 'tenantAdminId'])
], WhatsAppDemoAttachment);
export { WhatsAppDemoAttachment };
let WhatsAppDemoReaction = class WhatsAppDemoReaction extends OwnedDemoEntity {
};
__decorate([
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppDemoReaction.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoMessage, (message) => message.reactions, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppDemoMessage)
], WhatsAppDemoReaction.prototype, "message", void 0);
__decorate([
    Column({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], WhatsAppDemoReaction.prototype, "emoji", void 0);
__decorate([
    Column({ name: 'actor_key', type: 'varchar', length: 160, default: 'contact' }),
    __metadata("design:type", String)
], WhatsAppDemoReaction.prototype, "actorKey", void 0);
WhatsAppDemoReaction = __decorate([
    Entity('whatsapp_demo_reactions'),
    Index(['messageId', 'userId', 'tenantAdminId'])
], WhatsAppDemoReaction);
export { WhatsAppDemoReaction };
let WhatsAppDemoEvent = class WhatsAppDemoEvent extends OwnedDemoEntity {
};
__decorate([
    Column({ name: 'profile_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppDemoEvent.prototype, "profileId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoProfile, (profile) => profile.events, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'profile_id' }),
    __metadata("design:type", WhatsAppDemoProfile)
], WhatsAppDemoEvent.prototype, "profile", void 0);
__decorate([
    Column({ name: 'conversation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppDemoEvent.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppDemoConversation, { nullable: true, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppDemoConversation)
], WhatsAppDemoEvent.prototype, "conversation", void 0);
__decorate([
    Column({ name: 'event_type', type: 'enum', enum: DemoEventType }),
    __metadata("design:type", String)
], WhatsAppDemoEvent.prototype, "eventType", void 0);
__decorate([
    Column({ name: 'delay_ms', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppDemoEvent.prototype, "delayMs", void 0);
__decorate([
    Column({ name: 'scheduled_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppDemoEvent.prototype, "scheduledAt", void 0);
__decorate([
    Column({ name: 'duration_ms', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppDemoEvent.prototype, "durationMs", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoEvent.prototype, "infinite", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppDemoEvent.prototype, "randomize", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], WhatsAppDemoEvent.prototype, "payload", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppDemoEvent.prototype, "enabled", void 0);
__decorate([
    Column({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppDemoEvent.prototype, "sequence", void 0);
WhatsAppDemoEvent = __decorate([
    Entity('whatsapp_demo_events'),
    Index(['profileId', 'enabled', 'sequence']),
    Index(['userId', 'tenantAdminId'])
], WhatsAppDemoEvent);
export { WhatsAppDemoEvent };
