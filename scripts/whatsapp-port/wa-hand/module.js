// What So7baFit's WhatsAppModule (backend/src/whatsapp/whatsapp.module.ts) declared, in the same order.
// Route matching follows the controller order, as Nest/Express did.
import { WhatsAppAccountsController } from './src/whatsapp/controllers/whatsapp-accounts.controller.js';
import { WhatsAppPresenceController } from './src/whatsapp/controllers/whatsapp-presence.controller.js';
import { WhatsAppStaffPresenceService } from './src/whatsapp/services/whatsapp-staff-presence.service.js';
import { WhatsAppAssignmentsController } from './src/whatsapp/controllers/whatsapp-assignments.controller.js';
import { WhatsAppConnectionController } from './src/whatsapp/controllers/whatsapp-connection.controller.js';
import { WhatsAppConversationsController } from './src/whatsapp/controllers/whatsapp-conversations.controller.js';
import { WhatsAppAttachmentStreamController } from './src/whatsapp/controllers/whatsapp-attachment-stream.controller.js';
import { WhatsAppReportsController } from './src/whatsapp/controllers/whatsapp-reports.controller.js';
import { WhatsAppStatusController, WhatsAppStatusMediaController } from './src/whatsapp/controllers/whatsapp-status.controller.js';
import { WhatsAppVoiceChangerController } from './src/whatsapp/controllers/whatsapp-voice-changer.controller.js';
import { WhatsAppMediaLibraryController } from './src/whatsapp/controllers/whatsapp-media-library.controller.js';
import { WhatsAppSocialDownloadController } from './src/whatsapp/controllers/whatsapp-social-download.controller.js';
import { WhatsAppStoryController } from './src/whatsapp/controllers/whatsapp-story.controller.js';
import { WhatsAppStickersController } from './src/whatsapp/controllers/whatsapp-stickers.controller.js';
import { WhatsAppMessageSchedulesController } from './src/whatsapp/controllers/whatsapp-message-schedules.controller.js';
import { WhatsAppBoardsController } from './src/whatsapp/controllers/whatsapp-boards.controller.js';
import { WhatsAppAutoForwardController } from './src/whatsapp/controllers/whatsapp-auto-forward.controller.js';
import { WhatsAppContactsController } from './src/whatsapp/controllers/whatsapp-contacts.controller.js';
import { WhatsAppPageLockController } from './src/whatsapp/controllers/whatsapp-page-lock.controller.js';
import { WhatsAppPageLockService } from './src/whatsapp/services/whatsapp-page-lock.service.js';
import { WhatsAppTypingAttemptsController } from './src/whatsapp/controllers/whatsapp-typing-attempts.controller.js';
import { WhatsAppTypingAttemptsService } from './src/whatsapp/services/whatsapp-typing-attempts.service.js';
import { WhatsAppOnlinePresenceService } from './src/whatsapp/services/whatsapp-online-presence.service.js';
import { WhatsAppPresenceWatchService } from './src/whatsapp/services/whatsapp-presence-watch.service.js';
import { WhatsAppAiMediaController } from './src/whatsapp/ai-media/whatsapp-ai-media.controller.js';
import { WhatsAppAiMediaService } from './src/whatsapp/ai-media/whatsapp-ai-media.service.js';
import { WHATSAPP_AI_IMAGE_PROVIDERS } from './src/whatsapp/ai-media/whatsapp-ai-image.provider.js';
import { PollinationsWhatsAppImageProvider } from './src/whatsapp/ai-media/pollinations-whatsapp-image.provider.js';
import { GeminiWhatsAppImageProvider } from './src/whatsapp/ai-media/gemini-whatsapp-image.provider.js';
import { HuggingFaceWhatsAppImageProvider } from './src/whatsapp/ai-media/huggingface-whatsapp-image.provider.js';
import { WhatsAppAccount, WhatsAppAccountAccess, WhatsAppAuditLog, WhatsAppConnectionLog, WhatsAppContact, WhatsAppConversation, WhatsAppConversationAssignment, WhatsAppConversationNote, WhatsAppConversationPreference, WhatsAppGroup, WhatsAppGroupParticipant, WhatsAppMessage, WhatsAppMessageAttachment, WhatsAppMessageReaction, WhatsAppMessageReceipt, WhatsAppProviderSession, WhatsAppStatus, WhatsAppStatusHistory, WhatsAppVoiceChangerCredential, WhatsAppVoiceChangerSettings, WhatsAppSavedSticker, WhatsAppChatMessageGroup, WhatsAppChatMessageGroupItem, WhatsAppMediaLibraryFolder, WhatsAppMediaLibraryItem, WhatsAppSocialDownload, WhatsAppStoryDraft, WhatsAppMessageSchedule, WhatsAppMessageScheduleRecipient, WhatsAppMessageScheduleRun, WhatsAppMessageScheduleDelivery, WhatsAppBoard, WhatsAppBoardColumn, WhatsAppBoardCard, WhatsAppBoardCardLink, WhatsAppAutoForwardRule } from './src/whatsapp/entities/whatsapp.entity.js';
import { WhatsAppAccessService } from './src/whatsapp/services/whatsapp-access.service.js';
import { WhatsAppAccountsService } from './src/whatsapp/services/whatsapp-accounts.service.js';
import { WhatsAppAuditService } from './src/whatsapp/services/whatsapp-audit.service.js';
import { WhatsAppSessionService } from './src/whatsapp/services/whatsapp-session.service.js';
import { WhatsAppProviderManagerService } from './src/whatsapp/services/whatsapp-provider-manager.service.js';
import { WhatsAppGateway } from './src/whatsapp/gateways/whatsapp.gateway.js';
import { WhatsAppAssignmentService } from './src/whatsapp/services/whatsapp-assignment.service.js';
import { WhatsAppSyncService } from './src/whatsapp/services/whatsapp-sync.service.js';
import { WhatsAppInboxCacheService } from './src/whatsapp/services/whatsapp-inbox-cache.service.js';
import { WhatsAppContactPresenceService } from './src/whatsapp/services/whatsapp-contact-presence.service.js';
import { WhatsAppPersistDeadLetterService } from './src/whatsapp/services/whatsapp-persist-dead-letter.service.js';
import { WhatsAppStatusService } from './src/whatsapp/services/whatsapp-status.service.js';
import { WhatsAppReportsService } from './src/whatsapp/services/whatsapp-reports.service.js';
import { WhatsAppSchemaService } from './src/whatsapp/services/whatsapp-schema.service.js';
import { WhatsAppVoiceChangerService } from './src/whatsapp/services/whatsapp-voice-changer.service.js';
import { WhatsAppVoiceEditorService } from './src/whatsapp/services/whatsapp-voice-editor.service.js';
import { WhatsAppMediaLibraryService } from './src/whatsapp/services/whatsapp-media-library.service.js';
import { WhatsAppSocialDownloadService } from './src/whatsapp/services/whatsapp-social-download.service.js';
import { WhatsAppStoryService } from './src/whatsapp/services/whatsapp-story.service.js';
import { WhatsAppStickersService } from './src/whatsapp/services/whatsapp-stickers.service.js';
import { WhatsAppMessageGroupsService } from './src/whatsapp/services/whatsapp-message-groups.service.js';
import { WhatsAppBoardsService } from './src/whatsapp/services/whatsapp-boards.service.js';
import { WhatsAppMessageSchedulesService } from './src/whatsapp/services/whatsapp-message-schedules.service.js';
import { WhatsAppMessageSchedulesScheduler } from './src/whatsapp/whatsapp-message-schedules.scheduler.js';
import { WhatsAppAutoForwardService } from './src/whatsapp/services/whatsapp-auto-forward.service.js';
import { WhatsAppContactsService } from './src/whatsapp/services/whatsapp-contacts.service.js';
import { MailService } from './common/nodemailer.js';
import { RedisService } from './src/redis/redis.service.js';
import { NotificationService } from './src/notification/notification.service.js';
import { WebPushService } from './src/notification/web-push.service.js';
import { StudioSecretsService } from './src/ai-content-studio/services/studio-secrets.service.js';
import { User } from './entities/global.entity.js';

// Other So7baFit modules the chats screen calls (AI, transcription, phone check, demo, habits, tickets, translate).
import { GeminiAiProvider } from './src/ai/providers/gemini.provider.js';
import { AiCryptoService } from './src/ai/services/ai-crypto.service.js';
import { AiCredentialsService } from './src/ai/services/ai-credentials.service.js';
import { AiModelRegistryService } from './src/ai/services/ai-model-registry.service.js';
import { AiProviderRegistryService } from './src/ai/services/ai-provider-registry.service.js';
import { AiRouterService } from './src/ai/services/ai-router.service.js';
import { AiLimitsService } from './src/ai/services/ai-limits.service.js';
import { AiService } from './src/ai/ai.service.js';
import { AiFreeKnowledgeService } from './src/ai-free/ai-free-knowledge.service.js';
import { Llm7FreeProvider } from './src/ai-free/providers/llm7-free.provider.js';
import { PollinationsFreeProvider } from './src/ai-free/providers/pollinations-free.provider.js';
import { BrowserChatgptProvider } from './src/ai-free/providers/browser-chatgpt.provider.js';
import { AiFreeService } from './src/ai-free/ai-free.service.js';
import { TranscriptionService } from './src/transcription/transcription.service.js';
import { WhatsAppDemoService } from './src/whatsapp-demo/whatsapp-demo.service.js';
import { AiFreeChainAiReplyProvider, DragifyFreeCompatAiReplyProvider, Llm7AiReplyProvider, PollinationsAiReplyProvider, BrowserChatgptAiReplyProvider } from './src/ai-reply-suggestions/providers/ai-free-reply.adapters.js';
import { AiReplyProviderRegistry } from './src/ai-reply-suggestions/providers/ai-reply-provider.registry.js';
import { AiReplyContextService } from './src/ai-reply-suggestions/services/ai-reply-context.service.js';
import { AiReplySuggestionsService } from './src/ai-reply-suggestions/services/ai-reply-suggestions.service.js';
import { AiAgentSchemaService } from './src/ai-reply-suggestions/agent/ai-agent-schema.service.js';
import { AiAgentRuntimeService } from './src/ai-reply-suggestions/agent/ai-agent-runtime.service.js';
import { AiAgentService } from './src/ai-reply-suggestions/agent/ai-agent.service.js';
import { PhoneIntelligenceService } from './src/phone-intelligence/phone-intelligence.service.js';
import { PhoneLookupProvidersService } from './src/phone-intelligence/phone-lookup-providers.service.js';
import { PhonePublicSearchService } from './src/phone-intelligence/phone-public-search.service.js';
import { PhoneCredentialsService } from './src/phone-intelligence/phone-credentials.service.js';
import { PhoneEnrichmentService } from './src/phone-intelligence/phone-enrichment.service.js';
import { PhonePageFetchService } from './src/phone-intelligence/phone-page-fetch.service.js';
import { PhoneSearchSitesService } from './src/phone-intelligence/phone-search-sites.service.js';
import { MetaWhatsAppTranslateService } from './src/meta-whatsapp/services/meta-whatsapp-translate.service.js';
import { HabitsService, HabitsScheduler, HabitsController } from './src/habits/habits.module.js';
import { DailyTicketsService } from './src/daily-tickets/daily-tickets.service.js';
import { DailyTicketsController } from './src/daily-tickets/daily-tickets.controller.js';
import { WhatsAppDemoController } from './src/whatsapp-demo/whatsapp-demo.controller.js';
import { WhatsAppDemoMediaController } from './src/whatsapp-demo/whatsapp-demo-media.controller.js';
import { TranscriptionController } from './src/transcription/transcription.controller.js';
import { AiReplySuggestionsController } from './src/ai-reply-suggestions/ai-reply-suggestions.controller.js';
import { AiAgentController } from './src/ai-reply-suggestions/agent/ai-agent.controller.js';
import { AiFreeController } from './src/ai-free/ai-free.controller.js';
import { PhoneIntelligenceController } from './src/phone-intelligence/phone-intelligence.controller.js';
import { MetaWhatsAppController } from './src/meta-whatsapp/controllers/meta-whatsapp.controller.js';
import { AiController } from './src/ai/ai.controller.js';
import { DailyTicket } from './entities/daily-ticket.entity.js';
import { WhatsAppDemoSettings, WhatsAppDemoProfile, WhatsAppDemoContact, WhatsAppDemoConversation, WhatsAppDemoMessage, WhatsAppDemoAttachment, WhatsAppDemoReaction, WhatsAppDemoEvent } from './src/whatsapp-demo/entities/whatsapp-demo.entity.js';
import { Transcription, TranscriptionProviderCredential } from './entities/transcription.entity.js';
import { WhatsAppAiSettings } from './src/ai-reply-suggestions/entities/whatsapp-ai-settings.entity.js';
import { PhoneLookup, PhoneReport, PublicMatch, PhoneIntelligenceCredential, PhoneEnrichmentJob, PhoneSearchSite } from './src/phone-intelligence/entities/phone-intelligence.entity.js';
import { HabitTracker } from './entities/habit-tracker.entity.js';
import { AI_ENTITIES } from './src/ai/entities/ai.entity.js';
import { AI_AGENT_ENTITIES } from './src/ai-reply-suggestions/agent/ai-agent.entities.js';
import { AI_PROVIDERS_TOKEN } from './src/ai/ai.constants.js';
import { AI_FREE_PROVIDER_LIST } from './src/ai-free/providers/ai-free-provider.js';
import { AI_REPLY_PROVIDER_LIST } from './src/ai-reply-suggestions/providers/ai-reply-provider.js';

export const WHATSAPP_ENTITIES = [
	WhatsAppAccount,
	WhatsAppAccountAccess,
	WhatsAppProviderSession,
	WhatsAppContact,
	WhatsAppGroup,
	WhatsAppGroupParticipant,
	WhatsAppConversation,
	WhatsAppConversationAssignment,
	WhatsAppConversationNote,
	WhatsAppConversationPreference,
	WhatsAppMessage,
	WhatsAppMessageAttachment,
	WhatsAppMessageReaction,
	WhatsAppMessageReceipt,
	WhatsAppStatus,
	WhatsAppStatusHistory,
	WhatsAppConnectionLog,
	WhatsAppAuditLog,
	WhatsAppVoiceChangerSettings,
	WhatsAppVoiceChangerCredential,
	WhatsAppSavedSticker,
	WhatsAppChatMessageGroup,
	WhatsAppChatMessageGroupItem,
	WhatsAppMediaLibraryFolder,
	WhatsAppMediaLibraryItem,
	WhatsAppSocialDownload,
	WhatsAppStoryDraft,
	WhatsAppMessageSchedule,
	WhatsAppMessageScheduleRecipient,
	WhatsAppMessageScheduleRun,
	WhatsAppMessageScheduleDelivery,
	WhatsAppBoard,
	WhatsAppBoardColumn,
	WhatsAppBoardCard,
	WhatsAppBoardCardLink,
	WhatsAppAutoForwardRule,
];
/** Entities of the other modules moved with the chats screen. */
export const EXTRA_ENTITIES = [
	...AI_ENTITIES,
	DailyTicket,
	WhatsAppDemoSettings,
	WhatsAppDemoProfile,
	WhatsAppDemoContact,
	WhatsAppDemoConversation,
	WhatsAppDemoMessage,
	WhatsAppDemoAttachment,
	WhatsAppDemoReaction,
	WhatsAppDemoEvent,
	Transcription,
	TranscriptionProviderCredential,
	...AI_AGENT_ENTITIES,
	WhatsAppAiSettings,
	PhoneLookup,
	PhoneReport,
	PublicMatch,
	PhoneIntelligenceCredential,
	PhoneEnrichmentJob,
	PhoneSearchSite,
	HabitTracker,
];
export const ENTITIES = [...WHATSAPP_ENTITIES, ...EXTRA_ENTITIES, User];

/**
 * Providers of modules WhatsAppModule imported; Nest started these first.
 * NotificationService, WebPushService and StudioSecretsService are JOE13 stand-ins.
 */
export const IMPORTED_PROVIDERS = [
	RedisService,
	NotificationService,
	WebPushService,
	// AiModule
	GeminiAiProvider,
	AiCryptoService,
	AiCredentialsService,
	AiModelRegistryService,
	AiProviderRegistryService,
	AiRouterService,
	AiLimitsService,
	AiService,
	StudioSecretsService,
	// AiFreeModule (TranscriptionModule imported it)
	AiFreeKnowledgeService,
	Llm7FreeProvider,
	PollinationsFreeProvider,
	BrowserChatgptProvider,
	AiFreeService,
	// TranscriptionModule
	TranscriptionService,
];

export const PROVIDERS = [
	WhatsAppAccessService,
	WhatsAppAccountsService,
	WhatsAppAuditService,
	WhatsAppSessionService,
	WhatsAppInboxCacheService,
	WhatsAppGateway,
	WhatsAppProviderManagerService,
	WhatsAppSyncService,
	WhatsAppContactPresenceService,
	WhatsAppPersistDeadLetterService,
	WhatsAppAssignmentService,
	WhatsAppStatusService,
	WhatsAppReportsService,
	WhatsAppStaffPresenceService,
	WhatsAppSchemaService,
	WhatsAppVoiceChangerService,
	WhatsAppVoiceEditorService,
	WhatsAppMediaLibraryService,
	WhatsAppSocialDownloadService,
	WhatsAppStoryService,
	WhatsAppStickersService,
	WhatsAppMessageGroupsService,
	WhatsAppMessageSchedulesService,
	WhatsAppBoardsService,
	WhatsAppMessageSchedulesScheduler,
	WhatsAppAutoForwardService,
	WhatsAppContactsService,
	WhatsAppPageLockService,
	WhatsAppTypingAttemptsService,
	WhatsAppOnlinePresenceService,
	WhatsAppPresenceWatchService,
	MailService,
	PollinationsWhatsAppImageProvider,
	GeminiWhatsAppImageProvider,
	HuggingFaceWhatsAppImageProvider,
	WhatsAppAiMediaService,
	GeminiWhatsAppImageProvider,
	HuggingFaceWhatsAppImageProvider,
];

/** DailyTicketsModule came before WhatsAppModule in So7baFit's app.module. */
export const BEFORE_PROVIDERS = [DailyTicketsService];

/** Providers of the modules after WhatsAppModule, in So7baFit's app.module order. */
export const AFTER_PROVIDERS = [
	// WhatsAppDemoModule
	WhatsAppDemoService,
	// AiReplySuggestionsModule
	AiFreeChainAiReplyProvider,
	DragifyFreeCompatAiReplyProvider,
	Llm7AiReplyProvider,
	PollinationsAiReplyProvider,
	BrowserChatgptAiReplyProvider,
	AiReplyProviderRegistry,
	AiReplyContextService,
	AiReplySuggestionsService,
	AiAgentSchemaService,
	AiAgentRuntimeService,
	AiAgentService,
	// PhoneIntelligenceModule
	PhoneIntelligenceService,
	PhoneLookupProvidersService,
	PhonePublicSearchService,
	PhoneCredentialsService,
	PhoneEnrichmentService,
	PhonePageFetchService,
	PhoneSearchSitesService,
	// MetaWhatsAppModule (translate only)
	MetaWhatsAppTranslateService,
	// HabitsModule
	HabitsService,
	HabitsScheduler,
];

export const CONTROLLERS = [
	// DailyTicketsModule
	DailyTicketsController,
	// WhatsAppModule
	WhatsAppAccountsController,
	WhatsAppPresenceController,
	WhatsAppAssignmentsController,
	WhatsAppConnectionController,
	WhatsAppConversationsController,
	WhatsAppAttachmentStreamController,
	WhatsAppReportsController,
	WhatsAppStatusController,
	WhatsAppStatusMediaController,
	WhatsAppVoiceChangerController,
	WhatsAppMediaLibraryController,
	WhatsAppSocialDownloadController,
	WhatsAppStoryController,
	WhatsAppStickersController,
	WhatsAppMessageSchedulesController,
	WhatsAppBoardsController,
	WhatsAppAutoForwardController,
	WhatsAppContactsController,
	WhatsAppPageLockController,
	WhatsAppTypingAttemptsController,
	WhatsAppAiMediaController,
	// Modules after WhatsAppModule
	WhatsAppDemoController,
	WhatsAppDemoMediaController,
	TranscriptionController,
	AiReplySuggestionsController,
	AiAgentController,
	AiFreeController,
	PhoneIntelligenceController,
	MetaWhatsAppController,
	HabitsController,
	AiController,
];

export const FACTORIES = new Map([
	[AI_PROVIDERS_TOKEN, c => [c.get(GeminiAiProvider)]],
	[AI_FREE_PROVIDER_LIST, c => [c.get(Llm7FreeProvider), c.get(PollinationsFreeProvider), c.get(BrowserChatgptProvider)]],
	[AI_REPLY_PROVIDER_LIST, c => [AiFreeChainAiReplyProvider, DragifyFreeCompatAiReplyProvider, Llm7AiReplyProvider, PollinationsAiReplyProvider, BrowserChatgptAiReplyProvider].map(p => c.get(p))],
	[WHATSAPP_AI_IMAGE_PROVIDERS, c => [c.get(PollinationsWhatsAppImageProvider), c.get(GeminiWhatsAppImageProvider), c.get(HuggingFaceWhatsAppImageProvider)]],
]);
