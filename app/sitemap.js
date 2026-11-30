import { DEFAULT_LOCALE, LANG_CODE, LOCALES, localeUrl } from '@/lib/site';
import { WORK } from '@/components/redesign/work';

// The home page per locale (#section links are not separate URLs to search
// engines) plus one page per project, each listing its language versions.
const alternates = (path) => ({
  languages: {
    ...Object.fromEntries(LOCALES.map((l) => [LANG_CODE[l], `${localeUrl(l)}${path}`])),
    'x-default': `${localeUrl(DEFAULT_LOCALE)}${path}`,
  },
});

export default function sitemap() {
  const home = LOCALES.map((locale) => ({
    url: localeUrl(locale),
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: locale === DEFAULT_LOCALE ? 1 : 0.9,
    alternates: alternates(''),
  }));
  const work = WORK.flatMap((w) =>
    LOCALES.map((locale) => ({
      url: `${localeUrl(locale)}/work/${w.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: w.featured ? 0.9 : 0.7,
      alternates: alternates(`/work/${w.slug}`),
    })),
  );
  return [...home, ...work];
}
