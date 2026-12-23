// Adds the other So7baFit modules the chats screen calls to wa-hand/module.js (run on module.base.js).
const fs = require('fs'), path = require('path');
const OUT = 'wa-out';
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?walk(p):p.endsWith('.js')&&files.push(p);}})(OUT);
const where = n => { for (const f of files) { const t = fs.readFileSync(f,'utf8'); if (new RegExp(`^export (class|const) ${n}\\b|^export \\{[^}]*\\b${n}\\b[^}]*\\}`,'m').test(t)) return './' + path.relative(OUT, f).replace(/\\/g,'/'); } throw new Error('no '+n); };
const groups = {
	importedAi: ['GeminiAiProvider','AiCryptoService','AiCredentialsService','AiModelRegistryService','AiProviderRegistryService','AiRouterService','AiLimitsService','AiService'],
	importedAiFree: ['AiFreeKnowledgeService','Llm7FreeProvider','PollinationsFreeProvider','BrowserChatgptProvider','AiFreeService'],
	importedTranscription: ['TranscriptionService'],
	demo: ['WhatsAppDemoService'],
	aiReply: ['AiFreeChainAiReplyProvider','DragifyFreeCompatAiReplyProvider','Llm7AiReplyProvider','PollinationsAiReplyProvider','BrowserChatgptAiReplyProvider','AiReplyProviderRegistry','AiReplyContextService','AiReplySuggestionsService','AiAgentSchemaService','AiAgentRuntimeService','AiAgentService'],
	phone: ['PhoneIntelligenceService','PhoneLookupProvidersService','PhonePublicSearchService','PhoneCredentialsService','PhoneEnrichmentService','PhonePageFetchService','PhoneSearchSitesService'],
	meta: ['MetaWhatsAppTranslateService'],
	habits: ['HabitsService','HabitsScheduler'],
	tickets: ['DailyTicketsService'],
};
const controllersBefore = ['DailyTicketsController'];
const controllersAfter = ['WhatsAppDemoController','WhatsAppDemoMediaController','TranscriptionController','AiReplySuggestionsController','AiAgentController','AiFreeController','PhoneIntelligenceController','MetaWhatsAppController','HabitsController','AiController'];
const entities = ['DailyTicket','WhatsAppDemoSettings','WhatsAppDemoProfile','WhatsAppDemoContact','WhatsAppDemoConversation','WhatsAppDemoMessage','WhatsAppDemoAttachment','WhatsAppDemoReaction','WhatsAppDemoEvent','Transcription','TranscriptionProviderCredential','WhatsAppAiSettings','PhoneLookup','PhoneReport','PublicMatch','PhoneIntelligenceCredential','PhoneEnrichmentJob','PhoneSearchSite','HabitTracker'];
const lists = ['AI_ENTITIES','AI_AGENT_ENTITIES','AI_PROVIDERS_TOKEN','AI_FREE_PROVIDER_LIST','AI_REPLY_PROVIDER_LIST'];
const names = [...Object.values(groups).flat(), ...controllersBefore, ...controllersAfter, ...entities, ...lists];
const byFile = new Map();
for (const n of names) { const f = where(n); byFile.set(f, [...(byFile.get(f)||[]), n]); }
let t = fs.readFileSync('wa-hand/module.base.js','utf8');
const rep = (a,b) => { if (!t.includes(a)) throw new Error('anchor '+a.slice(0,50)); t = t.replace(a,b); };
rep("import { AiService } from './src/ai/ai.service.js';\n", '');
rep("import { TranscriptionService } from './src/transcription/transcription.service.js';\n", '');
const imports = [...byFile].map(([f, ns]) => `import { ${ns.join(', ')} } from '${f}';`).join('\n');
rep("import { User } from './entities/global.entity.js';\n", "import { User } from './entities/global.entity.js';\n\n// Other So7baFit modules the chats screen calls (AI, transcription, phone check, demo, habits, tickets, translate).\n" + imports + "\n");
rep("export const ENTITIES = [...WHATSAPP_ENTITIES, User];",
`/** Entities of the other modules moved with the chats screen. */
export const EXTRA_ENTITIES = [
	...AI_ENTITIES,
	${entities.slice(0, 11).join(',\n\t')},
	...AI_AGENT_ENTITIES,
	${entities.slice(11).join(',\n\t')},
];
export const ENTITIES = [...WHATSAPP_ENTITIES, ...EXTRA_ENTITIES, User];`);
rep("/** Providers of modules WhatsAppModule imported; Nest started these first. All but Redis are JOE13 stand-ins. */\nexport const IMPORTED_PROVIDERS = [RedisService, NotificationService, WebPushService, AiService, StudioSecretsService, TranscriptionService];",
`/**
 * Providers of modules WhatsAppModule imported; Nest started these first.
 * NotificationService, WebPushService and StudioSecretsService are JOE13 stand-ins.
 */
export const IMPORTED_PROVIDERS = [
	RedisService,
	NotificationService,
	WebPushService,
	// AiModule
	${groups.importedAi.join(',\n\t')},
	StudioSecretsService,
	// AiFreeModule (TranscriptionModule imported it)
	${groups.importedAiFree.join(',\n\t')},
	// TranscriptionModule
	${groups.importedTranscription.join(',\n\t')},
];`);
rep("export const CONTROLLERS = [\n", `/** DailyTicketsModule came before WhatsAppModule in So7baFit's app.module. */
export const BEFORE_PROVIDERS = [${groups.tickets.join(', ')}];

/** Providers of the modules after WhatsAppModule, in So7baFit's app.module order. */
export const AFTER_PROVIDERS = [
	// WhatsAppDemoModule
	${groups.demo.join(',\n\t')},
	// AiReplySuggestionsModule
	${groups.aiReply.join(',\n\t')},
	// PhoneIntelligenceModule
	${groups.phone.join(',\n\t')},
	// MetaWhatsAppModule (translate only)
	${groups.meta.join(',\n\t')},
	// HabitsModule
	${groups.habits.join(',\n\t')},
];

export const CONTROLLERS = [
	// DailyTicketsModule
	${controllersBefore.join(',\n\t')},
	// WhatsAppModule
`);
rep("\tWhatsAppAiMediaController,\n];", `\tWhatsAppAiMediaController,
	// Modules after WhatsAppModule
	${controllersAfter.join(',\n\t')},
];`);
rep("export const FACTORIES = new Map([\n", `export const FACTORIES = new Map([
	[AI_PROVIDERS_TOKEN, c => [c.get(GeminiAiProvider)]],
	[AI_FREE_PROVIDER_LIST, c => [c.get(Llm7FreeProvider), c.get(PollinationsFreeProvider), c.get(BrowserChatgptProvider)]],
	[AI_REPLY_PROVIDER_LIST, c => [AiFreeChainAiReplyProvider, DragifyFreeCompatAiReplyProvider, Llm7AiReplyProvider, PollinationsAiReplyProvider, BrowserChatgptAiReplyProvider].map(p => c.get(p))],
`);
fs.writeFileSync('wa-hand/module.js', t);
console.log('module.js updated');
