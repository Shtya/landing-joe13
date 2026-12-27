'use client';

import { AudioLines, BadgeCheck, Bot, ChartColumn, ChevronsUpDown, Languages, LayoutGrid, ListChecks, LogOut, Megaphone, Menu as MenuIcon, MessageCircle, MessagesSquare, Moon, Palette, PanelRightClose, PanelRightOpen, Phone, PhoneOff, Settings, SlidersHorizontal, Smartphone, Sun, User, UserCog, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SUPER, canManage } from '@/lib/agent/roles';
import { typeOf } from '@/lib/agent/types';
import { api, useApi } from './api';
import { Button, Menu, Select, Toasts } from './kit';
import { t } from './text';

export default function Shell({ locale, user, role, children }) {
  const p = t(locale);
  const path = usePathname();
  const router = useRouter();
  const rail = useRef(null);
  const base = `/${locale}/dashboard`;
  const manager = canManage({ role }); // an employee has only their WhatsApp chats
  const { data } = useApi(manager ? 'agents' : null, 20000);
  const agents = data?.agents || [];
  const agentId = path.match(/\/agents\/([^/]+)/)?.[1];
  const agent = agents.find((a) => a.id === agentId);
  const at = `${base}/agents/${agentId}`;

  const [small, setSmall] = useState(false); // icons only, on wide screens
  const [menu, setMenu] = useState(false); // slid in, on phones
  const [light, setLight] = useState(false);
  useEffect(() => {
    setSmall(localStorage.getItem('dsh-rail') === 'small');
    // The WhatsApp screen has a light / dark button too, so read it from the page itself.
    const read = () => setLight(document.documentElement.getAttribute('data-theme') === 'light');
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, []);
  useEffect(() => setMenu(false), [path]);
  // The WhatsApp page says which of its sections is open (components/whatsapp/joe13/dashboard-nav.js).
  const [wa, setWa] = useState(null);
  const [linked, setLinked] = useState(false); // as last known, for the pages beside it
  useEffect(() => {
    setLinked(sessionStorage.getItem('dsh-wa-linked') === '1');
    const listen = (e) => {
      setWa(e.detail);
      if (!e.detail) return;
      setLinked(e.detail.linked);
      sessionStorage.setItem('dsh-wa-linked', e.detail.linked ? '1' : '');
    };
    window.addEventListener('wa:state', listen);
    return () => window.removeEventListener('wa:state', listen);
  }, []);
  // The WhatsApp screen's own menu button opens this menu (components/whatsapp/joe13/WhatsAppScreen.jsx).
  useEffect(() => {
    const open = () => setMenu(true);
    window.addEventListener('dsh:open-menu', open);
    return () => window.removeEventListener('dsh:open-menu', open);
  }, []);
  useEffect(() => {
    if (!menu) return undefined;
    rail.current.querySelector('a,button').focus();
    const close = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !rail.current.contains(e.target)) && setMenu(false);
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [menu]);

  // An open dashboard also moves campaigns forward, so trying things out does
  // not need the background worker. The server lets only one caller through.
  useEffect(() => {
    const timer = setInterval(() => !document.hidden && api('tick', { method: 'POST' }).catch(() => {}), 4000);
    return () => clearInterval(timer);
  }, []);

  function resize() {
    localStorage.setItem('dsh-rail', small ? 'full' : 'small');
    setSmall(!small);
  }
  function switchTheme() {
    const next = light ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('j13-theme', next);
  }
  const signOut = () => api('logout', { method: 'POST' }).catch(() => {}).finally(() => window.location.assign(`${base}/login`));

  const item = ([to, Icon, label, also], size = 19) => (
    <Link key={to} href={to} title={small ? label : undefined} aria-current={path === to || (also && path.startsWith(also)) ? 'page' : undefined}>
      <Icon size={size} aria-hidden />
      <span>{label}</span>
    </Link>
  );
  const inWhatsApp = path.startsWith(`${base}/whatsapp`);
  const waItem = ([tab, Icon, label]) => (
    <Link
      key={tab}
      href={`${base}/whatsapp?tab=${tab}`}
      title={small ? label : undefined}
      aria-current={wa?.tab === tab ? 'page' : undefined}
      onClick={(e) => {
        // Already open: switch section in place, without loading the page again.
        if (!wa || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        setMenu(false);
        window.dispatchEvent(new CustomEvent('wa:open-tab', { detail: tab }));
      }}
    >
      <Icon size={17} aria-hidden />
      <span>{label}</span>
      {tab === 'chats' && wa?.unread > 0 && (
        <b aria-label={`${wa.unread} ${p('غير مقروءة', 'unread')}`}>{wa.unread > 99 ? '99+' : wa.unread}</b>
      )}
    </Link>
  );
  const Rail = small ? PanelRightOpen : PanelRightClose;

  return (
    <Toasts>
      <div className="dsh-shell" data-small={small || undefined} data-menu={menu || undefined}>
        <div className="dsh-top">
          <Button kind="ghost" icon={MenuIcon} label={p('القائمة', 'Menu')} aria-expanded={menu} onClick={() => setMenu(true)} />
          <Link href={base} className="dsh-logo" aria-label="JOE13" />
        </div>

        <aside className="dsh-rail" ref={rail}>
          <header>
            <Link href={base} className="dsh-logo" aria-label="JOE13" />
            <Button kind="ghost" size="small" icon={menu ? PanelRightClose : Rail} className={locale === 'en' ? 'is-mirrored' : undefined} label={menu ? p('إغلاق القائمة', 'Close menu') : small ? p('توسيع القائمة', 'Expand menu') : p('تصغير القائمة', 'Collapse menu')} onClick={menu ? () => setMenu(false) : resize} />
          </header>

          {agents.length > 0 && (
            <Select
              locale={locale}
              value={agentId || ''}
              label={p('الموظف الآلي', 'Agent')}
              placeholder={p('اختر موظفًا آليًا', 'Choose an agent')}
              options={agents.map((a) => ({ value: a.id, label: a.name, about: a.company || typeOf(a.type).name[locale], tone: a.running ? 'info' : a.ready ? 'good' : 'warn' }))}
              onChange={(id) => router.push(`${base}/agents/${id}`)}
              trigger={(props) => (
                <button {...props} className="dsh-switcher">
                  <span className="dsh-mark">
                    <AudioLines size={18} aria-hidden />
                  </span>
                  <span>
                    {agent ? agent.name : p('اختر موظفًا آليًا', 'Choose an agent')}
                    {agent && <small>{agent.company || typeOf(agent.type).name[locale]}</small>}
                  </span>
                  <ChevronsUpDown size={16} aria-hidden />
                </button>
              )}
            />
          )}

          <nav aria-label={p('القائمة', 'Menu')}>
            {agentId && (
              <div>
                {[
                  [at, Megaphone, p('الحملات', 'Campaigns'), `${at}/campaigns`],
                  [`${at}/calls`, Phone, p('المكالمات', 'Calls')],
                  [`${at}/settings`, SlidersHorizontal, p('الإعدادات', 'Settings')],
                  [`${at}/setup`, ListChecks, p('الربط', 'Setup')],
                ].map((x) => item(x))}
              </div>
            )}
            <div>
              {(manager ? [
                [base, LayoutGrid, p('كل الموظفين الآليين', 'All agents')],
                [`${base}/reports`, ChartColumn, p('التقارير', 'Reports')],
                [`${base}/do-not-call`, PhoneOff, p('عدم الاتصال', 'Do not call')],
                [`${base}/users`, UserCog, role === SUPER ? p('المستخدمون', 'Users') : p('فريقي', 'My team')],
              ] : []).map((x) => item(x))}
              <Link href={`${base}/whatsapp`} title={small ? p('واتساب', 'WhatsApp') : undefined} className={inWhatsApp ? 'is-open' : undefined} aria-current={path === `${base}/whatsapp` && (!wa || !manager) ? 'page' : undefined}>
                <MessageCircle size={19} aria-hidden />
                <span>{p('واتساب', 'WhatsApp')}</span>
              </Link>
              {inWhatsApp && manager && (
                <div className="dsh-sub-nav" role="group" aria-label={p('واتساب', 'WhatsApp')}>
                  {waItem(['chats', MessagesSquare, p('المحادثات', 'Chats')])}
                  {item([`${base}/whatsapp/campaigns`, Megaphone, p('الحملات', 'Campaigns'), `${base}/whatsapp/campaigns`], 17)}
                  {item([`${base}/whatsapp/meta`, BadgeCheck, p('واتساب الرسمي', 'Official WhatsApp')], 17)}
                  {[
                    ['settings', Settings, p('الإعدادات', 'Settings')],
                    ['profile', User, p('الملف الشخصي', 'Profile')],
                    // Only once a number is linked.
                    ...(linked ? [['groups', Users, p('المجموعات', 'Groups')]] : []),
                    ['agent', Bot, p('الرد الآلي', 'AI replies')],
                    ['accounts', Smartphone, p('الأرقام المربوطة', 'Linked numbers')],
                  ].map(waItem)}
                </div>
              )}
            </div>
          </nav>

          <footer>
            <Menu
              label={p('حسابي', 'My account')}
              align="start"
              items={[
                { icon: light ? Moon : Sun, label: light ? p('المظهر الداكن', 'Dark theme') : p('المظهر الفاتح', 'Light theme'), onClick: switchTheme },
                manager && { icon: Palette, label: p('عناصر التصميم', 'Design kit'), href: `${base}/kit` },
                { node: <hr /> },
                { icon: LogOut, label: p('تسجيل الخروج', 'Sign out'), onClick: signOut },
              ]}
              trigger={(props) => (
                <button type="button" {...props} className="dsh-me" aria-label={`${p('حسابي', 'My account')}: ${user}`}>
                  <span className="dsh-mark">{user.trim().charAt(0)}</span>
                  <span>{user}</span>
                  <ChevronsUpDown size={16} aria-hidden />
                </button>
              )}
            />
            {/* A full load, so every page (WhatsApp included) starts in the new language. */}
            <a
              className="dsh-lang"
              href={path.replace(/^\/\w+/, locale === 'ar' ? '/en' : '/ar')}
              hrefLang={p('en', 'ar')}
              lang={p('en', 'ar')}
              title={p('English', 'العربية')}
              aria-label={p('English', 'العربية')}
              onClick={(e) => {
                e.currentTarget.search = window.location.search;
              }}
            >
              <Languages size={19} aria-hidden />
            </a>
          </footer>
        </aside>

        {/* WhatsApp fills the page, as it did in So7baFit. */}
        <main className="dsh-main" data-full={path === `${base}/whatsapp` || undefined}>
          {children}
        </main>
      </div>
    </Toasts>
  );
}
