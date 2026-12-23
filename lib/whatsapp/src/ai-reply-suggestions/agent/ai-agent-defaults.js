// Converted from So7baFit backend/src/ai-reply-suggestions/agent/ai-agent-defaults.ts for JOE13 (see WHATSAPP_PORT.md).
/**
 * JOE13's starting setup for the AI agent (So7baFit's file describes a gym). The facts come from
 * the JOE13 website; prices are left out on purpose, the team confirms them. Nothing is saved
 * until the owner saves the settings.
 */
/** Text/list fields that may be filled in when the owner left them empty. */
export const FILLABLE_AGENT_FIELDS = [
    'agentName',
    'businessName',
    'persona',
    'rules',
    'allowedTopics',
    'forbiddenTopics',
    'handoffKeywords',
    'handoffMessage',
];
function cleanBusinessName(label) {
    const value = String(label || '').trim();
    if (!value || /^(main|default|account|whatsapp|wa)\s*\d*$/i.test(value))
        return 'JOE13';
    return value.slice(0, 120);
}
export function recommendedAgentSettings(context) {
    const business = cleanBusinessName(context.accountLabel);
    return {
        agentName: `فريق ${business}`.slice(0, 80),
        businessName: business,
        persona: [
            `بترد على رسايل واتساب لـ ${business}، شركة برمجيات بتصمم وتبني مواقع ومنصات ويب وتطبيقات موبايل وحلول سحابية وذكاء اصطناعي للشركات.`,
            'بتساعد الناس في: فهم الخدمات، تجميع فكرة المشروع ومتطلباته، شرح طريقة الشغل، وتحديد مكالمة مع الفريق.',
            'أسلوبك قريب وودود زي حد من الفريق بيكلم العميل على واتساب، بالعامية المصرية، من غير رسميات ولا كلام محفوظ.',
        ].join(' '),
        dialect: 'egyptian',
        tone: 'friendly',
        replyLength: 'short',
        rules: [
            'اكتب بالعامية المصرية وبجمل قصيرة زي أي شات واتساب عادي، وإيموجي واحد بالكتير لو مناسب.',
            'المهم الأول: افهم العميل محتاج إيه (موقع، تطبيق، نظام داخلي، تطوير نظام موجود) وده أهم سؤال قبل أي حاجة.',
            'اسأل سؤال واحد بس في كل رسالة، ما ترميش أسئلة كتير مرة واحدة.',
            'الأسعار والعروض والمواعيد من قاعدة المعرفة بس. لو مش موجودة قول إنك هتتأكد من الفريق وترجعله.',
            'لو العميل عايز يبدأ: خد اسمه واسم شركته وفكرة المشروع ووقت يناسبه للتواصل، وبعدين حوّل للفريق.',
            'ما توعدش بمدة تنفيذ أو سعر أو ميزة من عندك. الفريق هو اللي بيأكدها بعد ما يفهم المشروع.',
            'لو العميل عنده مشكلة في نظام شغال، خد وصف المشكلة وحوّل للفريق على طول.',
            'ما تكررش نفس الرد، وما تشرحش كتير إلا لو العميل طلب تفاصيل.',
            'مش مهم ترد بكلام كتير على السلام أو إيموجي لوحده: كلمة لطيفة كفاية أو ما تردش.',
            'ما تستخدمش جمل زي "بصفتي مساعد ذكي" أو "كنموذج لغوي" أو "بكل سرور أساعدك".',
        ].join('\n'),
        allowedTopics: [
            'خدمات الشركة',
            'فكرة المشروع والمتطلبات',
            'طريقة العمل ومراحل المشروع',
            'أعمالنا ومنتجاتنا',
            'الدعم الفني',
            'التواصل مع الفريق والمواعيد',
        ],
        forbiddenTopics: ['بيانات عملاء تانيين', 'كلمات السر وبيانات الدخول', 'استشارات قانونية', 'استشارات مالية'],
        handoffKeywords: ['اكلم المدير', 'عايز اكلم حد', 'شكوى', 'استرجاع', 'refund'],
        handoffMessage: 'تمام، هخلي حد من الفريق يكلمك 🙏',
        discloseAi: false,
        knowledgeOnly: true,
        useKnowledgeBase: true,
    };
}
/** Starter entries built from what the JOE13 website says. No prices. */
export function starterKnowledge(context) {
    const business = cleanBusinessName(context.accountLabel);
    return [
        {
            category: 'service',
            title: 'خدماتنا',
            content: 'استراتيجية المنتج، تصميم UI/UX، تطوير الويب، تطوير تطبيقات الجوال (iOS وAndroid)، الحلول السحابية، والبيانات والذكاء الاصطناعي.',
            tags: ['خدمات', 'موقع', 'تطبيق', 'نظام'],
        },
        {
            category: 'service',
            title: 'مراحل المشروع',
            content: 'الاكتشاف والتخطيط، بعدها التصميم والهندسة المعمارية، بعدها التطوير مع عروض تقدم دورية، بعدها الاختبار وضمان الجودة، بعدها الإطلاق وتدريب المستخدمين، وبعد الإطلاق دعم مستمر. المدة بيحددها الفريق حسب حجم المشروع.',
            tags: ['مراحل', 'مده', 'خطوات'],
        },
        {
            category: 'service',
            title: 'منتجاتنا',
            content: 'أثر: منصة موارد بشرية (الموظفون، الحضور، الرواتب، الإجازات، الأصول والموافقات). JOE MI RPG: التنفيذ الميداني لعلامات السلع الاستهلاكية. JOE MI CE: تدقيق رحلة العميل والاستبيانات والملاحظات من الميدان.',
            tags: ['منتجات', 'اثر', 'موارد بشرية', 'joe mi'],
        },
        {
            category: 'faq',
            title: 'إزاي أبدأ مشروع؟',
            content: `ابعت فكرة المشروع أو المشكلة اللي عايز تحلها واسم شركتك، وحد من فريق ${business} هيتواصل معاك يفهم التفاصيل ويحدد الخطوة الجاية.`,
            tags: ['ابدأ', 'مشروع', 'تواصل'],
        },
        {
            category: 'price',
            title: 'الأسعار',
            content: 'الأسعار بيأكدها الفريق مباشرة حسب متطلبات المشروع. اسأل العميل عن فكرة المشروع وحوّله للفريق. (عدّل المدخل ده وحط أسعارك الحقيقية عشان الوكيل يقدر يرد بيها.)',
            tags: ['سعر', 'اسعار', 'تكلفه', 'كام'],
        },
        {
            category: 'faq',
            title: 'مكانكم فين؟',
            content: 'JOE13 استوديو برمجيات مقرّه الرياض، بنشتغل مع شركات في الخليج والمنطقة.',
            tags: ['عنوان', 'مكان', 'الرياض'],
        },
    ];
}
