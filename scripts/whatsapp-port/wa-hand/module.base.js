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
import { AiService } from './src/ai/ai.service.js';
import { StudioSecretsService } from './src/ai-content-studio/services/studio-secrets.service.js';
import { TranscriptionService } from './src/transcription/transcription.service.js';
import { User } from './entities/global.entity.js';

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
export const ENTITIES = [...WHATSAPP_ENTITIES, User];

/** Providers of modules WhatsAppModule imported; Nest started these first. All but Redis are JOE13 stand-ins. */
export const IMPORTED_PROVIDERS = [RedisService, NotificationService, WebPushService, AiService, StudioSecretsService, TranscriptionService];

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

export const CONTROLLERS = [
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
];

export const FACTORIES = new Map([
	[WHATSAPP_AI_IMAGE_PROVIDERS, c => [c.get(PollinationsWhatsAppImageProvider), c.get(GeminiWhatsAppImageProvider), c.get(HuggingFaceWhatsAppImageProvider)]],
]);
