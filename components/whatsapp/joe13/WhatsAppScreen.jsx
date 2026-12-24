'use client';
// JOE13 frame for So7baFit's WhatsApp chats tab (copied unchanged under components/whatsapp).
// It gives the copied screen what So7baFit's root layout gave it:
//   - a login token and user in localStorage (from the dashboard session, see lib/auth-session.js),
//   - React Query, So7baFit's theme, the sidebar context, toasts and the few translations it uses,
//   - So7baFit's fonts and styles, switched on with <html class="wa-root"> only while this page is open.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import { DM_Sans, Inter, Plus_Jakarta_Sans, Roboto_Mono, Space_Grotesk, Tajawal } from 'next/font/google';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '../app/[locale]/theme';
import { SidebarChromeProvider } from '../components/molecules/SidebarChromeContext';
import WhatsAppTabIcon from '../app/[locale]/dashboard/whatsapp/WhatsAppTabIcon';
import WhatsAppWorkspace from '../app/[locale]/dashboard/whatsapp/whatsapp-workspace-client';
import { authPath, refreshSession } from '../lib/auth-session';
import { clearClientSession } from '../lib/session-cleanup';
import ar from '../messages/ar.json';
import en from '../messages/en.json';
import OpeningScreen from './OpeningScreen';
import '../whatsapp.css';
import './joe13.css';

// The same faces and variables as So7baFit's app/[locale]/layout.js.
const spaceGrotesk = Space_Grotesk({ variable: '--font-space-grotesk', subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });
const robotoMono = Roboto_Mono({ variable: '--font-roboto-mono', subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], display: 'swap' });
const inter = Inter({ variable: '--font-inter', subsets: ['latin'], weight: ['300', '400', '500', '600', '700', '800', '900'], display: 'swap' });
const dmSans = DM_Sans({ variable: '--font-dm-sans', subsets: ['latin'], display: 'swap' });
const jakarta = Plus_Jakarta_Sans({ variable: '--font-jakarta', subsets: ['latin', 'latin-ext'], display: 'swap' });
const arabicFont = Tajawal({ variable: '--font-arabic', subsets: ['arabic'], weight: ['300', '400', '500', '700', '800'], display: 'swap' });
const FONT_CLASSES = [arabicFont, dmSans, jakarta, spaceGrotesk, robotoMono, inter].map(font => font.variable);

// So7baFit's globals.css loaded these from Google Fonts with @import.
const GOOGLE_FONTS = [
  'https://fonts.googleapis.com/css?family=Cairo:200,300,regular,500,600,700,800,900',
  'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Scheherazade+New:wght@400;500;600;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Lateef&display=swap',
];

const USER_KEY = 'joe13-wa-user';

/** Turns the copied styles on for this page, and puts <html> and <body> back as they were on leaving. */
function useWhatsAppDocument() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const before = {
      htmlClass: html.getAttribute('class'),
      htmlStyle: html.getAttribute('style'),
      htmlThemeMode: html.getAttribute('data-theme-mode'),
      bodyClass: body.getAttribute('class'),
      bodyStyle: body.getAttribute('style'),
    };
    html.classList.add('wa-root');
    // Light or dark follows the dashboard (theme.jsx); set early so the loading screen has it too.
    html.classList.toggle('dark', html.getAttribute('data-theme') !== 'light');
    body.classList.add(...FONT_CLASSES);
    // Added here, not rendered: React would move rendered <link>s into <head> and then
    // fail to remove them on leaving the page.
    const links = GOOGLE_FONTS.map(href => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.dataset.joe13Wa = '';
      document.head.appendChild(link);
      return link;
    });
    setReady(true);
    return () => {
      links.forEach(link => link.remove());
      const put = (el, name, value) => (value === null ? el.removeAttribute(name) : el.setAttribute(name, value));
      put(html, 'class', before.htmlClass);
      put(html, 'style', before.htmlStyle);
      put(html, 'data-theme-mode', before.htmlThemeMode);
      put(body, 'class', before.bodyClass);
      put(body, 'style', before.bodyStyle);
    };
  }, []);
  return ready;
}

/** Signs the copied screen in with the dashboard session before it starts. */
function useSession() {
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setState('loading');
    (async () => {
      const token = await refreshSession();
      if (!alive) return;
      if (!token) {
        window.location.assign(authPath());
        return;
      }
      // Someone else used WhatsApp on this browser before: drop their cached messages first.
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      const previous = localStorage.getItem(USER_KEY);
      if (previous && user?.id && previous !== user.id) {
        await Promise.race([clearClientSession(), new Promise(resolve => setTimeout(resolve, 1500))]).catch(() => {});
        await refreshSession();
      }
      if (user?.id) localStorage.setItem(USER_KEY, user.id);
      if (alive) setState('ready');
    })().catch(() => alive && setState('down'));
    return () => {
      alive = false;
    };
  }, [attempt]);
  return [state, () => setAttempt((n) => n + 1)];
}

/** So7baFit hid its site menu from the WhatsApp rail; here that is the dashboard menu. */
function useDashboardMenu() {
  const [focusMode, setFocusModeState] = useState(false);
  useEffect(() => {
    document.querySelector('.dsh-shell')?.toggleAttribute('data-wa-focus', focusMode);
  }, [focusMode]);
  useEffect(() => () => document.querySelector('.dsh-shell')?.removeAttribute('data-wa-focus'), []);
  const setFocusMode = useCallback(next => setFocusModeState(prev => (typeof next === 'function' ? next(prev) : next)), []);
  const openSidebar = useCallback(() => window.dispatchEvent(new Event('dsh:open-menu')), []);
  return useMemo(() => ({ focusMode, setFocusMode, hideEdgeDock: true, openSidebar }), [focusMode, setFocusMode, openSidebar]);
}

export default function WhatsAppScreen({ locale }) {
  const styled = useWhatsAppDocument();
  const [session, retry] = useSession();
  const sidebarChrome = useDashboardMenu();
  // So7baFit's React Query settings (context/ReactQuery.jsx).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, gcTime: 10 * 60_000, refetchOnWindowFocus: false, retry: 1 } },
      }),
  );

  return (
    <div data-wa-shell="" className="joe13-wa relative h-full overflow-hidden dashboard-icy ui-calm">
      {styled && session === 'ready' ? (
        <NextIntlClientProvider locale={locale} messages={locale === 'ar' ? ar : en}>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <SidebarChromeProvider value={sidebarChrome}>
                <div className="flex h-full w-full max-w-[100vw] overflow-hidden">
                  <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <div id="body" className="min-h-0 flex-1 overflow-x-hidden overscroll-y-contain overscroll-x-none overflow-hidden p-0">
                      <WhatsAppTabIcon />
                      <WhatsAppWorkspace />
                    </div>
                  </main>
                </div>
                <Toaster position="top-center" />
                <div id="so7ba-portal-root" />
              </SidebarChromeProvider>
            </ThemeProvider>
          </QueryClientProvider>
        </NextIntlClientProvider>
      ) : (
        <OpeningScreen locale={locale} down={session === 'down'} onRetry={retry} />
      )}
    </div>
  );
}
