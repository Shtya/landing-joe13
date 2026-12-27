import { explainMeta } from '@/lib/whatsapp/joe13/meta/errors';

// t(locale) returns pick(ar, en), so each string sits next to the element that
// shows it; only shared wording lives here.
export const t = (locale) => (ar, en) => (locale === 'ar' ? ar : en);

const ERRORS = {
  invalid: ['البريد أو كلمة المرور غير صحيحة.', 'Wrong email or password.'],
  suspended: ['هذا الحساب موقوف. تواصل مع المسؤول عنه لتفعيله.', 'This account is suspended. Ask your admin to activate it.'],
  no_access: ['هذه الصفحة ليست ضمن صلاحيات حسابك.', 'Your account does not have access to this.'],
  email_taken: ['هذا البريد مستخدم في حساب آخر.', 'Another account already uses this email.'],
  no_manager: ['اختر الأدمن الذي يعمل معه الموظف.', 'Choose the admin this employee works under.'],
  yourself: ['لا يمكنك إيقاف حسابك أو تغيير صلاحيته بنفسك.', 'You cannot suspend your own account or change its role.'],
  last_super: ['هذا آخر سوبر أدمن نشط. أضف غيره أولًا.', 'This is the last active super admin. Add another one first.'],
  has_team: ['انقل موظفي هذا الأدمن إلى أدمن آخر قبل تحويله إلى موظف.', 'Move this admin’s employees to another admin before making them an employee.'],
  has_numbers: ['هذا الأدمن لديه أرقام واتساب مربوطة. احذفها من «الأرقام المربوطة» قبل تحويله إلى موظف.', 'This admin has linked WhatsApp numbers. Delete them under Linked numbers before making them an employee.'],
  too_many: ['محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.', 'Too many tries. Try again in 15 minutes.'],
  no_database: ['لا يوجد اتصال بقاعدة البيانات. راجع DATABASE_URL في ملف ⁦.env.local⁩ ثم أعد تشغيل الموقع.', 'No database connection. Check DATABASE_URL in .env.local, then restart the site.'],
  no_valid_numbers: ['لا يوجد رقم جوال سعودي صحيح.', 'No valid Saudi mobile number found.'],
  not_ready: ['أكمل خطوات الربط أولًا.', 'Finish the setup steps first.'],
  bad_recording: ['تعذّرت قراءة الملف. جرّب ملف MP3 أو M4A أو WAV.', 'Could not read the file. Try an MP3, M4A or WAV file.'],
  long_recording: ['التسجيل أطول من 90 ثانية.', 'The recording is longer than 90 seconds.'],
  recording_unreachable: ['تعذّر فتح التسجيل من العنوان العام للموقع. تأكد أن الموقع منشور وأن NEXT_PUBLIC_SITE_URL صحيح.', 'The recording could not be opened from the site’s public address. Check that the site is online and NEXT_PUBLIC_SITE_URL is right.'],
  do_not_call: ['هذا الرقم في قائمة عدم الاتصال.', 'This number is on the do-not-call list.'],
  still_running: ['أوقف الحملة وانتظر انتهاء ما بدأ منها قبل الحذف.', 'Pause the campaign and let what is under way finish before deleting it.'],
  finished: ['الحملة انتهت.', 'This campaign has finished.'],
  invalid_input: ['راجع الحقول:', 'Check these fields:'],
  provider: ['رد مزود المكالمات:', 'The calling provider answered:'],
  not_found: ['هذه الصفحة لم تعد موجودة.', 'This no longer exists.'],
  forbidden: ['لا تملك صلاحية لهذا الرقم.', 'You do not have access to this number.'],
  wa_not_connected: ['رقم واتساب غير متصل الآن. افتح «الأرقام المربوطة» وأعد ربطه.', 'The WhatsApp number is not connected. Open Linked numbers and connect it again.'],
  nobody: ['لم يبقَ أحد لإرسال الرسالة إليه. اختر محادثات أو أضف أرقامًا صحيحة.', 'There is nobody to send to. Choose chats or add valid numbers.'],
  too_many_contacts: ['الحد الأقصى 5000 شخص في الحملة. قسّم القائمة على أكثر من حملة.', 'A campaign takes 5000 people at most. Split the list.'],
  pause_first: ['أوقف الحملة أولًا ثم عدّلها.', 'Pause the campaign before editing it.'],
  bad_number: ['الرقم غير صحيح. اكتبه بمفتاح الدولة.', 'This number is not valid. Include the country code.'],
  not_on_whatsapp: ['هذا الرقم ليس على واتساب.', 'This number is not on WhatsApp.'],
  whatsapp: ['رد واتساب:', 'WhatsApp answered:'],
  meta_in_use: ['هذا الرقم مضاف هنا من قبل.', 'This number has already been added here.'],
  meta_other_server: ['بيانات هذا الرقم محفوظة على خادم آخر. أدخل التوكن ومفتاح التطبيق من جديد لتستخدمه من هنا.', 'This number’s details are kept on another server. Enter the token and app secret again to use it here.'],
  meta_unreachable: ['تعذّر الوصول إلى Meta. حاول بعد قليل.', 'Could not reach Meta. Try again shortly.'],
  meta_test_again: ['افتح «تعديل البيانات» واختبر الرقم من جديد ثم احفظه.', 'Open Edit details, test the number again and save it.'],
  needs_template: ['الرقم الرسمي يرسل بقالب معتمد. اختر قالبًا.', 'An official number sends approved templates. Pick one.'],
  template_not_ready: ['هذا القالب لم يعد معتمدًا. اختر غيره.', 'This template is no longer approved. Pick another.'],
  template_values: ['املأ كل متغيرات القالب وملفه.', 'Fill in all of the template’s variables and its file.'],
  template_rules: ['راجع شروط القالب.', 'Check the template’s rules.'],
  not_official: ['هذا الرقم ليس رقمًا رسميًا.', 'This is not an official number.'],
  needs_https: ['افتح الداشبورد من عنوان آمن (https) أولًا.', 'Open the dashboard on a secure (https) address first.'],
  file_kind: ['نوع الملف غير مدعوم. استخدم JPG أو PNG أو MP4 أو PDF.', 'This kind of file is not supported. Use a JPG, PNG, MP4 or PDF.'],
  file_size: ['الملف أكبر من الحد المسموح (ميجا):', 'The file is over the limit (MB):'],
  bad_file: ['تعذّرت قراءة الملف. احفظه بصيغة Excel أو CSV وجرّب مرة أخرى.', 'Could not read the file. Save it as Excel or CSV and try again.'],
  offline: ['تعذّر الوصول إلى الخادم.', 'Could not reach the server.'],
};

export function errorText(locale, err) {
  // A refusal by Meta says what is wrong in its own code: "(#131047) …"
  const meta = err.code === 'whatsapp' && explainMeta(err.detail, locale === 'ar');
  if (meta) return `${meta.title}. ${meta.fix}`;
  const [ar, en] = ERRORS[err.code] || ['حدث خطأ. حاول مرة أخرى.', 'Something went wrong. Try again.'];
  const detail = ['provider', 'invalid_input', 'whatsapp', 'file_size'].includes(err.code) ? ` ${[].concat(err.detail || []).join(', ')}` : '';
  return (locale === 'ar' ? ar : en) + detail;
}

export const STATUS = {
  draft: { ar: 'لم تبدأ', en: 'Not started', tone: 'mute' },
  running: { ar: 'تعمل', en: 'Running', tone: 'info' },
  paused: { ar: 'متوقفة', en: 'Paused', tone: 'warn' },
  done: { ar: 'انتهت', en: 'Finished', tone: 'good' },
};

// Same digits in both languages, so numbers match exports and phone lists.
export const num = (n) => Number(n || 0).toLocaleString('en-US');
export const percent = (part, whole) => (whole && part ? `${Math.round((part / whole) * 100)}%` : '');
export const when = (locale, date) =>
  date ? new Date(date).toLocaleString(locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '–';
export const length = (s) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '–');
