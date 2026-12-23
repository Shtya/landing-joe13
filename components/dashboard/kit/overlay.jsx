'use client';

import { CircleCheck, TriangleAlert, X } from 'lucide-react';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { t } from '../text';
import { Button, Field, Input } from './controls';

/*
 * A layer attached to a button. It uses the browser's own popover layer, so no
 * scrolling table or dialog can cut it off, and Escape or a click outside
 * closes it.
 */
export function usePopover({ align = 'start', match = false } = {}) {
  const anchor = useRef(null);
  const layer = useRef(null);
  const closedAt = useRef(0);
  const [open, setOpen] = useState(false);

  const place = useCallback(() => {
    const a = anchor.current?.getBoundingClientRect();
    const el = layer.current;
    if (!a || !el) return;
    if (match) el.style.minWidth = `${a.width}px`;
    const { offsetWidth: w, offsetHeight: h } = el;
    const rtl = getComputedStyle(anchor.current).direction === 'rtl';
    const left = (align === 'start') === rtl ? a.right - w : a.left;
    const below = window.innerHeight - a.bottom;
    el.style.left = `${Math.max(8, Math.min(left, window.innerWidth - w - 8))}px`;
    el.style.top = `${below < h + 14 && a.top > below ? Math.max(8, a.top - h - 6) : a.bottom + 6}px`;
  }, [align, match]);

  useEffect(() => {
    const el = layer.current;
    const onToggle = (e) => {
      setOpen(e.newState === 'open');
      if (e.newState === 'closed') closedAt.current = Date.now();
    };
    el.addEventListener('beforetoggle', onToggle);
    return () => el.removeEventListener('beforetoggle', onToggle);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, place]);

  const isOpen = () => layer.current.matches(':popover-open');
  const show = () => isOpen() || layer.current.showPopover();
  const hide = () => isOpen() && layer.current.hidePopover();
  // pressing the button has just closed the layer: don't open it again
  const toggle = () => (isOpen() ? hide() : Date.now() - closedAt.current > 200 && show());
  return { anchor, layer, open, show, hide, toggle, place };
}

/**
 * Actions behind a button. items: [{ label, icon, onClick | href, danger,
 * disabled }] or { node } for anything else. trigger(props) draws the button.
 */
export function Menu({ items, trigger, align = 'end', label }) {
  const { anchor, layer, open, hide, toggle } = usePopover({ align });
  const id = useId();
  useEffect(() => {
    if (open) layer.current.querySelector('[role=menuitem]')?.focus();
  }, [open, layer]);

  function onKeyDown(e) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...layer.current.querySelectorAll('[role=menuitem]:not(:disabled)')];
    all[(all.indexOf(document.activeElement) + step + all.length) % all.length]?.focus();
  }

  return (
    <>
      {trigger({ ref: anchor, onClick: toggle, 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': id })}
      <div ref={layer} id={id} popover="auto" role="menu" aria-label={label} className="dsh-pop dsh-menu" onKeyDown={onKeyDown}>
        {items.filter(Boolean).map(({ node, label: text, icon: Icon, href, onClick, danger, ...rest }, i) => {
          if (node) return <div key={i}>{node}</div>;
          const Tag = href ? (rest.hrefLang || rest.download !== undefined ? 'a' : Link) : 'button';
          return (
            <Tag
              key={i}
              role="menuitem"
              className={danger ? 'is-danger' : undefined}
              {...(href ? { href } : { type: 'button' })}
              {...rest}
              onClick={() => {
                hide();
                onClick?.();
              }}
            >
              {Icon && <Icon size={17} aria-hidden />}
              {text}
            </Tag>
          );
        })}
      </div>
    </>
  );
}

/** Open while mounted. side: a panel along the edge instead of a centred box. */
export function Dialog({ locale, title, about, onClose, side, children, actions }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={side ? 'dsh-dialog is-side' : 'dsh-dialog'}
      aria-labelledby={id}
      onCancel={(e) => {
        if (e.target !== ref.current) return; // a file picker inside was cancelled
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <div>
        <header>
          <div>
            <h2 id={id}>{title}</h2>
            {about && <div className="dsh-dim">{about}</div>}
          </div>
          <Button kind="ghost" size="small" icon={X} label={t(locale)('إغلاق', 'Close')} onClick={onClose} />
        </header>
        <div className="dsh-dialog-body">{children}</div>
        {actions && <footer>{actions}</footer>}
      </div>
    </dialog>
  );
}

/** Ask before something that cannot be taken back. `type`: text to be typed first. */
export function Confirm({ locale, title, children, action, danger, type, onConfirm, onClose }) {
  const p = t(locale);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    await onConfirm();
    onClose();
  }
  return (
    <Dialog
      locale={locale}
      title={title}
      onClose={onClose}
      actions={
        <>
          <Button kind={danger ? 'danger' : 'primary'} onClick={go} busy={busy} disabled={Boolean(type) && typed.trim() !== type}>
            {action}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      {children}
      {type && (
        <Field label={p(`اكتب «${type}» للتأكيد`, `Type “${type}” to confirm`)}>
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} dir="auto" autoComplete="off" />
        </Field>
      )}
    </Dialog>
  );
}

// ------------------------------------------------------------------ toasts

const ToastContext = createContext(() => {});
/** const toast = useToast(); toast('Saved'); toast('Not saved', 'bad') */
export const useToast = () => useContext(ToastContext);

export function Toasts({ children }) {
  const [list, setList] = useState([]);
  const layer = useRef(null);
  const toast = useCallback((text, tone = 'good') => {
    const id = Math.random();
    setList((l) => [...l.slice(-2), { id, text, tone }]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), tone === 'bad' ? 8000 : 4000);
  }, []);
  // raised again each time, so it also shows above an open dialog
  useEffect(() => {
    const el = layer.current;
    if (el.matches(':popover-open')) el.hidePopover();
    if (list.length) el.showPopover();
  }, [list]);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div ref={layer} popover="manual" className="dsh-toasts" role="status">
        {list.map((x) => (
          <p key={x.id} className={`is-${x.tone}`}>
            {x.tone === 'bad' ? <TriangleAlert size={18} aria-hidden /> : <CircleCheck size={18} aria-hidden />}
            {x.text}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
