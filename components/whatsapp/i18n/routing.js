// JOE13 replacement for So7baFit's i18n/routing.js: JOE13's locales (see middleware.js).
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
	locales: ['en', 'ar'],
	defaultLocale: 'en',
	localePrefix: 'always',
});
