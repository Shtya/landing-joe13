# باترن تصميم الداشبورد

أي شاشة جديدة تُبنى من القطع الجاهزة في `components/dashboard/kit/`. كلها معروضة حية في `/ar/dashboard/kit` (من قائمة الحساب: «عناصر التصميم»).

## القواعد

1. **الأزرق للتفاعل فقط**: زر أساسي، عنصر مختار، رابط. الأخضر والسماوي والأصفر والأحمر والرمادي معناها نتيجة أو حالة، ومعها دائمًا كلمة.
2. **زر أساسي واحد في الشاشة**، أعلى الصفحة. الباقي `quiet` أو `ghost`، والأفعال النادرة أو الخطرة داخل `Menu`.
3. **لا عناصر افتراضية من المتصفح**: لا `<select>` ولا `alert` أو `confirm` أو `prompt`. استخدم `Select` و`Confirm` و`toast`.
4. **خط واحد للغتين** (IBM Plex Sans Arabic) بأوزان 400 و500 و600. لا تضف خطًا أو وزنًا آخر.
5. **كل نص بالعربي والإنجليزي** عبر `t(locale)`. الأرقام والهواتف والنصوص التي يكتبها المستخدم داخل `<bdi>`.
6. **الاتجاه تلقائي**: اكتب `inline-start` و`inline-end` بدل left وright.
7. **الألوان والمقاسات من المتغيرات** أعلى `dashboard.css`، ولا يُكتب لون داخل شاشة.
8. الزر يقول ما سيحدث، والإشعار يؤكده بالكلمة نفسها. الشاشة الفارغة تقول الخطوة التالية.

## القطع

| الحاجة | القطعة |
|---|---|
| رأس الصفحة | `PageHead` |
| بطاقة، أو بطاقة جدول | `Card`، و`Card flush` |
| جزء من نموذج | `Section` |
| حقل باسم وشرح | `Field` وبداخله `Input` أو `Textarea` أو `Select` أو `NumberInput` |
| بحث، كلمة مرور، تشغيل وإيقاف | `SearchInput`، `PasswordInput`، `Switch` |
| اختيار واحد يحتاج شرحًا، أو عدة اختيارات قصيرة | `Choice`، `Chips` |
| زر، قائمة أفعال | `Button`، `Menu` |
| نافذة، لوحة جانبية، تأكيد | `Dialog`، `Dialog side`، `Confirm` |
| إشعار سريع، تنبيه ثابت، حالة | `useToast`، `Notice`، `Badge` |
| جدول وصفحاته | `Table` و`Title` و`Pager` |
| أرقام المراحل، توزيع النتائج، خط المكالمات | `Funnel`، `Bars`، `Trace` |
| أعمدة يومًا بيوم من جزأين | `Days` |
| تحميل، شاشة فارغة، خطأ | `Loading`، `Empty`، `Problem` |

شريط الحفظ يظهر وحده عند وجود تغيير: `SaveBar` مع `useSettings`. وما يخص المكالمات تحديدًا (شارة النتيجة، حالة الحملة) في `common.jsx`.

## شاشة جديدة

```jsx
<>
  <PageHead locale={locale} title={p('الفواتير', 'Invoices')}>
    <Button icon={Plus}>{p('فاتورة جديدة', 'New invoice')}</Button>
  </PageHead>
  <Card flush>
    <Table rows={rows} empty={p('لا توجد فواتير.', 'No invoices.')} columns={[
      { key: 'name', label: p('العميل', 'Customer'), cell: (r) => <Title href={r.href}>{r.name}</Title> },
      { key: 'state', label: p('الحالة', 'Status'), cell: (r) => <Badge tone="good">{p('مدفوعة', 'Paid')}</Badge> },
    ]} />
  </Card>
</>
```

ثم أضف رابطها في `Shell.jsx`. الموبايل والوضع الفاتح والإنجليزي تعمل دون CSS إضافي.
