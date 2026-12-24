/*
 * The ready-made lists of the Reports page: who to call, who never answered…
 * Safe for the browser. `where` is what the server adds to its query (columns
 * of the report's rows, see whatsapp.mjs and calls.js); it never comes from a request.
 */
/** In a report each person is counted once, so these say what did not happen too. */
export const FURTHEST = {
  read: { ar: 'قرأها ولم يرد', en: 'Read, no reply' },
  delivered: { ar: 'وصلت ولم يقرأها', en: 'Delivered, not read' },
  sent: { ar: 'أُرسلت ولم تصل بعد', en: 'Sent, not delivered yet' },
};

export const WHATSAPP_LISTS = [
  { key: 'to_call', ar: 'اتصل بهم', en: 'Call these', aboutAr: 'لم تصلهم الرسالة، ولم نتصل بهم بعد.', aboutEn: 'The message did not reach them, and nobody has called them yet.', where: 'missed AND calls = 0 AND phone IS NOT NULL AND NOT blocked' },
  { key: 'not_on_whatsapp', ar: 'ليس على واتساب', en: 'Not on WhatsApp', aboutAr: 'أرقام بلا حساب واتساب.', aboutEn: 'Numbers without a WhatsApp account.', where: "stage = 'not_on_whatsapp'" },
  { key: 'not_delivered', ar: 'لم تصلهم لسبب آخر', en: 'Not reached for another reason', aboutAr: 'الجوال مغلق أو بلا إنترنت، أو فشل الإرسال.', aboutEn: 'The phone is off or offline, or sending failed.', where: "missed AND stage <> 'not_on_whatsapp'" },
  { key: 'no_reply', ar: 'وصلتهم ولم يردوا', en: 'Got it, no reply', aboutAr: 'الرسالة على جوالهم ولم يردوا عليها.', aboutEn: 'The message is on their phone and they have not answered it.', where: 'reached AND replied_at IS NULL' },
  { key: 'replied', ar: 'ردوا على الرسالة', en: 'Replied', aboutAr: 'كتبوا لك بعد الرسالة.', aboutEn: 'They wrote back after the message.', where: 'replied_at IS NOT NULL' },
  { key: 'call_answered', ar: 'لم تصلهم وردوا على الاتصال', en: 'Not reached, answered the call', aboutAr: 'وصلنا إليهم بالمكالمة بدل الرسالة.', aboutEn: 'The call got through where the message did not.', where: 'missed AND call_answered' },
  { key: 'call_no_answer', ar: 'لا رسالة ولا رد على الاتصال', en: 'No message, no answer', aboutAr: 'جربنا الطريقتين. هذه أرقام يمكن إلغاؤها.', aboutEn: 'Both ways were tried. These numbers can be dropped.', where: 'missed AND calls > 0 AND NOT call_answered' },
];

export const CALL_LISTS = [
  { key: 'no_answer', ar: 'لم يردوا', en: 'No answer', aboutAr: 'لم يرد أو مشغول أو بريد صوتي أو فشل الاتصال.', aboutEn: 'No answer, busy, voicemail or the call failed.', where: 'missed' },
  { key: 'answered', ar: 'ردوا على المكالمة', en: 'Answered', aboutAr: 'فتحوا الخط، مهما كانت النتيجة.', aboutEn: 'They picked up, whatever the outcome.', where: 'reached' },
  { key: 'waiting', ar: 'لم نتصل بهم بعد', en: 'Not called yet', aboutAr: 'ما زالوا في الانتظار.', aboutEn: 'Still waiting for their turn.', where: "stage = 'waiting'" },
];
