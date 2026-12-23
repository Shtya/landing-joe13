/** Reminds customers who bought a SIM to make their second recharge. */
export default {
  id: 'second-recharge',
  name: { ar: 'تذكير الشحنة الثانية', en: 'Second-recharge reminder' },
  about: {
    ar: 'يتصل بمن اشترى شريحة جديدة ويذكّره بلطف بالشحنة الثانية.',
    en: 'Calls people who bought a new SIM and politely reminds them to make the second recharge.',
  },

  // Conversations that count as success, on top of the shared outcomes.
  successes: {
    will_recharge: { ar: 'وعد بالشحن', en: 'Will recharge', tone: 'good', guide: 'the customer agreed to make the second recharge.' },
    already_recharged: { ar: 'شحن بالفعل', en: 'Already recharged', tone: 'good', guide: 'says it is already done.' },
  },
  successLabel: { ar: 'وعدوا بالشحن أو شحنوا', en: 'Promised or already did' },

  // The real-world result, confirmed by staff or by the client's own system.
  goal: {
    label: { ar: 'شحن مؤكد', en: 'Confirmed recharges' },
    mark: { ar: 'شحن', en: 'Recharged' },
    add: { ar: 'إدخال من شحنوا', en: 'Add recharged numbers' },
    addTitle: { ar: 'أرقام العملاء الذين شحنوا', en: 'Numbers that have recharged' },
    feed: { ar: 'ربط نظام الشحن', en: 'Recharge system' },
    feedAbout: {
      ar: 'يرسل نظام شركة الاتصالات أرقام من شحنوا، فتتوقف المكالمات إليهم ويُحسب الشحن المؤكد. وإلى حينها يمكن إدخال الأرقام يدويًا من صفحة الحملة.',
      en: 'The telecom’s system sends numbers that have recharged, so calls to them stop and confirmed recharges are counted. Until then, add them by hand on the campaign page.',
    },
  },

  defaults: {
    message: 'السلام عليكم ورحمة الله. نذكّرك بأن الشحنة الثانية لشريحتك الجديدة باقية. تقدر تشحن من التطبيق أو من أي نقطة بيع. شكرًا لك، ويومك سعيد.',
    agentName: 'سارة',
    opening: 'السلام عليكم {name}، معك {agent}، المساعدة الآلية من {company}. عندك دقيقة بخصوص شريحتك الجديدة؟',
  },
  companyLabel: { ar: 'اسم شركة الاتصالات', en: 'Telecom company name' },

  // Settings only this kind has.
  settings: [
    {
      key: 'offer',
      max: 400,
      label: { ar: 'ميزة الشحنة الثانية', en: 'What the customer gets' },
      hint: { ar: 'إن تُرك فارغًا فلن يَعِد الموظف الآلي العميل بأي عرض.', en: 'If empty, the agent will not promise any offer.' },
      example: { ar: 'مثال: اشحن 50 ريال واحصل على 10 جيجا إضافية', en: 'Example: recharge 50 riyals and get 10 GB extra' },
    },
    { key: 'howTo', max: 600, label: { ar: 'طريقة الشحن', en: 'How to recharge' }, initial: 'من تطبيق الشركة، أو من أي نقطة بيع، أو ببطاقة شحن.' },
  ],

  // What the customer list may carry besides the phone and the name.
  contactFields: [
    { key: 'amount', label: { ar: 'مبلغ الشحن', en: 'Amount' }, heading: /amount|مبلغ|قيمة/i, unit: 'ريال' },
    { key: 'deadline', label: { ar: 'آخر موعد', en: 'Deadline' }, heading: /deadline|date|expir|تاريخ|موعد|انتهاء/i },
  ],
  sample: [
    ['أبو فهد', '50', 'نهاية الأسبوع'],
    ['نورة', '30', ''],
    ['سلطان', '50', 'يوم الخميس'],
    ['أم خالد', '20', ''],
    ['عبدالله', '50', 'نهاية الشهر'],
    ['ريم', '30', ''],
    ['ماجد', '50', ''],
    ['هند', '20', 'يوم الأحد'],
  ],
};
