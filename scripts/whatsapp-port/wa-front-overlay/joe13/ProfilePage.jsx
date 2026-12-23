'use client';
// WhatsApp > Profile: who the selected number is, and where to change how it behaves.
import { Bell, Bot, ChevronRight, MessageCircle, QrCode, ShieldCheck, Smartphone } from 'lucide-react';
import { Face, Facts, PhoneCopy, StatusPill } from './number-parts';

export default function ProfilePage({ locale, account, avatarUrl, canManage, onOpenTab, onOpenSettings }) {
  const ar = locale === 'ar';
  const linked = account?.status === 'connected';
  const links = [
    canManage && [Bot, ar ? 'الرد الآلي' : 'AI replies', ar ? 'إزاي وإمتى الذكاء الاصطناعي يرد على العملاء' : 'How and when AI answers customers', () => onOpenTab('agent')],
    canManage && [ShieldCheck, ar ? 'الخصوصية' : 'Privacy', ar ? 'علامات القراءة و"يكتب…" ومشاهدة الحالات' : 'Read receipts, typing and status views', () => onOpenSettings('privacy')],
    canManage && [Bell, ar ? 'الإشعارات' : 'Notifications', ar ? 'التنبيه لما توصل رسالة جديدة' : 'Alerts for new messages', () => onOpenSettings('notifications')],
    [Smartphone, ar ? 'الأرقام المربوطة' : 'Linked numbers', ar ? 'اربط رقم جديد أو افصل رقم' : 'Link another number or unlink one', () => onOpenTab('accounts')],
  ].filter(Boolean);
  return (
    <div className="j13-page">
      <section className="j13-card j13-who">
        <Face label={account?.label} src={avatarUrl} large />
        <div className="j13-who__id">
          <h1><bdi>{account?.label || (ar ? 'مفيش رقم' : 'No number')}</bdi></h1>
          <PhoneCopy account={account} locale={locale} />
          <StatusPill status={account?.status} locale={locale} />
        </div>
        <button type="button" className="j13-btn is-main" onClick={() => onOpenTab('chats')}>
          {linked ? <MessageCircle size={17} aria-hidden="true" /> : <QrCode size={17} aria-hidden="true" />}
          {linked ? (ar ? 'افتح المحادثات' : 'Open chats') : ar ? 'اربط الرقم' : 'Link this number'}
        </button>
        <Facts account={account} locale={locale} />
      </section>
      <nav className="j13-card j13-rows" aria-label={ar ? 'إعدادات الرقم' : 'Number settings'}>
        {links.map(([Icon, title, hint, open]) => (
          <button type="button" key={title} onClick={open}>
            <Icon size={20} aria-hidden="true" />
            <span>
              <strong>{title}</strong>
              <small>{hint}</small>
            </span>
            <ChevronRight size={18} className="j13-flip" aria-hidden="true" />
          </button>
        ))}
      </nav>
    </div>
  );
}
