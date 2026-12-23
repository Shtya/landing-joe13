// Converted from So7baFit backend/src/whatsapp/entities/whatsapp.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, Unique, } from 'typeorm';
import { CoreEntity } from '../../../entities/core.entity.js';
import { User } from '../../../entities/global.entity.js';
export var WhatsAppAccountStatus;
(function (WhatsAppAccountStatus) {
    WhatsAppAccountStatus["DISCONNECTED"] = "disconnected";
    WhatsAppAccountStatus["CONNECTING"] = "connecting";
    WhatsAppAccountStatus["QR_PENDING"] = "qr_pending";
    WhatsAppAccountStatus["CONNECTED"] = "connected";
    WhatsAppAccountStatus["ERROR"] = "error";
})(WhatsAppAccountStatus || (WhatsAppAccountStatus = {}));
export var WhatsAppConversationType;
(function (WhatsAppConversationType) {
    WhatsAppConversationType["DIRECT"] = "direct";
    WhatsAppConversationType["GROUP"] = "group";
})(WhatsAppConversationType || (WhatsAppConversationType = {}));
export var WhatsAppMessageDirection;
(function (WhatsAppMessageDirection) {
    WhatsAppMessageDirection["INBOUND"] = "inbound";
    WhatsAppMessageDirection["OUTBOUND"] = "outbound";
})(WhatsAppMessageDirection || (WhatsAppMessageDirection = {}));
export var WhatsAppMessageStatus;
(function (WhatsAppMessageStatus) {
    WhatsAppMessageStatus["PENDING"] = "pending";
    WhatsAppMessageStatus["SENT"] = "sent";
    WhatsAppMessageStatus["DELIVERED"] = "delivered";
    WhatsAppMessageStatus["READ"] = "read";
    WhatsAppMessageStatus["PLAYED"] = "played";
    WhatsAppMessageStatus["FAILED"] = "failed";
})(WhatsAppMessageStatus || (WhatsAppMessageStatus = {}));
let WhatsAppAccount = class WhatsAppAccount extends CoreEntity {
};
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppAccount.prototype, "label", void 0);
__decorate([
    Index(),
    Column({ name: 'owner_admin_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAccount.prototype, "ownerAdminId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'owner_admin_id' }),
    __metadata("design:type", User)
], WhatsAppAccount.prototype, "ownerAdmin", void 0);
__decorate([
    Column({ name: 'phone_number', type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAccount.prototype, "phoneNumber", void 0);
__decorate([
    Column({ name: 'provider_name', type: 'varchar', length: 40, default: 'baileys' }),
    __metadata("design:type", String)
], WhatsAppAccount.prototype, "providerName", void 0);
__decorate([
    Column({
        type: 'enum',
        enum: WhatsAppAccountStatus,
        enumName: 'whatsapp_account_status',
        default: WhatsAppAccountStatus.DISCONNECTED,
    }),
    __metadata("design:type", String)
], WhatsAppAccount.prototype, "status", void 0);
__decorate([
    Column({ name: 'last_connected_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAccount.prototype, "lastConnectedAt", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAccount.prototype, "lastError", void 0);
__decorate([
    Column({ name: 'initial_hydrated_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAccount.prototype, "initialHydratedAt", void 0);
__decorate([
    Column({ name: 'last_history_sync_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAccount.prototype, "lastHistorySyncAt", void 0);
__decorate([
    Column({ name: 'provider_capabilities', type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], WhatsAppAccount.prototype, "providerCapabilities", void 0);
__decorate([
    OneToMany(() => WhatsAppAccountAccess, access => access.account),
    __metadata("design:type", Array)
], WhatsAppAccount.prototype, "access", void 0);
__decorate([
    OneToMany(() => WhatsAppConversation, conversation => conversation.account),
    __metadata("design:type", Array)
], WhatsAppAccount.prototype, "conversations", void 0);
WhatsAppAccount = __decorate([
    Entity('whatsapp_accounts')
], WhatsAppAccount);
export { WhatsAppAccount };
let WhatsAppAccountAccess = class WhatsAppAccountAccess extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAccountAccess.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, account => account.access, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppAccountAccess.prototype, "account", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAccountAccess.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppAccountAccess.prototype, "user", void 0);
__decorate([
    Column({ name: 'can_view', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccess.prototype, "canView", void 0);
__decorate([
    Column({ name: 'can_use', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccess.prototype, "canUse", void 0);
__decorate([
    Column({ name: 'can_manage', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccess.prototype, "canManage", void 0);
__decorate([
    Column({ name: 'can_assign', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccess.prototype, "canAssign", void 0);
__decorate([
    Column({ name: 'can_transfer', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccess.prototype, "canTransfer", void 0);
__decorate([
    Column({ name: 'notifications_enabled', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccess.prototype, "notificationsEnabled", void 0);
WhatsAppAccountAccess = __decorate([
    Entity('whatsapp_account_access'),
    Unique('uq_whatsapp_account_access', ['accountId', 'userId'])
], WhatsAppAccountAccess);
export { WhatsAppAccountAccess };
let WhatsAppProviderSession = class WhatsAppProviderSession extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppProviderSession.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppProviderSession.prototype, "account", void 0);
__decorate([
    Column({ name: 'provider_name', type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppProviderSession.prototype, "providerName", void 0);
__decorate([
    Column({ name: 'encrypted_data', type: 'text' }),
    __metadata("design:type", String)
], WhatsAppProviderSession.prototype, "encryptedData", void 0);
__decorate([
    Column({ name: 'key_version', type: 'int', default: 1 }),
    __metadata("design:type", Number)
], WhatsAppProviderSession.prototype, "keyVersion", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppProviderSession.prototype, "isActive", void 0);
WhatsAppProviderSession = __decorate([
    Entity('whatsapp_provider_sessions'),
    Unique('uq_whatsapp_provider_session', ['accountId', 'providerName'])
], WhatsAppProviderSession);
export { WhatsAppProviderSession };
let WhatsAppContact = class WhatsAppContact extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppContact.prototype, "account", void 0);
__decorate([
    Column({ name: 'wa_id', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "waId", void 0);
__decorate([
    Column({ name: 'phone_number', type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "phoneNumber", void 0);
__decorate([
    Column({ type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "name", void 0);
__decorate([
    Column({ name: 'avatar_url', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "avatarUrl", void 0);
__decorate([
    Column({ name: 'is_business', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppContact.prototype, "isBusiness", void 0);
__decorate([
    Column({ name: 'phonebook_name', type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "phonebookName", void 0);
__decorate([
    Column({ name: 'local_name', type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "localName", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "notes", void 0);
__decorate([
    Column({ name: 'is_saved', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppContact.prototype, "isSaved", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'whatsapp' }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "source", void 0);
__decorate([
    Column({ name: 'saved_by_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "savedByUserId", void 0);
__decorate([
    Column({ name: 'wa_registration', type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "waRegistration", void 0);
__decorate([
    Column({ name: 'wa_checked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppContact.prototype, "waCheckedAt", void 0);
__decorate([
    Column({ name: 'wa_sync_status', type: 'varchar', length: 20, default: 'not_requested' }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "waSyncStatus", void 0);
__decorate([
    Column({ name: 'wa_sync_op', type: 'varchar', length: 10, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "waSyncOp", void 0);
__decorate([
    Column({ name: 'wa_sync_error', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppContact.prototype, "waSyncError", void 0);
__decorate([
    Column({ name: 'wa_sync_attempts', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppContact.prototype, "waSyncAttempts", void 0);
__decorate([
    Column({ name: 'wa_sync_next_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppContact.prototype, "waSyncNextAt", void 0);
__decorate([
    Column({ name: 'wa_synced_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppContact.prototype, "waSyncedAt", void 0);
WhatsAppContact = __decorate([
    Entity('whatsapp_contacts'),
    Unique('uq_whatsapp_contact_account_wa_id', ['accountId', 'waId'])
    // Expression index from migrations/20260928_whatsapp_p2_indexes.sql; TypeORM must not manage it.
    ,
    Index('idx_whatsapp_contacts_account_phone_digits', { synchronize: false })
], WhatsAppContact);
export { WhatsAppContact };
let WhatsAppGroup = class WhatsAppGroup extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppGroup.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppGroup.prototype, "account", void 0);
__decorate([
    Column({ name: 'wa_id', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppGroup.prototype, "waId", void 0);
__decorate([
    Column({ type: 'varchar', length: 240 }),
    __metadata("design:type", String)
], WhatsAppGroup.prototype, "subject", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppGroup.prototype, "description", void 0);
__decorate([
    Column({ name: 'owner_wa_id', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppGroup.prototype, "ownerWaId", void 0);
__decorate([
    Column({ name: 'participant_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppGroup.prototype, "participantCount", void 0);
__decorate([
    Column({ name: 'avatar_url', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppGroup.prototype, "avatarUrl", void 0);
__decorate([
    Column({ name: 'metadata_synced_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppGroup.prototype, "metadataSyncedAt", void 0);
__decorate([
    OneToMany(() => WhatsAppGroupParticipant, participant => participant.group),
    __metadata("design:type", Array)
], WhatsAppGroup.prototype, "participants", void 0);
WhatsAppGroup = __decorate([
    Entity('whatsapp_groups'),
    Unique('uq_whatsapp_group_account_wa_id', ['accountId', 'waId'])
], WhatsAppGroup);
export { WhatsAppGroup };
let WhatsAppGroupParticipant = class WhatsAppGroupParticipant extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'group_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppGroupParticipant.prototype, "groupId", void 0);
__decorate([
    ManyToOne(() => WhatsAppGroup, group => group.participants, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'group_id' }),
    __metadata("design:type", WhatsAppGroup)
], WhatsAppGroupParticipant.prototype, "group", void 0);
__decorate([
    Column({ name: 'wa_id', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppGroupParticipant.prototype, "waId", void 0);
__decorate([
    Column({ name: 'display_name', type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], WhatsAppGroupParticipant.prototype, "displayName", void 0);
__decorate([
    Column({ name: 'is_admin', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppGroupParticipant.prototype, "isAdmin", void 0);
__decorate([
    Column({ name: 'is_super_admin', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppGroupParticipant.prototype, "isSuperAdmin", void 0);
WhatsAppGroupParticipant = __decorate([
    Entity('whatsapp_group_participants'),
    Unique('uq_whatsapp_group_participant', ['groupId', 'waId'])
], WhatsAppGroupParticipant);
export { WhatsAppGroupParticipant };
let WhatsAppConversation = class WhatsAppConversation extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, account => account.conversations, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppConversation.prototype, "account", void 0);
__decorate([
    Column({
        type: 'enum',
        enum: WhatsAppConversationType,
        enumName: 'whatsapp_conversation_type',
    }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "type", void 0);
__decorate([
    Column({ name: 'provider_chat_id', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "providerChatId", void 0);
__decorate([
    Index('idx_whatsapp_conversations_contact_id'),
    Column({ name: 'contact_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "contactId", void 0);
__decorate([
    ManyToOne(() => WhatsAppContact, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'contact_id' }),
    __metadata("design:type", WhatsAppContact)
], WhatsAppConversation.prototype, "contact", void 0);
__decorate([
    Column({ name: 'group_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "groupId", void 0);
__decorate([
    OneToOne(() => WhatsAppGroup, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'group_id' }),
    __metadata("design:type", WhatsAppGroup)
], WhatsAppConversation.prototype, "group", void 0);
__decorate([
    Index(),
    Column({ name: 'assigned_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "assignedUserId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'assigned_user_id' }),
    __metadata("design:type", User)
], WhatsAppConversation.prototype, "assignedUser", void 0);
__decorate([
    Column({ name: 'last_message_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppConversation.prototype, "lastMessageAt", void 0);
__decorate([
    Column({ name: 'last_provider_sync_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppConversation.prototype, "lastProviderSyncAt", void 0);
__decorate([
    Column({ name: 'oldest_provider_cursor', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversation.prototype, "oldestProviderCursor", void 0);
__decorate([
    Column({ name: 'has_more_provider_history', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppConversation.prototype, "hasMoreProviderHistory", void 0);
__decorate([
    Column({ name: 'unread_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppConversation.prototype, "unreadCount", void 0);
__decorate([
    Column({ name: 'is_closed', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppConversation.prototype, "isClosed", void 0);
__decorate([
    OneToMany(() => WhatsAppMessage, message => message.conversation),
    __metadata("design:type", Array)
], WhatsAppConversation.prototype, "messages", void 0);
WhatsAppConversation = __decorate([
    Entity('whatsapp_conversations'),
    Unique('uq_whatsapp_conversation_account_chat', ['accountId', 'providerChatId'])
], WhatsAppConversation);
export { WhatsAppConversation };
let WhatsAppConversationAssignment = class WhatsAppConversationAssignment extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConversationAssignment.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppConversationAssignment.prototype, "conversation", void 0);
__decorate([
    Index(),
    Column({ name: 'assigned_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationAssignment.prototype, "assignedUserId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'assigned_user_id' }),
    __metadata("design:type", User)
], WhatsAppConversationAssignment.prototype, "assignedUser", void 0);
__decorate([
    Column({ name: 'assigned_by_user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConversationAssignment.prototype, "assignedByUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'assigned_by_user_id' }),
    __metadata("design:type", User)
], WhatsAppConversationAssignment.prototype, "assignedByUser", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], WhatsAppConversationAssignment.prototype, "action", void 0);
__decorate([
    Column({ name: 'previous_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationAssignment.prototype, "previousUserId", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationAssignment.prototype, "note", void 0);
WhatsAppConversationAssignment = __decorate([
    Entity('whatsapp_conversation_assignments')
], WhatsAppConversationAssignment);
export { WhatsAppConversationAssignment };
let WhatsAppConversationPreference = class WhatsAppConversationPreference extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationPreference.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppConversationPreference.prototype, "conversation", void 0);
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationPreference.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { nullable: true, onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppConversationPreference.prototype, "account", void 0);
__decorate([
    Index(),
    Column({ name: 'provider_chat_id', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationPreference.prototype, "providerChatId", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConversationPreference.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppConversationPreference.prototype, "user", void 0);
__decorate([
    Column({ name: 'is_favorite', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppConversationPreference.prototype, "isFavorite", void 0);
__decorate([
    Column({ name: 'is_pinned', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppConversationPreference.prototype, "isPinned", void 0);
__decorate([
    Column({ name: 'pinned_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppConversationPreference.prototype, "pinnedAt", void 0);
__decorate([
    Column({ name: 'is_archived', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppConversationPreference.prototype, "isArchived", void 0);
__decorate([
    Column({ name: 'is_muted', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppConversationPreference.prototype, "isMuted", void 0);
__decorate([
    Column({ name: 'muted_until', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppConversationPreference.prototype, "mutedUntil", void 0);
__decorate([
    Column({ name: 'keep_in_touch_days', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppConversationPreference.prototype, "keepInTouchDays", void 0);
__decorate([
    Column({ name: 'keep_in_touch_group', type: 'varchar', length: 16, nullable: true }),
    __metadata("design:type", String)
], WhatsAppConversationPreference.prototype, "keepInTouchGroup", void 0);
WhatsAppConversationPreference = __decorate([
    Entity('whatsapp_conversation_preferences'),
    Unique('uq_whatsapp_conversation_preference', ['conversationId', 'userId']),
    Unique('uq_wa_conv_pref_account_chat_user', ['accountId', 'providerChatId', 'userId'])
], WhatsAppConversationPreference);
export { WhatsAppConversationPreference };
let WhatsAppMessage = class WhatsAppMessage extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppMessage.prototype, "account", void 0);
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, conversation => conversation.messages, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppMessage.prototype, "conversation", void 0);
__decorate([
    Column({ name: 'provider_message_id', type: 'varchar', length: 300 }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "providerMessageId", void 0);
__decorate([
    Column({ name: 'provider_name', type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "providerName", void 0);
__decorate([
    Column({
        type: 'enum',
        enum: WhatsAppMessageDirection,
        enumName: 'whatsapp_message_direction',
    }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "direction", void 0);
__decorate([
    Index(),
    Column({ name: 'sender_wa_id', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "senderWaId", void 0);
__decorate([
    Index(),
    Column({ name: 'sender_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "senderUserId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'sender_user_id' }),
    __metadata("design:type", User)
], WhatsAppMessage.prototype, "senderUser", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "type", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "text", void 0);
__decorate([
    Column({
        type: 'enum',
        enum: WhatsAppMessageStatus,
        enumName: 'whatsapp_message_status',
        default: WhatsAppMessageStatus.PENDING,
    }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "status", void 0);
__decorate([
    Column({ name: 'status_updated_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessage.prototype, "statusUpdatedAt", void 0);
__decorate([
    Column({ name: 'quoted_provider_message_id', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "quotedProviderMessageId", void 0);
__decorate([
    Column({ name: 'is_starred', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppMessage.prototype, "isStarred", void 0);
__decorate([
    Column({ name: 'is_forwarded', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppMessage.prototype, "isForwarded", void 0);
__decorate([
    Column({ name: 'is_pinned', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppMessage.prototype, "isPinned", void 0);
__decorate([
    Column({ name: 'edited_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessage.prototype, "editedAt", void 0);
__decorate([
    Column({ name: 'edit_history', type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], WhatsAppMessage.prototype, "editHistory", void 0);
__decorate([
    Column({ name: 'pinned_until', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessage.prototype, "pinnedUntil", void 0);
__decorate([
    Column({ name: 'deleted_mode', type: 'varchar', length: 20, default: 'none' }),
    __metadata("design:type", String)
], WhatsAppMessage.prototype, "deletedMode", void 0);
__decorate([
    Column({ name: 'provider_deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessage.prototype, "providerDeletedAt", void 0);
__decorate([
    Column({ name: 'provider_timestamp', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppMessage.prototype, "providerTimestamp", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WhatsAppMessage.prototype, "raw", void 0);
__decorate([
    OneToMany(() => WhatsAppMessageAttachment, attachment => attachment.message),
    __metadata("design:type", Array)
], WhatsAppMessage.prototype, "attachments", void 0);
__decorate([
    OneToMany(() => WhatsAppMessageReaction, reaction => reaction.message),
    __metadata("design:type", Array)
], WhatsAppMessage.prototype, "reactions", void 0);
WhatsAppMessage = __decorate([
    Entity('whatsapp_messages'),
    Unique('uq_whatsapp_message_account_provider', ['accountId', 'providerMessageId']),
    Index('idx_whatsapp_messages_conversation_timestamp', ['conversationId', 'providerTimestamp'])
], WhatsAppMessage);
export { WhatsAppMessage };
let WhatsAppMessageReaction = class WhatsAppMessageReaction extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageReaction.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessage, message => message.reactions, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppMessage)
], WhatsAppMessageReaction.prototype, "message", void 0);
__decorate([
    Column({ name: 'actor_key', type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], WhatsAppMessageReaction.prototype, "actorKey", void 0);
__decorate([
    Column({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], WhatsAppMessageReaction.prototype, "emoji", void 0);
__decorate([
    Column({ name: 'reacted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageReaction.prototype, "reactedAt", void 0);
WhatsAppMessageReaction = __decorate([
    Entity('whatsapp_message_reactions'),
    Unique('uq_whatsapp_message_reaction_actor', ['messageId', 'actorKey'])
], WhatsAppMessageReaction);
export { WhatsAppMessageReaction };
/** Per-member delivery/read receipts for outbound group messages. */
let WhatsAppMessageReceipt = class WhatsAppMessageReceipt extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageReceipt.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessage, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppMessage)
], WhatsAppMessageReceipt.prototype, "message", void 0);
__decorate([
    Column({ name: 'participant_key', type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], WhatsAppMessageReceipt.prototype, "participantKey", void 0);
__decorate([
    Column({ name: 'delivered_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageReceipt.prototype, "deliveredAt", void 0);
__decorate([
    Column({ name: 'read_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageReceipt.prototype, "readAt", void 0);
__decorate([
    Column({ name: 'played_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageReceipt.prototype, "playedAt", void 0);
WhatsAppMessageReceipt = __decorate([
    Entity('whatsapp_message_receipts'),
    Unique('uq_whatsapp_message_receipt_participant', ['messageId', 'participantKey'])
], WhatsAppMessageReceipt);
export { WhatsAppMessageReceipt };
let WhatsAppMessageAttachment = class WhatsAppMessageAttachment extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessage, message => message.attachments, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppMessage)
], WhatsAppMessageAttachment.prototype, "message", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "type", void 0);
__decorate([
    Column({ name: 'mime_type', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "mimeType", void 0);
__decorate([
    Column({ name: 'file_name', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "fileName", void 0);
__decorate([
    Column({ name: 'file_size_bytes', type: 'bigint', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "fileSizeBytes", void 0);
__decorate([
    Column({ name: 'provider_media_id', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "providerMediaId", void 0);
__decorate([
    Column({ name: 'storage_path', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "storagePath", void 0);
__decorate([
    Column({ name: 'download_status', type: 'varchar', length: 30, default: 'pending' }),
    __metadata("design:type", String)
], WhatsAppMessageAttachment.prototype, "downloadStatus", void 0);
WhatsAppMessageAttachment = __decorate([
    Entity('whatsapp_message_attachments')
], WhatsAppMessageAttachment);
export { WhatsAppMessageAttachment };
let WhatsAppStatus = class WhatsAppStatus extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppStatus.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppStatus.prototype, "account", void 0);
__decorate([
    Column({ name: 'provider_status_id', type: 'varchar', length: 300 }),
    __metadata("design:type", String)
], WhatsAppStatus.prototype, "providerStatusId", void 0);
__decorate([
    Column({ name: 'sender_wa_id', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppStatus.prototype, "senderWaId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppStatus.prototype, "type", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppStatus.prototype, "caption", void 0);
__decorate([
    Column({ name: 'is_own', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppStatus.prototype, "isOwn", void 0);
__decorate([
    Column({ name: 'published_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppStatus.prototype, "publishedAt", void 0);
__decorate([
    Column({ name: 'expires_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppStatus.prototype, "expiresAt", void 0);
__decorate([
    Column({ name: 'media_path', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppStatus.prototype, "mediaPath", void 0);
WhatsAppStatus = __decorate([
    Entity('whatsapp_statuses'),
    Unique('uq_whatsapp_status_account_provider', ['accountId', 'providerStatusId'])
], WhatsAppStatus);
export { WhatsAppStatus };
let WhatsAppStatusHistory = class WhatsAppStatusHistory extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppStatusHistory.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppStatusHistory.prototype, "account", void 0);
__decorate([
    Column({ name: 'provider_status_id', type: 'varchar', length: 300 }),
    __metadata("design:type", String)
], WhatsAppStatusHistory.prototype, "providerStatusId", void 0);
__decorate([
    Column({ name: 'sender_wa_id', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppStatusHistory.prototype, "senderWaId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], WhatsAppStatusHistory.prototype, "type", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppStatusHistory.prototype, "caption", void 0);
__decorate([
    Column({ name: 'is_own', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppStatusHistory.prototype, "isOwn", void 0);
__decorate([
    Column({ name: 'published_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppStatusHistory.prototype, "publishedAt", void 0);
__decorate([
    Column({ name: 'expires_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppStatusHistory.prototype, "expiresAt", void 0);
__decorate([
    Column({ name: 'media_path', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppStatusHistory.prototype, "mediaPath", void 0);
__decorate([
    Column({ name: 'archived_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppStatusHistory.prototype, "archivedAt", void 0);
__decorate([
    Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppStatusHistory.prototype, "revokedAt", void 0);
WhatsAppStatusHistory = __decorate([
    Entity('whatsapp_status_history'),
    Unique('uq_whatsapp_status_history_account_provider', ['accountId', 'providerStatusId'])
], WhatsAppStatusHistory);
export { WhatsAppStatusHistory };
let WhatsAppConnectionLog = class WhatsAppConnectionLog extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConnectionLog.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppConnectionLog.prototype, "account", void 0);
__decorate([
    Column({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], WhatsAppConnectionLog.prototype, "event", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppConnectionLog.prototype, "message", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WhatsAppConnectionLog.prototype, "metadata", void 0);
WhatsAppConnectionLog = __decorate([
    Entity('whatsapp_connection_logs')
], WhatsAppConnectionLog);
export { WhatsAppConnectionLog };
let WhatsAppAuditLog = class WhatsAppAuditLog extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'actor_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAuditLog.prototype, "actorUserId", void 0);
__decorate([
    ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' }),
    JoinColumn({ name: 'actor_user_id' }),
    __metadata("design:type", User)
], WhatsAppAuditLog.prototype, "actor", void 0);
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAuditLog.prototype, "accountId", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppAuditLog.prototype, "action", void 0);
__decorate([
    Column({ name: 'target_type', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAuditLog.prototype, "targetType", void 0);
__decorate([
    Column({ name: 'target_id', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAuditLog.prototype, "targetId", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WhatsAppAuditLog.prototype, "metadata", void 0);
WhatsAppAuditLog = __decorate([
    Entity('whatsapp_audit_logs')
], WhatsAppAuditLog);
export { WhatsAppAuditLog };
let WhatsAppConversationNote = class WhatsAppConversationNote extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConversationNote.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppConversationNote.prototype, "conversation", void 0);
__decorate([
    Index(),
    Column({ name: 'author_user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppConversationNote.prototype, "authorUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'author_user_id' }),
    __metadata("design:type", User)
], WhatsAppConversationNote.prototype, "author", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], WhatsAppConversationNote.prototype, "text", void 0);
WhatsAppConversationNote = __decorate([
    Entity('whatsapp_conversation_notes'),
    Index('idx_whatsapp_conversation_notes_conversation', ['conversationId', 'created_at'])
], WhatsAppConversationNote);
export { WhatsAppConversationNote };
let WhatsAppVoiceChangerSettings = class WhatsAppVoiceChangerSettings extends CoreEntity {
};
__decorate([
    Index({ unique: true }),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerSettings.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppVoiceChangerSettings.prototype, "user", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppVoiceChangerSettings.prototype, "configured", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppVoiceChangerSettings.prototype, "enabled", void 0);
__decorate([
    Column({ type: 'varchar', length: 32, default: 'off' }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerSettings.prototype, "provider", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, default: 'deeper' }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerSettings.prototype, "preset", void 0);
__decorate([
    Column({ name: 'pitch_semitones', type: 'int', default: -5 }),
    __metadata("design:type", Number)
], WhatsAppVoiceChangerSettings.prototype, "pitchSemitones", void 0);
__decorate([
    Column({ name: 'voice_id', type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerSettings.prototype, "voiceId", void 0);
WhatsAppVoiceChangerSettings = __decorate([
    Entity('whatsapp_voice_changer_settings')
], WhatsAppVoiceChangerSettings);
export { WhatsAppVoiceChangerSettings };
let WhatsAppVoiceChangerCredential = class WhatsAppVoiceChangerCredential extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerCredential.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppVoiceChangerCredential.prototype, "user", void 0);
__decorate([
    Column({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerCredential.prototype, "provider", void 0);
__decorate([
    Column({ name: 'encrypted_api_key', type: 'text' }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerCredential.prototype, "encryptedApiKey", void 0);
__decorate([
    Column({ name: 'key_last_four', type: 'varchar', length: 8 }),
    __metadata("design:type", String)
], WhatsAppVoiceChangerCredential.prototype, "keyLastFour", void 0);
WhatsAppVoiceChangerCredential = __decorate([
    Entity('whatsapp_voice_changer_credentials'),
    Unique('uq_wa_voice_changer_user_provider', ['userId', 'provider'])
], WhatsAppVoiceChangerCredential);
export { WhatsAppVoiceChangerCredential };
let WhatsAppSavedSticker = class WhatsAppSavedSticker extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppSavedSticker.prototype, "account", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppSavedSticker.prototype, "user", void 0);
__decorate([
    Column({ name: 'file_hash', type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "fileHash", void 0);
__decorate([
    Column({ name: 'mime_type', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "mimeType", void 0);
__decorate([
    Column({ name: 'file_name', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "fileName", void 0);
__decorate([
    Column({ name: 'storage_path', type: 'varchar', length: 1024 }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "storagePath", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'upload' }),
    __metadata("design:type", String)
], WhatsAppSavedSticker.prototype, "source", void 0);
__decorate([
    Column({ name: 'is_animated', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppSavedSticker.prototype, "isAnimated", void 0);
WhatsAppSavedSticker = __decorate([
    Entity('whatsapp_saved_stickers'),
    Unique('uq_whatsapp_saved_sticker_hash', ['accountId', 'fileHash'])
], WhatsAppSavedSticker);
export { WhatsAppSavedSticker };
/**
 * A video pulled from a TikTok / Instagram / Facebook link found in a message.
 *
 * One row per (message, user, normalized url) so reopening the chat shows the
 * already-downloaded clip instead of fetching it again, and a failure keeps its
 * reason around for the retry affordance.
 */
let WhatsAppSocialDownload = class WhatsAppSocialDownload extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessage, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppMessage)
], WhatsAppSocialDownload.prototype, "message", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppSocialDownload.prototype, "user", void 0);
__decorate([
    Column({ name: 'source_url', type: 'varchar', length: 1024 }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "sourceUrl", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "platform", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'pending' }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "status", void 0);
__decorate([
    Column({ type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "title", void 0);
__decorate([
    Column({ name: 'storage_path', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "storagePath", void 0);
__decorate([
    Column({ name: 'mime_type', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "mimeType", void 0);
__decorate([
    Column({ name: 'file_size_bytes', type: 'bigint', nullable: true }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "fileSizeBytes", void 0);
__decorate([
    Column({ name: 'duration_seconds', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppSocialDownload.prototype, "durationSeconds", void 0);
__decorate([
    Column({ name: 'error_message', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppSocialDownload.prototype, "errorMessage", void 0);
__decorate([
    Column({ name: 'completed_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppSocialDownload.prototype, "completedAt", void 0);
WhatsAppSocialDownload = __decorate([
    Entity('whatsapp_social_downloads'),
    Index('idx_whatsapp_social_downloads_message', ['messageId']),
    Unique('uq_whatsapp_social_download_target', ['messageId', 'userId', 'sourceUrl'])
], WhatsAppSocialDownload);
export { WhatsAppSocialDownload };
/**
 * A video staged for publishing as one or more stories.
 *
 * The draft exists so the cut clips can be reviewed before anything is published,
 * and so a partially published sequence is recoverable: each part carries its own
 * status, and publishing resumes from the first one that has not gone out.
 */
let WhatsAppStoryDraft = class WhatsAppStoryDraft extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppStoryDraft.prototype, "user", void 0);
__decorate([
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "accountId", void 0);
__decorate([
    Column({ name: 'source_attachment_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "sourceAttachmentId", void 0);
__decorate([
    Column({ name: 'source_label', type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "sourceLabel", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'draft' }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "status", void 0);
__decorate([
    Column({ name: 'total_duration_seconds', type: 'float', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppStoryDraft.prototype, "totalDurationSeconds", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "caption", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppStoryDraft.prototype, "parts", void 0);
__decorate([
    Column({ name: 'error_message', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppStoryDraft.prototype, "errorMessage", void 0);
__decorate([
    Column({ name: 'published_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppStoryDraft.prototype, "publishedAt", void 0);
WhatsAppStoryDraft = __decorate([
    Entity('whatsapp_story_drafts'),
    Index('idx_whatsapp_story_drafts_user', ['userId'])
], WhatsAppStoryDraft);
export { WhatsAppStoryDraft };
/**
 * A user's folder inside the saved-media library.
 *
 * Deliberately not tied to a conversation or an account: the point of the library
 * is that a converted voice note outlives the chat it came from and can be sent
 * to any conversation later.
 */
let WhatsAppMediaLibraryFolder = class WhatsAppMediaLibraryFolder extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryFolder.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppMediaLibraryFolder.prototype, "user", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryFolder.prototype, "name", void 0);
WhatsAppMediaLibraryFolder = __decorate([
    Entity('whatsapp_media_library_folders'),
    Index('idx_whatsapp_media_library_folders_user', ['userId'])
], WhatsAppMediaLibraryFolder);
export { WhatsAppMediaLibraryFolder };
/**
 * One saved asset. `storage_path` points at the library's own copy of the file, so
 * clearing a chat or losing the original attachment does not break playback or
 * re-sending.
 */
let WhatsAppMediaLibraryItem = class WhatsAppMediaLibraryItem extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppMediaLibraryItem.prototype, "user", void 0);
__decorate([
    Column({ name: 'folder_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "folderId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMediaLibraryFolder, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'folder_id' }),
    __metadata("design:type", WhatsAppMediaLibraryFolder)
], WhatsAppMediaLibraryItem.prototype, "folder", void 0);
__decorate([
    Column({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "title", void 0);
__decorate([
    Column({ name: 'media_type', type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "mediaType", void 0);
__decorate([
    Column({ name: 'mime_type', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "mimeType", void 0);
__decorate([
    Column({ name: 'file_name', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "fileName", void 0);
__decorate([
    Column({ name: 'storage_path', type: 'varchar', length: 1024 }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "storagePath", void 0);
__decorate([
    Column({ name: 'file_size_bytes', type: 'bigint', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "fileSizeBytes", void 0);
__decorate([
    Column({ name: 'duration_seconds', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppMediaLibraryItem.prototype, "durationSeconds", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'attachment' }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "source", void 0);
__decorate([
    Column({ name: 'source_attachment_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "sourceAttachmentId", void 0);
__decorate([
    Column({ name: 'source_conversation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMediaLibraryItem.prototype, "sourceConversationId", void 0);
__decorate([
    Column({ name: 'last_sent_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMediaLibraryItem.prototype, "lastSentAt", void 0);
WhatsAppMediaLibraryItem = __decorate([
    Entity('whatsapp_media_library_items'),
    Index('idx_whatsapp_media_library_items_user', ['userId']),
    Index('idx_whatsapp_media_library_items_folder', ['folderId'])
], WhatsAppMediaLibraryItem);
export { WhatsAppMediaLibraryItem };
let WhatsAppChatMessageGroup = class WhatsAppChatMessageGroup extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroup.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppChatMessageGroup.prototype, "conversation", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroup.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppChatMessageGroup.prototype, "user", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroup.prototype, "name", void 0);
WhatsAppChatMessageGroup = __decorate([
    Entity('whatsapp_chat_message_groups'),
    Index('idx_whatsapp_chat_message_groups_conversation', ['conversationId'])
], WhatsAppChatMessageGroup);
export { WhatsAppChatMessageGroup };
let WhatsAppChatMessageGroupItem = class WhatsAppChatMessageGroupItem extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'group_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroupItem.prototype, "groupId", void 0);
__decorate([
    ManyToOne(() => WhatsAppChatMessageGroup, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'group_id' }),
    __metadata("design:type", WhatsAppChatMessageGroup)
], WhatsAppChatMessageGroupItem.prototype, "group", void 0);
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroupItem.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppChatMessageGroupItem.prototype, "conversation", void 0);
__decorate([
    Index(),
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroupItem.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessage, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppMessage)
], WhatsAppChatMessageGroupItem.prototype, "message", void 0);
__decorate([
    Index(),
    Column({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppChatMessageGroupItem.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], WhatsAppChatMessageGroupItem.prototype, "user", void 0);
WhatsAppChatMessageGroupItem = __decorate([
    Entity('whatsapp_chat_message_group_items'),
    Index('idx_whatsapp_chat_message_group_items_group', ['groupId']),
    Index('idx_whatsapp_chat_message_group_items_conversation', ['conversationId'])
], WhatsAppChatMessageGroupItem);
export { WhatsAppChatMessageGroupItem };
export var WhatsAppMessageScheduleKind;
(function (WhatsAppMessageScheduleKind) {
    WhatsAppMessageScheduleKind["ONCE"] = "once";
    WhatsAppMessageScheduleKind["RECURRING"] = "recurring";
})(WhatsAppMessageScheduleKind || (WhatsAppMessageScheduleKind = {}));
export var WhatsAppMessageScheduleStatus;
(function (WhatsAppMessageScheduleStatus) {
    WhatsAppMessageScheduleStatus["ACTIVE"] = "active";
    WhatsAppMessageScheduleStatus["PAUSED"] = "paused";
    WhatsAppMessageScheduleStatus["PROCESSING"] = "processing";
    WhatsAppMessageScheduleStatus["COMPLETED"] = "completed";
    WhatsAppMessageScheduleStatus["CANCELLED"] = "cancelled";
    /** A one-time send that kept failing; it waits for the user to retry, edit or delete it. */
    WhatsAppMessageScheduleStatus["FAILED"] = "failed";
})(WhatsAppMessageScheduleStatus || (WhatsAppMessageScheduleStatus = {}));
export var WhatsAppMessageScheduleRecipientStatus;
(function (WhatsAppMessageScheduleRecipientStatus) {
    WhatsAppMessageScheduleRecipientStatus["ACTIVE"] = "active";
    WhatsAppMessageScheduleRecipientStatus["REMOVED"] = "removed";
})(WhatsAppMessageScheduleRecipientStatus || (WhatsAppMessageScheduleRecipientStatus = {}));
export var WhatsAppMessageScheduleRunStatus;
(function (WhatsAppMessageScheduleRunStatus) {
    WhatsAppMessageScheduleRunStatus["RUNNING"] = "running";
    WhatsAppMessageScheduleRunStatus["COMPLETED"] = "completed";
    WhatsAppMessageScheduleRunStatus["PARTIAL"] = "partial";
    WhatsAppMessageScheduleRunStatus["FAILED"] = "failed";
})(WhatsAppMessageScheduleRunStatus || (WhatsAppMessageScheduleRunStatus = {}));
export var WhatsAppMessageScheduleDeliveryStatus;
(function (WhatsAppMessageScheduleDeliveryStatus) {
    WhatsAppMessageScheduleDeliveryStatus["PENDING"] = "pending";
    WhatsAppMessageScheduleDeliveryStatus["SENT"] = "sent";
    WhatsAppMessageScheduleDeliveryStatus["FAILED"] = "failed";
    WhatsAppMessageScheduleDeliveryStatus["SKIPPED"] = "skipped";
})(WhatsAppMessageScheduleDeliveryStatus || (WhatsAppMessageScheduleDeliveryStatus = {}));
let WhatsAppMessageSchedule = class WhatsAppMessageSchedule extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppMessageSchedule.prototype, "account", void 0);
__decorate([
    Index(),
    Column({ name: 'created_by_user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "createdByUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'created_by_user_id' }),
    __metadata("design:type", User)
], WhatsAppMessageSchedule.prototype, "createdByUser", void 0);
__decorate([
    Column({ type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "title", void 0);
__decorate([
    Column({ type: 'varchar', length: 32, default: 'text' }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "type", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "text", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "caption", void 0);
__decorate([
    Column({ name: 'file_id', type: 'varchar', length: 1024, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "fileId", void 0);
__decorate([
    Column({ name: 'file_name', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "fileName", void 0);
__decorate([
    Column({ name: 'quoted_provider_message_id', type: 'varchar', length: 128, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "quotedProviderMessageId", void 0);
__decorate([
    Column({ name: 'schedule_kind', type: 'varchar', length: 16, default: 'once' }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "scheduleKind", void 0);
__decorate([
    Column({ name: 'scheduled_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageSchedule.prototype, "scheduledAt", void 0);
__decorate([
    Column({ name: 'time_of_day', type: 'varchar', length: 8, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "timeOfDay", void 0);
__decorate([
    Column({ type: 'varchar', length: 64, default: 'Asia/Qatar' }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "timezone", void 0);
__decorate([
    Column({ name: 'days_of_week', type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppMessageSchedule.prototype, "daysOfWeek", void 0);
__decorate([
    Column({ name: 'recurrence_start_date', type: 'date', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "recurrenceStartDate", void 0);
__decorate([
    Column({ name: 'recurrence_end_date', type: 'date', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "recurrenceEndDate", void 0);
__decorate([
    Index(),
    Column({ name: 'next_run_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageSchedule.prototype, "nextRunAt", void 0);
__decorate([
    Column({ name: 'last_run_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageSchedule.prototype, "lastRunAt", void 0);
__decorate([
    Index(),
    Column({ type: 'varchar', length: 16, default: 'active' }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "status", void 0);
__decorate([
    Column({ name: 'client_message_id', type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "clientMessageId", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageSchedule.prototype, "lastError", void 0);
__decorate([
    OneToMany(() => WhatsAppMessageScheduleRecipient, recipient => recipient.schedule),
    __metadata("design:type", Array)
], WhatsAppMessageSchedule.prototype, "recipients", void 0);
__decorate([
    OneToMany(() => WhatsAppMessageScheduleRun, run => run.schedule),
    __metadata("design:type", Array)
], WhatsAppMessageSchedule.prototype, "runs", void 0);
WhatsAppMessageSchedule = __decorate([
    Entity('whatsapp_message_schedules'),
    Index('idx_whatsapp_message_schedules_account', ['accountId'])
], WhatsAppMessageSchedule);
export { WhatsAppMessageSchedule };
let WhatsAppMessageScheduleRecipient = class WhatsAppMessageScheduleRecipient extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'schedule_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleRecipient.prototype, "scheduleId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessageSchedule, schedule => schedule.recipients, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'schedule_id' }),
    __metadata("design:type", WhatsAppMessageSchedule)
], WhatsAppMessageScheduleRecipient.prototype, "schedule", void 0);
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleRecipient.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppMessageScheduleRecipient.prototype, "conversation", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'active' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleRecipient.prototype, "status", void 0);
__decorate([
    Column({ name: 'last_sent_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppMessageScheduleRecipient.prototype, "lastSentAt", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleRecipient.prototype, "lastError", void 0);
WhatsAppMessageScheduleRecipient = __decorate([
    Entity('whatsapp_message_schedule_recipients'),
    Unique('uq_whatsapp_message_schedule_recipient', ['scheduleId', 'conversationId'])
], WhatsAppMessageScheduleRecipient);
export { WhatsAppMessageScheduleRecipient };
let WhatsAppMessageScheduleRun = class WhatsAppMessageScheduleRun extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'schedule_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleRun.prototype, "scheduleId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessageSchedule, schedule => schedule.runs, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'schedule_id' }),
    __metadata("design:type", WhatsAppMessageSchedule)
], WhatsAppMessageScheduleRun.prototype, "schedule", void 0);
__decorate([
    Column({ name: 'run_at', type: 'timestamptz', default: () => 'now()' }),
    __metadata("design:type", Date)
], WhatsAppMessageScheduleRun.prototype, "runAt", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'running' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleRun.prototype, "status", void 0);
__decorate([
    Column({ name: 'total_recipients', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppMessageScheduleRun.prototype, "totalRecipients", void 0);
__decorate([
    Column({ name: 'sent_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppMessageScheduleRun.prototype, "sentCount", void 0);
__decorate([
    Column({ name: 'failed_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppMessageScheduleRun.prototype, "failedCount", void 0);
__decorate([
    OneToMany(() => WhatsAppMessageScheduleDelivery, delivery => delivery.run),
    __metadata("design:type", Array)
], WhatsAppMessageScheduleRun.prototype, "deliveries", void 0);
WhatsAppMessageScheduleRun = __decorate([
    Entity('whatsapp_message_schedule_runs')
], WhatsAppMessageScheduleRun);
export { WhatsAppMessageScheduleRun };
let WhatsAppMessageScheduleDelivery = class WhatsAppMessageScheduleDelivery extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'run_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "runId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessageScheduleRun, run => run.deliveries, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'run_id' }),
    __metadata("design:type", WhatsAppMessageScheduleRun)
], WhatsAppMessageScheduleDelivery.prototype, "run", void 0);
__decorate([
    Index(),
    Column({ name: 'schedule_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "scheduleId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessageSchedule, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'schedule_id' }),
    __metadata("design:type", WhatsAppMessageSchedule)
], WhatsAppMessageScheduleDelivery.prototype, "schedule", void 0);
__decorate([
    Index(),
    Column({ name: 'recipient_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "recipientId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessageScheduleRecipient, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'recipient_id' }),
    __metadata("design:type", WhatsAppMessageScheduleRecipient)
], WhatsAppMessageScheduleDelivery.prototype, "recipient", void 0);
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppMessageScheduleDelivery.prototype, "conversation", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'pending' }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "status", void 0);
__decorate([
    Column({ name: 'sent_message_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "sentMessageId", void 0);
__decorate([
    Column({ name: 'attempt_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppMessageScheduleDelivery.prototype, "attemptCount", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "lastError", void 0);
__decorate([
    Column({ name: 'client_message_id', type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppMessageScheduleDelivery.prototype, "clientMessageId", void 0);
WhatsAppMessageScheduleDelivery = __decorate([
    Entity('whatsapp_message_schedule_deliveries')
], WhatsAppMessageScheduleDelivery);
export { WhatsAppMessageScheduleDelivery };
let WhatsAppAutoForwardRule = class WhatsAppAutoForwardRule extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAutoForwardRule.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppAutoForwardRule.prototype, "account", void 0);
__decorate([
    Column({ name: 'created_by_user_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAutoForwardRule.prototype, "createdByUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'created_by_user_id' }),
    __metadata("design:type", User)
], WhatsAppAutoForwardRule.prototype, "createdByUser", void 0);
__decorate([
    Index(),
    Column({ name: 'source_conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAutoForwardRule.prototype, "sourceConversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'source_conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppAutoForwardRule.prototype, "sourceConversation", void 0);
__decorate([
    Column({ name: 'target_conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAutoForwardRule.prototype, "targetConversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'target_conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppAutoForwardRule.prototype, "targetConversation", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'forward' }),
    __metadata("design:type", String)
], WhatsAppAutoForwardRule.prototype, "mode", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAutoForwardRule.prototype, "isActive", void 0);
__decorate([
    Column({ name: 'forwarded_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppAutoForwardRule.prototype, "forwardedCount", void 0);
__decorate([
    Column({ name: 'last_forwarded_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAutoForwardRule.prototype, "lastForwardedAt", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAutoForwardRule.prototype, "lastError", void 0);
WhatsAppAutoForwardRule = __decorate([
    Entity('whatsapp_auto_forward_rules'),
    Unique('uq_whatsapp_auto_forward_rule_pair', ['sourceConversationId', 'targetConversationId'])
], WhatsAppAutoForwardRule);
export { WhatsAppAutoForwardRule };
let WhatsAppBoard = class WhatsAppBoard extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoard.prototype, "accountId", void 0);
__decorate([
    ManyToOne(() => WhatsAppAccount, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'account_id' }),
    __metadata("design:type", WhatsAppAccount)
], WhatsAppBoard.prototype, "account", void 0);
__decorate([
    Column({ type: 'varchar', length: 120, default: 'Tasks' }),
    __metadata("design:type", String)
], WhatsAppBoard.prototype, "name", void 0);
__decorate([
    Column({ name: 'is_default', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppBoard.prototype, "isDefault", void 0);
__decorate([
    Column({ name: 'created_by_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoard.prototype, "createdByUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'created_by_user_id' }),
    __metadata("design:type", User)
], WhatsAppBoard.prototype, "createdByUser", void 0);
__decorate([
    OneToMany(() => WhatsAppBoardColumn, (column) => column.board),
    __metadata("design:type", Array)
], WhatsAppBoard.prototype, "columns", void 0);
WhatsAppBoard = __decorate([
    Entity('whatsapp_boards'),
    Index('idx_whatsapp_boards_account', ['accountId'])
], WhatsAppBoard);
export { WhatsAppBoard };
let WhatsAppBoardColumn = class WhatsAppBoardColumn extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'board_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoardColumn.prototype, "boardId", void 0);
__decorate([
    ManyToOne(() => WhatsAppBoard, (board) => board.columns, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'board_id' }),
    __metadata("design:type", WhatsAppBoard)
], WhatsAppBoardColumn.prototype, "board", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], WhatsAppBoardColumn.prototype, "name", void 0);
__decorate([
    Column({ name: 'order_index', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppBoardColumn.prototype, "orderIndex", void 0);
__decorate([
    Column({ type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardColumn.prototype, "color", void 0);
WhatsAppBoardColumn = __decorate([
    Entity('whatsapp_board_columns'),
    Index('idx_whatsapp_board_columns_board', ['boardId', 'orderIndex'])
], WhatsAppBoardColumn);
export { WhatsAppBoardColumn };
let WhatsAppBoardCard = class WhatsAppBoardCard extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'board_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "boardId", void 0);
__decorate([
    ManyToOne(() => WhatsAppBoard, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'board_id' }),
    __metadata("design:type", WhatsAppBoard)
], WhatsAppBoardCard.prototype, "board", void 0);
__decorate([
    Index(),
    Column({ name: 'column_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "columnId", void 0);
__decorate([
    ManyToOne(() => WhatsAppBoardColumn, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'column_id' }),
    __metadata("design:type", WhatsAppBoardColumn)
], WhatsAppBoardCard.prototype, "column", void 0);
__decorate([
    Column({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "title", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "description", void 0);
__decorate([
    Column({ name: 'order_index', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WhatsAppBoardCard.prototype, "orderIndex", void 0);
__decorate([
    Column({ name: 'assigned_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "assignedUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'assigned_user_id' }),
    __metadata("design:type", User)
], WhatsAppBoardCard.prototype, "assignedUser", void 0);
__decorate([
    Column({ name: 'conversation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppBoardCard.prototype, "conversation", void 0);
__decorate([
    Column({ name: 'due_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppBoardCard.prototype, "dueAt", void 0);
__decorate([
    Column({ name: 'is_starred', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppBoardCard.prototype, "isStarred", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'medium' }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "priority", void 0);
__decorate([
    Column({ name: 'is_completed', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppBoardCard.prototype, "isCompleted", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'" }),
    __metadata("design:type", Array)
], WhatsAppBoardCard.prototype, "labels", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'" }),
    __metadata("design:type", Array)
], WhatsAppBoardCard.prototype, "checklist", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'" }),
    __metadata("design:type", Array)
], WhatsAppBoardCard.prototype, "comments", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'" }),
    __metadata("design:type", Array)
], WhatsAppBoardCard.prototype, "attachments", void 0);
__decorate([
    Column({ name: 'cover_image_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "coverImageUrl", void 0);
__decorate([
    Column({ name: 'created_by_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCard.prototype, "createdByUserId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'created_by_user_id' }),
    __metadata("design:type", User)
], WhatsAppBoardCard.prototype, "createdByUser", void 0);
__decorate([
    OneToMany(() => WhatsAppBoardCardLink, (link) => link.card),
    __metadata("design:type", Array)
], WhatsAppBoardCard.prototype, "links", void 0);
WhatsAppBoardCard = __decorate([
    Entity('whatsapp_board_cards'),
    Index('idx_whatsapp_board_cards_column', ['columnId', 'orderIndex']),
    Index('idx_whatsapp_board_cards_board', ['boardId'])
], WhatsAppBoardCard);
export { WhatsAppBoardCard };
let WhatsAppBoardCardLink = class WhatsAppBoardCardLink extends CoreEntity {
};
__decorate([
    Index(),
    Column({ name: 'card_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoardCardLink.prototype, "cardId", void 0);
__decorate([
    ManyToOne(() => WhatsAppBoardCard, (card) => card.links, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'card_id' }),
    __metadata("design:type", WhatsAppBoardCard)
], WhatsAppBoardCardLink.prototype, "card", void 0);
__decorate([
    Index(),
    Column({ name: 'message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoardCardLink.prototype, "messageId", void 0);
__decorate([
    ManyToOne(() => WhatsAppMessage, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'message_id' }),
    __metadata("design:type", WhatsAppMessage)
], WhatsAppBoardCardLink.prototype, "message", void 0);
__decorate([
    Index(),
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppBoardCardLink.prototype, "conversationId", void 0);
__decorate([
    ManyToOne(() => WhatsAppConversation, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'conversation_id' }),
    __metadata("design:type", WhatsAppConversation)
], WhatsAppBoardCardLink.prototype, "conversation", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCardLink.prototype, "snippet", void 0);
__decorate([
    Column({ name: 'message_type', type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", String)
], WhatsAppBoardCardLink.prototype, "messageType", void 0);
WhatsAppBoardCardLink = __decorate([
    Entity('whatsapp_board_card_links'),
    Index('idx_whatsapp_board_card_links_card', ['cardId'])
], WhatsAppBoardCardLink);
export { WhatsAppBoardCardLink };
