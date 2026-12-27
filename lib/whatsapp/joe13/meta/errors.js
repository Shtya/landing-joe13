// What Meta's error codes mean and what to do about them, in Arabic and English. Every Meta error
// is kept as "(#code) Meta's own words", so the code can be read back from any place it was saved.
// Shared by the server and the dashboard.

const EXPLAIN = {
	190: ['التوكن غير صحيح أو انتهت صلاحيته', 'أنشئ توكنًا دائمًا من مستخدم نظام (System User) وضعه في صفحة «واتساب الرسمي».', 'The access token is wrong or has expired', 'Create a permanent token from a system user and put it on the Official WhatsApp page.'],
	10: ['التوكن لا يملك الصلاحية المطلوبة', 'أعطه صلاحيتي whatsapp_business_messaging وwhatsapp_business_management.', 'The token does not have the needed permission', 'Give it whatsapp_business_messaging and whatsapp_business_management.'],
	100: ['بيانات غير صحيحة، أو التوكن لا يرى هذا الرقم', 'راجع معرّف الرقم ومعرّف حساب واتساب للأعمال، وتأكد أن مستخدم النظام مضاف إلى الحساب.', 'Something is wrong in the details, or the token cannot see this number', 'Check the phone number ID and the WhatsApp Business account ID, and that the system user is assigned to the account.'],
	368: ['أوقفت Meta الحساب مؤقتًا لمخالفة السياسات', 'افتح «جودة الحساب» في مدير أعمال Meta لترى السبب.', 'Meta has temporarily blocked the account for breaking its policies', 'Open Account quality in Meta Business Manager to see why.'],
	130429: ['رسائل كثيرة في وقت قصير', 'تكمل الرسائل وحدها بعد قليل.', 'Too many messages in a short time', 'Sending carries on by itself shortly.'],
	130472: ['لم تسلّمها Meta لأن العميل ضمن تجربة لديها', 'لا تُعد الإرسال. تصل الرسالة إن كتب لك العميل أولًا.', 'Meta did not deliver it: the customer is part of one of its experiments', 'Do not resend. It goes through if the customer writes to you first.'],
	131021: ['لا يمكن الإرسال إلى رقمك نفسه', 'جرّب رقمًا آخر.', 'You cannot send to your own number', 'Try another number.'],
	131026: ['لم تصل: الرقم غالبًا ليس على واتساب', 'أو أن نسخة واتساب عنده قديمة، أو لم يوافق على الشروط الجديدة.', 'Not delivered: the number is probably not on WhatsApp', 'Or it runs an old WhatsApp version, or has not accepted the new terms.'],
	131030: ['الرقم ليس في قائمة أرقام التجربة', 'التطبيق ما زال في وضع التطوير. أضف الرقم من صفحة API Setup في Meta، أو استخدم رقمًا حقيقيًا.', 'The number is not on the test list', 'The app is still in development mode. Add the number under API Setup in Meta, or use a real business number.'],
	131031: ['حساب واتساب للأعمال موقوف', 'افتح مدير أعمال Meta لمعرفة السبب وطلب المراجعة.', 'The WhatsApp Business account is locked', 'Open Meta Business Manager to see why and ask for a review.'],
	131042: ['مشكلة في الدفع لدى Meta', 'أضف وسيلة دفع أو راجعها في إعدادات فوترة واتساب داخل مدير الأعمال.', 'There is a payment problem on the Meta account', 'Add or check the payment method in the WhatsApp billing settings of Business Manager.'],
	131047: ['مرّت أكثر من 24 ساعة على آخر رسالة من العميل', 'لا يسمح واتساب الرسمي بعدها إلا بقالب معتمد. أرسل قالبًا، وعندما يرد تكتب بحرية.', 'More than 24 hours have passed since the customer last wrote', 'After that, official WhatsApp only allows an approved template. Send one, and once they reply you can write freely.'],
	131049: ['لم تسلّمها Meta حتى لا تصل للعميل رسائل تسويقية كثيرة', 'لا تُعد الإرسال اليوم. جرّب بعد 24 ساعة على الأقل.', 'Meta held it back so the customer does not get too many marketing messages', 'Do not resend today. Wait at least 24 hours.'],
	131050: ['أوقف العميل الرسائل التسويقية من نشاطك', 'لا ترسل له تسويقًا مرة أخرى.', 'The customer stopped marketing messages from your business', 'Do not send them marketing again.'],
	131051: ['نوع الرسالة غير مدعوم', 'أرسلها نصًا أو صورة أو ملفًا.', 'This kind of message is not supported', 'Send it as text, an image or a file.'],
	131053: ['لم تقبل Meta الملف', 'استخدم صورة JPG أو PNG حتى 5 ميجا، أو فيديو MP4 حتى 16 ميجا، أو ملف PDF.', 'Meta did not accept the file', 'Use a JPG or PNG up to 5 MB, an MP4 up to 16 MB, or a PDF.'],
	131056: ['رسائل كثيرة لنفس الشخص في وقت قصير', 'انتظر قليلًا ثم أعد المحاولة.', 'Too many messages to the same person in a short time', 'Wait a little, then try again.'],
	132000: ['عدد المتغيرات لا يطابق القالب', 'اختر القالب من جديد واملأ كل المتغيرات.', 'The number of variables does not match the template', 'Pick the template again and fill in every variable.'],
	132001: ['القالب غير موجود بهذه اللغة، أو لم يُعتمد بعد', 'حدّث القوالب من صفحة «واتساب الرسمي».', 'The template does not exist in this language, or is not approved yet', 'Refresh the templates on the Official WhatsApp page.'],
	132005: ['النص بعد ملء المتغيرات أطول من المسموح', 'اختصر قيم المتغيرات.', 'The text is too long once the variables are filled in', 'Shorten the variable values.'],
	132012: ['قيمة متغير لا تناسب القالب', 'راجع قيم المتغيرات وملف الترويسة.', 'A variable value does not fit the template', 'Check the variable values and the header file.'],
	132015: ['أوقفت Meta القالب مؤقتًا لأن جودته منخفضة', 'عدّل القالب أو استخدم غيره.', 'Meta paused the template because its quality is low', 'Edit the template or use another.'],
	132016: ['أوقفت Meta القالب نهائيًا', 'أنشئ قالبًا جديدًا بمحتوى مختلف.', 'Meta disabled the template for good', 'Create a new template with different content.'],
	133010: ['الرقم غير مسجل على منصة واتساب للأعمال', 'سجّله من WhatsApp Manager داخل Meta ثم أعد الاختبار.', 'The number is not registered on the WhatsApp Business Platform', 'Register it in WhatsApp Manager at Meta, then test again.'],
};
EXPLAIN[200] = EXPLAIN[10];
EXPLAIN[131005] = EXPLAIN[10];
EXPLAIN[131045] = EXPLAIN[133010];
EXPLAIN[4] = EXPLAIN[130429];
EXPLAIN[80007] = EXPLAIN[130429];

/** The code in "(#131047) …", or null. */
export const metaCode = text => {
	const found = /\(#(\d+)\)/.exec(String(text ?? ''));
	return found ? Number(found[1]) : null;
};

/** { title, fix } for a code or a saved error text; null when it is not one we know. */
export function explainMeta(value, ar) {
	const row = EXPLAIN[Number(value) || metaCode(value)];
	return row ? { title: row[ar ? 0 : 2], fix: row[ar ? 1 : 3] } : null;
}

/** The token cannot be used any more, so nothing else will work with it. */
export const isTokenProblem = code => Number(code) === 190;
/** Every other person would fail the same way: a campaign must stop and say why. */
export const stopsCampaign = code => [10, 200, 368, 131005, 131031, 131042, 131045, 133010, 132000, 132001, 132012, 132015, 132016].includes(Number(code));
/** Come back in a while. */
export const isTooFast = code => [4, 80007, 130429, 131056].includes(Number(code));
