// Everything JOE13 has built: our own products and client projects. One
// list feeds the Work section on the home page and a detail page per entry
// (/[locale]/work/[slug]), so a project is added in one place.
//
// Fields
//   slug     URL segment, lowercase-with-dashes, unique
//   kind     'product' (ours) | 'client' (built for a client)
//   url      live site, opened in a new tab (omit when there is none)
//   cover    16:10 screenshot in /public/work/<slug>/ (omit → `icon` art)
//   full     { src, width, height } of a whole-page screenshot: the Work card
//            scrolls through it on hover
//   gallery  more screenshots for the detail page
//   icon     3D icon from /public/icons/3d for entries without a screenshot
//   pricing  { currency: 'SAR' | 'USD', tiers: [{ size, price }], url } price per user
//            per month by team size; `url` is the product's own pricing page
//   stack    technologies, as verified in each project's package.json
//
// Screenshots: Athar and EliteGate captured at 2× (scripts/capture-work.mjs);
// RPG, EntityGate, Parking and joe13th.com supplied by the team.

const L = (en, ar) => ({ en, ar });

export const WORK = [
  {
    slug: 'athar',
    kind: 'product',
    name: L('Athar HR', 'أثر'),
    tag: L('HR platform', 'منصة موارد بشرية'),
    summary: L(
      'An enterprise HR platform: employees, attendance, payroll, leave, assets and approvals in one connected system.',
      'منصة موارد بشرية للشركات: الموظفون، الحضور، الرواتب، الإجازات، الأصول والموافقات في نظام واحد متكامل.',
    ),
    about: L(
      [
        'Athar brings every HR process into one bilingual platform, from onboarding to payroll. Managers approve requests in a few taps, and every employee has a mobile app for attendance, leave and payslips.',
        'It is connected to GOSI and fully bilingual, so HR teams spend their time on people instead of spreadsheets.',
      ],
      [
        'تجمع أثر كل عمليات الموارد البشرية في منصة واحدة ثنائية اللغة، من التعيين حتى الرواتب. يعتمد المديرون الطلبات بلمسات قليلة، ولكل موظف تطبيق جوال للحضور والإجازات وقسائم الرواتب.',
        'مرتبطة بالتأمينات الاجتماعية وثنائية اللغة بالكامل، ليتفرغ فريق الموارد البشرية للناس بدل الجداول.',
      ],
    ),
    features: L(
      ['Attendance & shifts', 'Payroll', 'Leave & approvals', 'Assets', 'Employee mobile app', 'Arabic & English'],
      ['الحضور والورديات', 'الرواتب', 'الإجازات والموافقات', 'الأصول', 'تطبيق جوال للموظفين', 'عربي وإنجليزي'],
    ),
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Drizzle', 'Firebase'],
    url: { en: 'https://atharhr.com/en', ar: 'https://atharhr.com/ar' },
    cover: { en: '/work/athar/cover.webp', ar: '/work/athar/ar.webp' },
    gallery: ['/products/athar/employees-laptop.webp', '/products/athar/attendance-devices.webp'],
    pricing: {
      currency: 'SAR',
      // as published on atharhr.com/pricing: change both together
      url: L('https://atharhr.com/en/pricing', 'https://atharhr.com/ar/pricing'),
      tiers: [
        { size: L('Under 50', 'أقل من 50'), price: 16 },
        { size: L('50–100', '50 إلى 100'), price: 13 },
        { size: L('Over 100', 'أكثر من 100'), price: 11 },
      ],
    },
    logo: { dark: '/products/athar/logo-on-dark.png', light: '/products/athar/logo-on-light.png' },
    featured: true,
  },
  {
    slug: 'elitegate',
    kind: 'client',
    name: L('EliteGate', 'إيليت جيت'),
    tag: L('Real estate platform', 'منصة عقارية'),
    summary: L(
      'A luxury real-estate platform in Jeddah: property search, developer projects and agents, with a WhatsApp CRM and viewing bookings behind it.',
      'منصة عقارات فاخرة في جدة: بحث عن العقارات، مشاريع المطورين والوكلاء، مع نظام واتساب لإدارة العملاء وحجز المعاينات.',
    ),
    about: L(
      [
        'EliteGate lists villas, apartments and land across the Kingdom, with search by city, type and budget, developer project pages and an agent programme.',
        'Behind the site, every enquiry lands in a WhatsApp CRM: agents reply from one inbox, book viewings and get reminders before each appointment.',
      ],
      [
        'تعرض إيليت جيت الفلل والشقق والأراضي في المملكة، مع بحث حسب المدينة والنوع والميزانية، وصفحات لمشاريع المطورين وبرنامج للوكلاء.',
        'خلف الموقع، يصل كل استفسار إلى نظام واتساب لإدارة العملاء: يرد الوكلاء من صندوق واحد، ويحجزون المعاينات ويتلقون تذكيرًا قبل كل موعد.',
      ],
    ),
    features: L(
      ['Property search', 'Developer projects', 'WhatsApp CRM', 'Viewing bookings', 'Agent programme'],
      ['البحث عن العقارات', 'مشاريع المطورين', 'واتساب لإدارة العملاء', 'حجز المعاينات', 'برنامج الوكلاء'],
    ),
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'TypeORM', 'Socket.IO'],
    url: { en: 'https://elitegatesa.com/', ar: 'https://elitegatesa.com/' },
    cover: '/work/elitegate/cover.webp',
    // the whole home page: the Work card scrolls through it on hover
    full: { src: '/work/elitegate/full.webp', width: 2880, height: 10800 },
    gallery: ['/work/elitegate/projects.webp', '/work/elitegate/about.webp'],
  },
  {
    slug: 'joe-mi-rpg',
    kind: 'product',
    name: L('JOE MI RPG', 'JOE MI RPG'),
    tag: L('Retail execution', 'التنفيذ في نقاط البيع'),
    summary: L(
      'Field execution for FMCG brands: merchandiser journey plans, store visits, attendance, must-stock listings and live KPIs for every supervisor and city.',
      'التنفيذ الميداني لعلامات السلع الاستهلاكية: خطط زيارات المنسقين، زيارات المتاجر، الحضور، قوائم المنتجات الإلزامية ومؤشرات أداء مباشرة لكل مشرف ومدينة.',
    ),
    about: L(
      [
        'Merchandisers follow a daily journey plan from the mobile app; every store visit records shelf availability against the must-stock list, stand placement, surveys and photos, and skipped visits are logged with a reason.',
        'Managers watch it all live on one dashboard: attendance, planned versus completed visits, journey-plan compliance and productivity by supervisor, region and city, with scheduled e-mail reports and Excel exports for the client.',
      ],
      [
        'يتبع المنسقون خطة زيارات يومية من تطبيق الجوال؛ كل زيارة متجر تسجل توفر المنتجات مقابل القائمة الإلزامية، ومواقع الاستاندات، والاستبيانات والصور، وتُسجَّل الزيارات المتخطاة مع سببها.',
        'يتابع المديرون كل ذلك مباشرة في لوحة واحدة: الحضور، الزيارات المخططة مقابل المنجزة، الالتزام بخطة الزيارات والإنتاجية حسب المشرف والمنطقة والمدينة، مع تقارير بريد مجدولة وتصدير Excel للعميل.',
      ],
    ),
    features: L(
      ['Journey plans', 'Store visits', 'Attendance', 'MSL & shelf availability', 'Field performance KPIs', 'Scheduled e-mail reports'],
      ['خطط الزيارات', 'زيارات المتاجر', 'الحضور', 'القوائم الإلزامية وتوفر المنتجات', 'مؤشرات الأداء الميداني', 'تقارير بريد مجدولة'],
    ),
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'TypeORM', 'MUI', 'Mapbox'],
    url: { en: 'https://rpg.joe-mi.com/en/dashboard', ar: 'https://rpg.joe-mi.com/ar/dashboard' },
    pricing: {
      currency: 'USD',
      tiers: [
        { size: L('1–50', '1 إلى 50'), price: 15 },
        { size: L('51–100', '51 إلى 100'), price: 13 },
        { size: L('Over 100', 'أكثر من 100'), price: 11 },
      ],
    },
    cover: '/work/joe-mi-rpg/cover.webp',
    full: { src: '/work/joe-mi-rpg/full.webp', width: 1568, height: 2744 },
  },
  {
    slug: 'entitygate',
    kind: 'client',
    name: L('EntityGate', 'إنتيتي جيت'),
    tag: L('Operations hub', 'منصة تشغيل'),
    summary: L(
      'An operations hub for entity, sponsorship and workforce services in Saudi Arabia: clients, people, cases, billing and margin in one place.',
      'منصة تشغيل لخدمات المنشآت والكفالة والقوى العاملة في السعودية: العملاء، الأفراد، المعاملات، الفوترة والهامش في مكان واحد.',
    ),
    about: L(
      [
        'EntityGate replaces spreadsheets for a services company that manages sponsorships and workforce on behalf of its clients.',
        'Every sponsorship, invoice and deadline is tracked against a client, so the team always knows what is due and what each account earns.',
      ],
      [
        'تحل إنتيتي جيت محل الجداول لشركة خدمات تدير الكفالات والقوى العاملة نيابة عن عملائها.',
        'كل كفالة وفاتورة وموعد مرتبط بعميل، فيعرف الفريق دائمًا ما المستحق وكم يحقق كل حساب.',
      ],
    ),
    features: L(
      ['Clients & people', 'Cases & deadlines', 'Invoicing', 'Margin tracking', 'Audit trail'],
      ['العملاء والأفراد', 'المعاملات والمواعيد', 'الفوترة', 'متابعة الهامش', 'سجل تدقيق'],
    ),
    stack: ['Next.js', 'PostgreSQL', 'Prisma'],
    url: { en: 'https://entity-gate.vercel.app/', ar: 'https://entity-gate.vercel.app/' },
    cover: '/work/entitygate/overview.webp',
    full: { src: '/work/entitygate/overview-full.webp', width: 1568, height: 2296 },
  },
  {
    slug: 'parking',
    kind: 'client',
    name: L('Parking Management', 'نظام إدارة المواقف'),
    tag: L('Property operations', 'تشغيل العقارات'),
    summary: L(
      'Parking for a commercial tower: interactive floor maps from AutoCAD, tenants, annual contracts, renewal reminders and reports.',
      'إدارة مواقف برج تجاري: خرائط تفاعلية للأدوار من ملفات AutoCAD، المستأجرون، العقود السنوية، تذكيرات التجديد والتقارير.',
    ),
    about: L(
      [
        'Every bay across the basements, ground, mezzanine and outdoor yard sits on an interactive map built from the building’s AutoCAD drawings, with its status, tenant and contract.',
        'It replaced the building’s parking spreadsheet: existing data was imported with a preview and error report, and renewals now trigger reminders automatically.',
      ],
      [
        'كل موقف في البدرومات والأرضي والميزانين والساحة الخارجية موجود على خريطة تفاعلية مبنية من مخططات AutoCAD للمبنى، مع حالته ومستأجره وعقده.',
        'حلّ محل جدول المواقف في المبنى: استُوردت البيانات الحالية مع معاينة وتقرير أخطاء، وأصبحت التجديدات تُطلق تذكيرات تلقائيًا.',
      ],
    ),
    features: L(
      ['Interactive floor maps', 'Tenants & contracts', 'Renewal reminders', 'Excel & PDF reports', 'Excel import'],
      ['خرائط أدوار تفاعلية', 'المستأجرون والعقود', 'تذكيرات التجديد', 'تقارير Excel وPDF', 'استيراد من Excel'],
    ),
    stack: ['Next.js', 'PostgreSQL', 'Prisma'],
    url: { en: 'https://parking-hazel.vercel.app/', ar: 'https://parking-hazel.vercel.app/' },
    cover: '/work/parking/floor-maps.webp',
  },
  {
    slug: 'joe-mi-ce',
    kind: 'product',
    name: L('JOE MI CE', 'JOE MI CE'),
    tag: L('Field audits & surveys', 'التدقيق الميداني والاستبيانات'),
    summary: L(
      'Customer-journey audits, surveys and feedback from the field, with live reports for management.',
      'تدقيق رحلة العميل والاستبيانات والملاحظات من الميدان، مع تقارير مباشرة للإدارة.',
    ),
    about: L(
      [
        'Field teams run audits and surveys along each customer journey, record feedback with photos and location, and submit from the field.',
        'Management follows results live, by branch and by journey, with operator, product and leave management in the same dashboard.',
      ],
      [
        'تنفذ الفرق الميدانية التدقيق والاستبيانات على طول رحلة العميل، وتسجل الملاحظات بالصور والموقع، وترسلها من الميدان.',
        'تتابع الإدارة النتائج مباشرة حسب الفرع والرحلة، مع إدارة المشغلين والمنتجات والإجازات في اللوحة نفسها.',
      ],
    ),
    features: L(
      ['Journey audits', 'Surveys', 'Feedback', 'Live reports', 'Maps'],
      ['تدقيق الرحلات', 'الاستبيانات', 'الملاحظات', 'تقارير مباشرة', 'الخرائط'],
    ),
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'MongoDB', 'Socket.IO', 'Firebase'],
    pricing: {
      currency: 'SAR',
      tiers: [
        { size: L('1–50', '1 إلى 50'), price: 50 },
        { size: L('51–100', '51 إلى 100'), price: 45 },
        { size: L('Over 100', 'أكثر من 100'), price: 40 },
      ],
    },
    icon: 'verify',
  },
  {
    slug: 'joe13th',
    kind: 'client',
    name: L('JOE13 corporate site', 'موقع JOE13 المؤسسي'),
    tag: L('Website & CMS', 'موقع ونظام إدارة محتوى'),
    summary: L(
      'The bilingual corporate website of JOE13 with its own CMS dashboard: services, projects and blog, edited without a developer.',
      'الموقع المؤسسي ثنائي اللغة لـ JOE13 مع لوحة إدارة محتوى خاصة: الخدمات والمشاريع والمدونة تُحدَّث دون مطور.',
    ),
    about: L(
      [
        'A full-screen, motion-led website in Arabic and English that presents the group’s business units, services and more than 180 projects.',
        'Every page, project and article is managed from a dedicated CMS dashboard, with SEO fields, live sitemap and fast image delivery.',
      ],
      [
        'موقع بشاشات كاملة وحركة مدروسة بالعربية والإنجليزية، يعرض وحدات أعمال المجموعة وخدماتها وأكثر من 180 مشروعًا.',
        'تُدار كل صفحة ومشروع ومقال من لوحة إدارة محتوى مخصصة، مع حقول SEO وخريطة موقع مباشرة وتحميل سريع للصور.',
      ],
    ),
    features: L(
      ['Arabic & English', 'CMS dashboard', 'SEO ready', 'Projects & blog'],
      ['عربي وإنجليزي', 'لوحة إدارة محتوى', 'جاهز لمحركات البحث', 'المشاريع والمدونة'],
    ),
    stack: ['Next.js', 'NestJS', 'PostgreSQL', 'TypeORM'],
    url: { en: 'https://joe13th.com/', ar: 'https://joe13th.com/' },
    cover: '/work/joe13th/home.webp',
  },
];

const pick = (v, locale) => (v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'ar' in v) ? v[locale] ?? v.en : v);

const CURRENCY = { SAR: L('SAR', 'ريال'), USD: L('USD', 'دولار') };

const pricingFor = (pricing, locale) =>
  pricing && {
    title: pick(L('Packages', 'الباقات'), locale),
    users: pick(L('users', 'مستخدم'), locale),
    unit: pick(L('per user / month', 'لكل مستخدم شهريًا'), locale),
    code: pricing.currency,
    currency: pick(CURRENCY[pricing.currency], locale),
    url: pick(pricing.url, locale),
    tiers: pricing.tiers.map((tier) => ({ ...tier, size: pick(tier.size, locale) })),
  };

/** The catalogue resolved for one locale (strings, arrays and per-locale assets). */
export function getWork(locale) {
  return WORK.map((w) => ({
    ...w,
    name: pick(w.name, locale),
    tag: pick(w.tag, locale),
    summary: pick(w.summary, locale),
    about: pick(w.about, locale),
    features: pick(w.features, locale),
    url: pick(w.url, locale),
    cover: pick(w.cover, locale),
    pricing: pricingFor(w.pricing, locale),
  }));
}

export const getWorkItem = (locale, slug) => getWork(locale).find((w) => w.slug === slug) || null;
