// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-notification-preferences.ts for JOE13 (see WHATSAPP_PORT.md).
export const DEFAULT_WHATSAPP_NOTIFICATION_PREFERENCES = {
    notificationsEnabled: true,
};
export function getWhatsAppNotificationPreferences(access) {
    return {
        notificationsEnabled: typeof access?.notificationsEnabled === 'boolean'
            ? access.notificationsEnabled
            : DEFAULT_WHATSAPP_NOTIFICATION_PREFERENCES.notificationsEnabled,
    };
}
export function userAllowsWhatsAppNotifications(access) {
    return getWhatsAppNotificationPreferences(access).notificationsEnabled;
}
