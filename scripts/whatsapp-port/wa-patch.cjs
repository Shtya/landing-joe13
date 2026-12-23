#!/usr/bin/env node
// JOE13 changes to converted files. Each anchor must be found the stated number of times,
// so a changed So7baFit source makes this fail loudly instead of silently skipping.
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
const UA = ['Mozilla/5.0 (compatible; So7baFitPhoneCheck/1.0; +https://so7bafit.local)', 'Mozilla/5.0 (compatible; PhoneCheck/1.0)'];
const PATCHES = [
	{
		file: 'src/ai-free/ai-free-knowledge.service.js', why: "ES modules have no __dirname; JOE13's background file is in joe13/",
		find: 'join(__dirname, "PROJECT_KNOWLEDGE.md")', replace: 'join(import.meta.dirname, "..", "..", "joe13", "PROJECT_KNOWLEDGE.md")', count: 1,
	},
	{ file: 'src/ai-free/ai-free-knowledge.service.js', why: 'AI name', find: 'You are FitCoach inside So7baFit.', replace: 'You are the assistant inside the JOE13 dashboard.', count: 1 },
	{ file: 'src/ai-free/ai-free-knowledge.service.js', why: 'AI name', find: 'You can explain how to create plans, accounts, WhatsApp flows, etc.', replace: 'You can explain the services, the projects and the WhatsApp page.', count: 1 },
	{ file: 'src/ai-free/ai-free-knowledge.service.js', why: 'AI name', find: 'about this codebase and product.', replace: 'about the company and its dashboard.', count: 1 },
	{ file: 'src/phone-intelligence/phone-intelligence.service.js', why: 'AI name', find: 'داخل So7baFit (FitCoach)', replace: 'داخل JOE13', count: 1 },
	{ file: 'src/phone-intelligence/phone-intelligence.service.js', why: 'AI name', find: 'You are So7baFit FitCoach helping', replace: 'You are the JOE13 assistant helping', count: 1 },
	{ file: 'src/phone-intelligence/phone-page-fetch.service.js', why: 'request name', find: UA[0], replace: UA[1], count: 'all' },
	{ file: 'src/phone-intelligence/phone-public-search.service.js', why: 'request name', find: UA[0], replace: UA[1], count: 'all' },
	{ file: 'src/transcription/transcription.service.js', why: 'AI name', find: 'transcripts for So7baFit.', replace: 'transcripts for JOE13.', count: 1 },
	{ file: 'src/transcription/transcription.service.js', why: 'AI name', find: 'detailed notes for So7baFit.', replace: 'detailed notes for JOE13.', count: 1 },
	{ file: 'src/transcription/transcription.service.js', why: 'AI name', find: 'assistant for So7baFit WhatsApp', replace: 'assistant for JOE13 WhatsApp', count: 1 },
	{ file: 'src/whatsapp/services/whatsapp-voice-changer.service.js', why: 'voice description', find: "'So7baFit WhatsApp reference clone.", replace: "'JOE13 WhatsApp reference clone.", count: 'all' },
	{
		file: 'src/whatsapp/providers/baileys.provider.js',
		why: 'WhatsApp closes new links named "<Mac OS|Windows>, Desktop" (428) before sending a QR; Chrome works (tested 2026-12-23)',
		find: 'if (options.paired || !options.fullHistory)',
		replace: "if (options.paired || !options.fullHistory || process.env.WHATSAPP_LINK_AS_DESKTOP !== '1')", count: 1,
	},
	{
		file: 'src/whatsapp/services/whatsapp-schema.service.js',
		why: "JOE13's users table is dash_users",
		find: 'REFERENCES users(id)', replace: 'REFERENCES dash_users(id)', count: 'all',
	},
	{
		file: 'src/whatsapp/utils/whatsapp-page-lock.js',
		why: "JOE13's users table is dash_users",
		find: 'REFERENCES users(id)', replace: 'REFERENCES dash_users(id)', count: 1,
	},
	{
		file: 'src/whatsapp/services/whatsapp-reports.service.js',
		why: "JOE13's users table is dash_users",
		find: 'LEFT JOIN users assigned_user', replace: 'LEFT JOIN dash_users assigned_user', count: 1,
	},
	{
		file: 'src/whatsapp/services/whatsapp-page-lock.service.js',
		why: "JOE13's users table is dash_users and keeps the password hash in password_hash",
		find: "'SELECT email, name, password FROM users WHERE id = $1'",
		replace: "'SELECT email, name, password_hash AS password FROM dash_users WHERE id = $1'", count: 1,
	},
	{
		file: 'src/whatsapp/services/whatsapp-page-lock.service.js',
		why: 'JOE13 dashboard passwords are scrypt, not bcrypt',
		find: "bcrypt.compare(dto.accountPassword || '', user.password)",
		replace: "checkDashboardPassword(dto.accountPassword || '', user.password)", count: 1,
	},
	{
		file: 'src/whatsapp/services/whatsapp-page-lock.service.js',
		why: 'import for the line above',
		find: "import * as bcrypt from 'bcryptjs';",
		replace: "import * as bcrypt from 'bcryptjs';\nimport { checkDashboardPassword } from '../../../joe13/password.js';", count: 1,
	},
	// JOE13 teams: employees under an admin (joe13/team.js)
	{"file":"src/whatsapp/services/whatsapp-access.service.js","why":"a new message's text goes only to people who can open that chat: employees see only their own chats","find":".filter((row) => row.canManage || row.canAssign || row.canUse)","replace":".filter((row) => row.canManage || row.canAssign)","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"an admin assigns to their own employees; in JOE13 everyone has the same tenant","find":"        if (user.tenantId) {\n            where.push({ tenantId: user.tenantId, role: In(roles) });\n        }\n","replace":"","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"the comment of the lines above","find":"        // Same org / tenant staff (admin tree often shares tenantId).\n","replace":"","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"a new number opens for its admin's employees","find":"                canTransfer: true,\n            }));\n            return created;","replace":"                canTransfer: true,\n            }));\n            await shareWithTeam((sql, params) => manager.query(sql, params), created.id, user.id);\n            return created;","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"import for the line above","find":"import { WhatsAppAccessService } from './whatsapp-access.service.js';","replace":"import { WhatsAppAccessService } from './whatsapp-access.service.js';\nimport { shareWithTeam } from '../../../joe13/team.js';","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"suspended people cannot be given chats","find":"                assignable: canView && canUse,","replace":"                suspended: person.status === 'suspended',\n                assignable: canView && canUse && person.status !== 'suspended',","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"suspended, for the line above (1)","find":"                role: person.role,\n                avatarUrl: null,","replace":"                role: person.role,\n                status: person.status,\n                avatarUrl: null,","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"suspended, for the line above (2)","find":"                    role: row.user.role,\n                    avatarUrl:","replace":"                    role: row.user.role,\n                    status: row.user.status,\n                    avatarUrl:","count":1},
	{"file":"src/whatsapp/services/whatsapp-accounts.service.js","why":"suspended, for the line above (3)","find":"                select: ['id', 'name', 'email', 'role'],","replace":"                select: ['id', 'name', 'email', 'role', 'status'],","count":1},
	{"file":"src/whatsapp/services/whatsapp-assignment.service.js","why":"suspended people cannot be given chats","find":"                throw new NotFoundException('Target user not found');\n","replace":"                throw new NotFoundException('Target user not found');\n            if (target.status === 'suspended')\n                throw new BadRequestException('This account is suspended');\n","count":1},
	{"file":"src/whatsapp/services/whatsapp-sync.service.js","why":"an employee keeps a chat they start; one with messages has to be assigned by the admin","find":"        if (!canSeeAll &&\n            conversation.assignedUserId &&\n            conversation.assignedUserId !== user.id) {\n            throw new ForbiddenException('WhatsApp conversation access denied');\n        }\n        return conversation;","replace":"        if (!canSeeAll && conversation.assignedUserId !== user.id) {\n            const claimed = !conversation.assignedUserId &&\n                (await claimNewChat((sql, params) => this.conversationRepo.manager.query(sql, params), conversation.id, user.id));\n            if (!claimed)\n                throw new ForbiddenException('This chat already exists and is not assigned to you. Ask your admin to assign it.');\n            conversation.assignedUserId = user.id;\n        }\n        return conversation;","count":1},
	{"file":"src/whatsapp/services/whatsapp-sync.service.js","why":"import for the line above","find":"import { WhatsAppAccessService } from './whatsapp-access.service.js';","replace":"import { WhatsAppAccessService } from './whatsapp-access.service.js';\nimport { claimNewChat } from '../../../joe13/team.js';","count":1},
];
let failed = false;
for (const p of PATCHES) {
	const file = path.join(OUT, p.file);
	let text = fs.readFileSync(file, 'utf8');
	if (p.replace.includes(p.find) ? text.includes(p.replace) : !text.includes(p.find) && text.includes(p.replace)) {
		console.log(`already ${p.file}: ${p.why}`);
		continue;
	}
	const found = text.split(p.find).length - 1;
	if (!found || (p.count !== 'all' && found !== p.count)) {
		console.error(`PATCH FAILED ${p.file}: "${p.find}" found ${found} time(s)`);
		failed = true;
		continue;
	}
	text = text.split(p.find).join(p.replace);
	fs.writeFileSync(file, text);
	console.log(`patched ${p.file} (${found}x): ${p.why}`);
}
process.exit(failed ? 1 : 0);
