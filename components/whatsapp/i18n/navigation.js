// Copied from So7baFit frontend/src/i18n/navigation.js for JOE13 (see WHATSAPP_PORT.md).
import {createNavigation} from 'next-intl/navigation';
import {routing} from './routing';
 
// Lightweight wrappers around Next.js' navigation
// APIs that consider the routing configuration
export const {Link, redirect, usePathname, useRouter, getPathname} =
  createNavigation(routing);