// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-story-audience.ts for JOE13 (see WHATSAPP_PORT.md).
import { statusAudienceJids } from './whatsapp-contact.js';
export const STORY_AUDIENCE_MAX_IDS = 800;
const MODE_KEY = 'story.audienceMode';
const IDS_KEY = 'story.audienceWaIds';
const EXTRA_KEY = 'story.audienceExtraWaIds';
function storedJids(value) {
    return statusAudienceJids(Array.isArray(value) ? value : []).slice(0, STORY_AUDIENCE_MAX_IDS);
}
export function isStoryAudienceMode(value) {
    return value === 'contacts' || value === 'saved' || value === 'except' || value === 'only';
}
export function getWhatsAppStoryAudience(account) {
    const values = account?.providerCapabilities || {};
    const mode = values[MODE_KEY];
    return {
        mode: isStoryAudienceMode(mode) ? mode : 'contacts',
        waIds: storedJids(values[IDS_KEY]),
        extraWaIds: storedJids(values[EXTRA_KEY]),
    };
}
export function mergeWhatsAppStoryAudience(account, settings) {
    const current = account.providerCapabilities || {};
    return {
        ...current,
        [MODE_KEY]: settings.mode,
        [IDS_KEY]: storedJids(settings.waIds || []),
        // Left out of the request means "unchanged", so an older client cannot wipe the list.
        [EXTRA_KEY]: storedJids(settings.extraWaIds ?? current[EXTRA_KEY]),
    };
}
/**
 * The recipient list for one publish. `exact` tells the provider not to add the people
 * it happens to hold in memory, which would undo an "only these" choice.
 * For "saved", `candidates` must already be the saved numbers.
 */
export function resolveStoryAudience(candidates, settings) {
    if (settings.mode === 'only') {
        return { waIds: statusAudienceJids(settings.waIds), excludeWaIds: [], exact: true };
    }
    if (settings.mode === 'saved') {
        // Hand-added numbers still count: they were added so they can see the stories.
        return {
            waIds: statusAudienceJids([...(settings.extraWaIds || []), ...candidates]),
            excludeWaIds: [],
            exact: true,
        };
    }
    const excluded = settings.mode === 'except' ? statusAudienceJids(settings.waIds) : [];
    const blocked = new Set(excluded);
    return {
        // Hand-added numbers first: they would otherwise fall past the publish cap.
        waIds: statusAudienceJids([...(settings.extraWaIds || []), ...candidates]).filter(jid => !blocked.has(jid)),
        excludeWaIds: excluded,
        exact: false,
    };
}
