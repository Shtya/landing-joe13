/*
 * How a call can end. Every agent shares these; each type adds its own
 * successes (see types/). `retry` outcomes go back in the queue until the
 * attempt limit. `guide` tells the language model when to pick the outcome.
 */
export const SPOKEN = {
  callback: { ar: 'طلب اتصال لاحق', en: 'Call back later', tone: 'info', retry: true, guide: 'asked to be called at another time.' },
  needs_help: { ar: 'يحتاج موظف', en: 'Needs a person', tone: 'warn', guide: 'has a complaint, a problem, or a question a person must answer.' },
  not_interested: { ar: 'غير مهتم', en: 'Not interested', tone: 'bad', guide: 'declined.' },
  do_not_call: { ar: 'طلب عدم الاتصال', en: 'Do not call', tone: 'bad', guide: 'asked not to be called again (choose this over not_interested whenever it was asked).' },
  wrong_number: { ar: 'رقم خاطئ', en: 'Wrong number', tone: 'bad', guide: 'not the customer.' },
  unclear: { ar: 'غير واضح', en: 'Unclear', tone: 'mute', retry: true, guide: 'none of these, or the customer never spoke.' },
};

/** Calls that only play a recording: how much of it was heard. */
export const HEARD = {
  delivered: { ar: 'وصلت الرسالة', en: 'Message delivered', tone: 'good' },
  hung_up: { ar: 'أغلق قبل النهاية', en: 'Hung up early', tone: 'warn' },
};

export const LINE = {
  no_answer: { ar: 'لم يرد', en: 'No answer', tone: 'mute', retry: true },
  busy: { ar: 'مشغول', en: 'Busy', tone: 'mute', retry: true },
  voicemail: { ar: 'بريد صوتي', en: 'Voicemail', tone: 'mute', retry: true },
  failed: { ar: 'فشل الاتصال', en: 'Call failed', tone: 'mute', retry: true },
};

/** Outcomes chosen from the conversation: a person really talked. */
export const spokenOutcomes = (type) => ({ ...type.successes, ...SPOKEN });
/** Someone picked up, whichever kind of call it was. */
export const answeredOutcomes = (type) => ({ ...type.successes, ...HEARD, ...SPOKEN });
export const allOutcomes = (type) => ({ ...answeredOutcomes(type), ...LINE });
export const isSuccess = (type, outcome) => outcome === 'delivered' || Object.hasOwn(type.successes, outcome);
