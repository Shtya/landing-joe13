import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import WorkDetail from '@/components/redesign/WorkDetail';
import { getRedesignContent } from '@/components/redesign/content';
import { WORK, getWork, getWorkItem } from '@/components/redesign/work';
import { DEFAULT_LOCALE, LANG_CODE, LOCALES, SITE_URL, localeUrl } from '@/lib/site';
import { fontVariables } from '../../fonts';
import '../../redesign.css';

// Every project page is generated at build time for both languages.
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => WORK.map((w) => ({ locale, slug: w.slug })));
}

const pageUrl = (locale, slug) => `${localeUrl(locale)}/work/${slug}`;

function labelsFor(locale) {
  const t = (en, ar) => (locale === 'ar' ? ar : en);
  return {
    kinds: { product: t('Our product', 'منتجنا'), client: t('Client project', 'مشروع عميل') },
    allWork: t('All work', 'كل الأعمال'),
    nav: t('Project navigation', 'تنقل المشروع'),
    breadcrumb: t('Breadcrumb', 'مسار التنقل'),
    visit: t('Visit site', 'زيارة الموقع'),
    opensNew: t('opens in a new tab', 'يفتح في تبويب جديد'),
    cta: t('Build something like this', 'ابنِ شيئًا مشابهًا'),
    order: t('Request this product', 'اطلب هذا المنتج'),
    pricing: t('Full pricing details', 'تفاصيل الأسعار الكاملة'),
    about: t('About the project', 'عن المشروع'),
    facts: t('Project facts', 'معلومات المشروع'),
    features: t('What it does', 'ماذا يقدم'),
    stack: t('Built with', 'التقنيات'),
    screens: t('Screens', 'لقطات الشاشة'),
    screen: t('screen', 'لقطة'),
    more: t('More work', 'أعمال أخرى'),
  };
}

export function generateMetadata({ params: { locale, slug } }) {
  const item = getWorkItem(locale, slug);
  if (!item) return {};
  const title = `${item.name} — ${item.tag} | JOE13`;
  const image = item.cover ? `${SITE_URL}${item.cover}` : `${SITE_URL}/og-image.png`;
  return {
    title,
    description: item.summary,
    alternates: {
      canonical: pageUrl(locale, slug),
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [LANG_CODE[l], pageUrl(l, slug)])),
        'x-default': pageUrl(DEFAULT_LOCALE, slug),
      },
    },
    openGraph: {
      type: 'article',
      siteName: 'JOE13',
      locale: locale === 'ar' ? 'ar_SA' : 'en_US',
      url: pageUrl(locale, slug),
      title,
      description: item.summary,
      images: [{ url: image, width: 1440, height: 900, alt: item.name }],
    },
    twitter: { card: 'summary_large_image', title, description: item.summary, images: [image] },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

export default function WorkPage({ params: { locale, slug } }) {
  setRequestLocale(locale);
  const item = getWorkItem(locale, slug);
  if (!item) notFound();
  const copy = getRedesignContent(locale);
  const all = getWork(locale);
  const at = all.findIndex((w) => w.slug === slug);
  // the next three projects, wrapping around the list
  const more = [1, 2, 3].map((k) => all[(at + k) % all.length]);
  const labels = labelsFor(locale);

  // Structured data: the product/project plus its breadcrumb trail.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': item.kind === 'product' ? 'SoftwareApplication' : 'CreativeWork',
        name: item.name,
        description: item.summary,
        url: pageUrl(locale, slug),
        ...(item.kind === 'product' ? { applicationCategory: 'BusinessApplication', operatingSystem: 'Web' } : {}),
        ...(item.pricing
          ? {
              offers: {
                '@type': 'AggregateOffer',
                priceCurrency: item.pricing.code,
                lowPrice: Math.min(...item.pricing.tiers.map((tier) => tier.price)),
                highPrice: Math.max(...item.pricing.tiers.map((tier) => tier.price)),
                offerCount: item.pricing.tiers.length,
              },
            }
          : {}),
        ...(item.url ? { sameAs: item.url } : {}),
        ...(item.cover ? { image: `${SITE_URL}${item.cover}` } : {}),
        keywords: item.stack.join(', '),
        inLanguage: LANG_CODE[locale],
        creator: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'JOE13', item: localeUrl(locale) },
          { '@type': 'ListItem', position: 2, name: labels.allWork, item: `${localeUrl(locale)}#work` },
          { '@type': 'ListItem', position: 3, name: item.name, item: pageUrl(locale, slug) },
        ],
      },
    ],
  };

  return (
    <div className={fontVariables}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <WorkDetail item={item} more={more} copy={copy} locale={locale} labels={labels} />
    </div>
  );
}
