// Converted from So7baFit backend/entities/global.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
// JOE13 replacement for So7baFit's entities/global.entity.ts: only what the WhatsApp code uses.
// Users are JOE13 dashboard users (table dash_users). role, status, phone, admin_id and tenant_id
// are added to that table by lib/whatsapp/joe13/schema.js. synchronize: false keeps TypeORM from
// ever altering dash_users.
import { BaseEntity, Column, CreateDateColumn, DeleteDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
/* CoreEntity, copied from So7baFit: the base of the habits, tickets and transcription tables. */
export class CoreEntity extends BaseEntity {
}
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], CoreEntity.prototype, "id", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], CoreEntity.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], CoreEntity.prototype, "updated_at", void 0);
__decorate([
    DeleteDateColumn({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CoreEntity.prototype, "deleted_at", void 0);
export var UserRole;
(function (UserRole) {
    UserRole["CLIENT"] = "client";
    UserRole["COACH"] = "coach";
    UserRole["ADMIN"] = "admin";
    UserRole["SUPER_ADMIN"] = "super_admin";
})(UserRole || (UserRole = {}));
export var UserStatus;
(function (UserStatus) {
    UserStatus["PENDING"] = "pending";
    UserStatus["ACTIVE"] = "active";
    UserStatus["SUSPENDED"] = "suspended";
})(UserStatus || (UserStatus = {}));
export var NotificationAudience;
(function (NotificationAudience) {
    NotificationAudience["ADMIN"] = "ADMIN";
    NotificationAudience["USER"] = "USER";
    NotificationAudience["SYSTEM"] = "SYSTEM";
})(NotificationAudience || (NotificationAudience = {}));
export var NotificationType;
(function (NotificationType) {
    NotificationType["FORM_SUBMISSION"] = "FORM_SUBMISSION";
    NotificationType["SUBSCRIPTION_EXPIRED_LOGIN"] = "SUBSCRIPTION_EXPIRED_LOGIN";
    NotificationType["WHATSAPP_MESSAGE"] = "WHATSAPP_MESSAGE";
    NotificationType["WHATSAPP_ASSIGNMENT"] = "WHATSAPP_ASSIGNMENT";
    NotificationType["WHATSAPP_CONNECTION"] = "WHATSAPP_CONNECTION";
})(NotificationType || (NotificationType = {}));
let User = class User {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], User.prototype, "id", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], User.prototype, "name", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    Column({ name: 'password_hash', type: 'text', select: false }),
    __metadata("design:type", String)
], User.prototype, "password", void 0);
__decorate([
    Column({ type: 'text', default: UserRole.ADMIN }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    Column({ type: 'text', default: UserStatus.ACTIVE }),
    __metadata("design:type", String)
], User.prototype, "status", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "phone", void 0);
__decorate([
    Column({ name: 'coach_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "coachId", void 0);
__decorate([
    Column({ name: 'avatar_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "avatarUrl", void 0);
__decorate([
    Column({ name: 'admin_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "adminId", void 0);
__decorate([
    Column({ name: 'tenant_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "tenantId", void 0);
__decorate([
    Column({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], User.prototype, "created_at", void 0);
User = __decorate([
    Entity({ name: 'dash_users', synchronize: false })
], User);
export { User };
