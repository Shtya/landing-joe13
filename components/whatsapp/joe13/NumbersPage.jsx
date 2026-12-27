'use client';
// WhatsApp > Linked numbers: one card per number. The open card links the number, or shows it and
// what can be done with its link.
import { ChevronDown, Loader2, MessageCircle, Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import Kinds from '../../dashboard/whatsapp/Kinds';
import { LinkCode } from './LinkScreen';
import { Face, Facts, PhoneCopy, StatusPill, phoneOf } from './number-parts';

function Action({ title, hint, label, danger, disabled, onClick }) {
  return (
    <li>
      <div>
        <strong>{title}</strong>
        <small>{hint}</small>
      </div>
      <button type="button" className={`j13-btn${danger ? ' is-danger' : ''}`} disabled={disabled} onClick={onClick}>
        {label}
      </button>
    </li>
  );
}

export default function NumbersPage({
  locale, accounts, accountId, avatarUrl, isAdmin, canManage, canUse, busy, syncing, syncProgress,
  qr, qrExpired, linkMode, phonePanel, newName, onNewName, onCreate, onSelect,
  onShowCode, onUsePhone, onOpenChats, onSync, onPause, onUnlink, onDelete,
}) {
  const ar = locale === 'ar';
  const [adding, setAdding] = useState(false);
  const online = accounts.filter(item => item.status === 'connected').length;
  const summary = !accounts.length
    ? ar ? 'لسه مفيش أرقام مربوطة' : 'No numbers yet'
    : ar ? `${online} متصل من ${accounts.length}` : `${online} of ${accounts.length} connected`;

  const details = account => {
    const connected = account.status === 'connected';
    if (account.providerName === 'meta') {
      return (
        <div className="j13-number__body">
          <p>{ar ? 'رقم رسمي من Meta. بياناته وقوالبه في صفحة واتساب الرسمي.' : 'An official number from Meta. Its details and templates are on the Official WhatsApp page.'}</p>
          <div className="j13-buttons">
            <button type="button" className="j13-btn is-main" onClick={onOpenChats}>
              <MessageCircle size={17} aria-hidden="true" />
              {ar ? 'افتح المحادثات' : 'Open chats'}
            </button>
            <Link className="j13-btn" href={`/${locale}/dashboard/whatsapp/meta?account=${account.id}`}>{ar ? 'صفحة الرقم' : 'The number’s page'}</Link>
          </div>
        </div>
      );
    }
    const bringing = connected && account.syncPhase === 'hydrating';
    const percent = Math.max(6, Math.min(99, Number(syncProgress) || 40));
    return (
      <div className="j13-number__body">
        {connected ? (
          <>
            {bringing ? (
              <div className="j13-progress">
                <p>{ar ? 'بنجيب المحادثات من الموبايل' : 'Bringing the chats over from the phone'}</p>
                <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${percent}%` }} />
                </div>
              </div>
            ) : null}
            <Facts account={account} locale={locale} />
            <div className="j13-buttons">
              <button type="button" className="j13-btn is-main" onClick={onOpenChats}>
                <MessageCircle size={17} aria-hidden="true" />
                {ar ? 'افتح المحادثات' : 'Open chats'}
              </button>
              {canUse ? (
                <button type="button" className="j13-btn" onClick={onSync} disabled={syncing}>
                  <RefreshCw size={16} className={syncing ? 'animate-spin' : undefined} aria-hidden="true" />
                  {syncing ? (ar ? 'بيتزامن…' : 'Syncing…') : ar ? 'زامن المحادثات' : 'Sync chats'}
                </button>
              ) : null}
            </div>
          </>
        ) : canManage ? (
          <>
            {account.status === 'error' && account.lastError ? <p className="j13-problem" role="alert" dir="auto">{account.lastError}</p> : null}
            {linkMode === 'phone' ? (
              <div className="j13-by-phone">
                {phonePanel}
                <button type="button" className="j13-link__other" onClick={onShowCode}>
                  {ar ? 'اربط بكود QR بدل الرقم' : 'Link with a QR code instead'}
                </button>
              </div>
            ) : (
              <LinkCode
                locale={locale}
                qr={qr}
                expired={qrExpired}
                busy={busy || (!qrExpired && account.status === 'connecting')}
                canLink
                onRefresh={onShowCode}
                onUsePhone={onUsePhone}
              />
            )}
          </>
        ) : (
          <p>{ar ? 'اطلب من الأدمن يربط الرقم ده.' : 'Ask an admin to link this number.'}</p>
        )}
        {canManage && (connected || isAdmin) ? (
          <ul className="j13-actions">
            {connected ? (
              <>
                <Action
                  title={ar ? 'وقّف الاتصال مؤقتاً' : 'Pause the connection'}
                  hint={ar ? 'الرسايل مش هتوصل هنا لحد ما توصله تاني. الربط بيفضل زي ما هو.' : 'Messages stop arriving here until you reconnect. The link stays in place.'}
                  label={ar ? 'وقّف' : 'Pause'}
                  disabled={busy}
                  onClick={onPause}
                />
                <Action
                  title={ar ? 'فك الربط' : 'Unlink from WhatsApp'}
                  hint={ar ? 'هتحتاج تعمل سكان من جديد علشان ترجعه.' : 'You will need to scan a code again to bring it back.'}
                  label={ar ? 'فك الربط' : 'Unlink'}
                  danger
                  disabled={busy}
                  onClick={onUnlink}
                />
              </>
            ) : null}
            {isAdmin ? (
              <Action
                title={ar ? 'احذف الرقم' : 'Delete this number'}
                hint={ar ? 'بيحذف الرقم ومحادثاته من هنا نهائياً.' : 'Removes the number and its chats from here for good.'}
                label={ar ? 'احذف' : 'Delete'}
                danger
                disabled={busy}
                onClick={onDelete}
              />
            ) : null}
          </ul>
        ) : null}
      </div>
    );
  };

  return (
    <div className="j13-page">
      {isAdmin ? <Kinds locale={locale} /> : null}
      <div className="j13-page__bar">
        <p>{summary}</p>
        {isAdmin && !adding ? (
          <button type="button" className="j13-btn" onClick={() => setAdding(true)}>
            <Plus size={17} aria-hidden="true" />
            {ar ? 'أضف رقم' : 'Add a number'}
          </button>
        ) : null}
      </div>
      {adding ? (
        <form
          className="j13-card j13-add"
          onSubmit={async event => {
            await onCreate(event);
            setAdding(false);
          }}
        >
          <label htmlFor="j13-number-name">{ar ? 'اسم الرقم الجديد' : 'Name for the new number'}</label>
          <input
            id="j13-number-name"
            autoFocus
            value={newName}
            placeholder={ar ? 'مثلاً: خدمة العملاء' : 'For example: Front desk'}
            onChange={event => onNewName(event.target.value)}
            onKeyDown={event => event.key === 'Escape' && setAdding(false)}
          />
          <button type="submit" className="j13-btn is-main" disabled={busy || !String(newName || '').trim()}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
            {ar ? 'أضف الرقم' : 'Add number'}
          </button>
          <button type="button" className="j13-btn" onClick={() => setAdding(false)}>
            {ar ? 'إلغاء' : 'Cancel'}
          </button>
        </form>
      ) : null}
      {accounts.map(account => {
        const open = account.id === accountId;
        return (
          <section key={account.id} className={`j13-card j13-number${open ? ' is-open' : ''}`}>
            <header>
              <Face label={account.label} src={open ? avatarUrl : ''} />
              <div className="j13-number__id">
                <h2>
                  {open ? <bdi>{account.label}</bdi> : <button type="button" onClick={() => onSelect(account.id)}><bdi>{account.label}</bdi></button>}
                </h2>
                {open ? <PhoneCopy account={account} locale={locale} /> : phoneOf(account) ? <bdi dir="ltr">{phoneOf(account)}</bdi> : null}
              </div>
              <StatusPill status={account.status} locale={locale} />
              {accounts.length > 1 && !open ? <ChevronDown size={18} aria-hidden="true" /> : null}
            </header>
            {open ? details(account) : null}
          </section>
        );
      })}
    </div>
  );
}
