// JOE13 replacement for So7baFit's entities/global.entity.ts: only what the WhatsApp code uses.
// Users are JOE13 dashboard users (table dash_users). role, status, phone, admin_id and tenant_id
// are added to that table by lib/whatsapp/joe13/schema.js. synchronize: false keeps TypeORM from
// ever altering dash_users.
import { BaseEntity, Column, CreateDateColumn, DeleteDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/* CoreEntity, copied from So7baFit: the base of the habits, tickets and transcription tables. */
export abstract class CoreEntity extends BaseEntity {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@CreateDateColumn({ type: 'timestamptz' })
	created_at: Date;

	@UpdateDateColumn({ type: 'timestamptz' })
	updated_at: Date;

	@DeleteDateColumn({ type: 'timestamptz', nullable: true })
	deleted_at: Date | null;
}

export enum UserRole {
	CLIENT = 'client',
	COACH = 'coach',
	ADMIN = 'admin',
	SUPER_ADMIN = 'super_admin',
}

export enum UserStatus {
	PENDING = 'pending',
	ACTIVE = 'active',
	SUSPENDED = 'suspended',
}

export enum NotificationAudience {
	ADMIN = 'ADMIN',
	USER = 'USER',
	SYSTEM = 'SYSTEM',
}

export enum NotificationType {
	FORM_SUBMISSION = 'FORM_SUBMISSION',
	SUBSCRIPTION_EXPIRED_LOGIN = 'SUBSCRIPTION_EXPIRED_LOGIN',
	WHATSAPP_MESSAGE = 'WHATSAPP_MESSAGE',
	WHATSAPP_ASSIGNMENT = 'WHATSAPP_ASSIGNMENT',
	WHATSAPP_CONNECTION = 'WHATSAPP_CONNECTION',
}

@Entity({ name: 'dash_users', synchronize: false })
export class User {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'text' })
	name: string;

	@Column({ type: 'text' })
	email: string;

	@Column({ name: 'password_hash', type: 'text', select: false })
	password: string;

	@Column({ type: 'text', default: UserRole.ADMIN })
	role: UserRole;

	@Column({ type: 'text', default: UserStatus.ACTIVE })
	status: UserStatus;

	@Column({ type: 'text', nullable: true })
	phone?: string | null;

	@Column({ name: 'coach_id', type: 'uuid', nullable: true })
	coachId?: string | null;

	@Column({ name: 'avatar_url', type: 'text', nullable: true })
	avatarUrl?: string | null;

	@Column({ name: 'admin_id', type: 'uuid', nullable: true })
	adminId?: string | null;

	@Column({ name: 'tenant_id', type: 'uuid', nullable: true })
	tenantId?: string | null;

	@Column({ name: 'created_at', type: 'timestamptz' })
	created_at: Date;
}
