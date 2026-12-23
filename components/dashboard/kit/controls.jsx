'use client';

import { Eye, EyeOff, Minus, Plus, Search, X } from 'lucide-react';
import Link from 'next/link';
import { createContext, forwardRef, useContext, useId, useRef, useState } from 'react';
import { t } from '../text';

const cx = (...names) => names.filter(Boolean).join(' ');

/** kind: primary | quiet | ghost | danger. An icon alone needs `label`. */
export const Button = forwardRef(function Button({ kind = 'primary', size, icon: Icon, label, busy, href, className, children, ...rest }, ref) {
  const props = {
    ref,
    className: cx('dsh-btn', `is-${kind}`, size && `is-${size}`, !children && 'is-icon', className),
    ...(label ? { 'aria-label': label, title: label } : {}),
    ...rest,
  };
  const inside = (
    <>
      {busy ? <i className="dsh-spin" aria-hidden /> : Icon && <Icon size={size === 'small' ? 16 : 18} aria-hidden />}
      {children && <span>{children}</span>}
    </>
  );
  if (href) {
    const Tag = rest.download !== undefined ? 'a' : Link; // a file is not a page
    return (
      <Tag href={href} {...props}>
        {inside}
      </Tag>
    );
  }
  return (
    <button type="button" {...props} disabled={rest.disabled || busy} aria-busy={busy || undefined}>
      {inside}
    </button>
  );
});

// ------------------------------------------------------------------ fields

const FieldContext = createContext({});
/** Ids that tie a control to its label and hint. */
export const useField = () => useContext(FieldContext);

export function Field({ label, hint, aside, children }) {
  const id = useId();
  const ids = { id, labelId: `${id}l`, hintId: hint ? `${id}h` : undefined };
  return (
    <div className="dsh-field">
      <div className="dsh-field-top">
        <label htmlFor={id} id={ids.labelId}>
          {label}
        </label>
        {aside}
      </div>
      <FieldContext.Provider value={ids}>{children}</FieldContext.Provider>
      {hint && <p id={ids.hintId}>{hint}</p>}
    </div>
  );
}

export const Input = forwardRef(function Input({ className, ...rest }, ref) {
  const { id, hintId } = useField();
  return <input ref={ref} id={id} aria-describedby={hintId} className={cx('dsh-input', className)} {...rest} />;
});

export const Textarea = forwardRef(function Textarea({ className, ...rest }, ref) {
  const { id, hintId } = useField();
  return <textarea ref={ref} id={id} aria-describedby={hintId} className={cx('dsh-input', className)} {...rest} />;
});

export function SearchInput({ locale, value, onChange, placeholder }) {
  const ref = useRef(null);
  return (
    <div className="dsh-affix is-search">
      <Search size={17} aria-hidden />
      <input ref={ref} type="text" inputMode="search" className="dsh-input" value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button
          type="button"
          aria-label={t(locale)('مسح البحث', 'Clear search')}
          onClick={() => {
            onChange('');
            ref.current.focus();
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function PasswordInput({ locale, ...rest }) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="dsh-affix is-password" dir="ltr">
      <Input type={shown ? 'text' : 'password'} {...rest} />
      <button type="button" aria-pressed={shown} aria-label={t(locale)('إظهار كلمة المرور', 'Show password')} onClick={() => setShown(!shown)}>
        <Icon size={17} />
      </button>
    </div>
  );
}

/** A small whole number with − and +. The value may be '' while typing. */
export function NumberInput({ locale, value, onChange, min, max, unit, by: jump = 1 }) {
  const p = t(locale);
  const { id, hintId } = useField();
  const step = (by) => onChange(Math.min(max, Math.max(min, (Number(value) || 0) + by)));
  return (
    <div className="dsh-number">
      <button type="button" onClick={() => step(-jump)} disabled={value !== '' && value <= min} aria-label={p('أقل', 'Less')}>
        <Minus size={16} />
      </button>
      <span>
        <input id={id} aria-describedby={hintId} type="number" min={min} max={max} style={{ width: `${String(max).length + 1}ch` }} required value={value} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
        {unit && <small>{unit}</small>}
      </span>
      <button type="button" onClick={() => step(jump)} disabled={value >= max} aria-label={p('أكثر', 'More')}>
        <Plus size={16} />
      </button>
    </div>
  );
}

export const Switch = ({ checked, onChange, label, hint }) => (
  <label className="dsh-switch">
    <span>
      {label}
      {hint && <small>{hint}</small>}
    </span>
    <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </label>
);

/** One of a few options that need explaining. options: [{ value, label, about, icon }] */
export function Choice({ label, value, onChange, options }) {
  const name = useId();
  return (
    <fieldset className="dsh-choice">
      <legend>{label}</legend>
      <div>
        {options.map(({ icon: Icon, ...o }) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            {Icon && <Icon size={20} aria-hidden />}
            <span>
              <b>{o.label}</b>
              {o.about}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Several of a few short options, at least one. value: indexes of the chosen. */
export const Chips = ({ label, options, value, onChange }) => (
  <fieldset className="dsh-chips">
    <legend>{label}</legend>
    <div>
      {options.map((name, i) => {
        const on = value.includes(i);
        return (
          <label key={name}>
            <input type="checkbox" checked={on} disabled={on && value.length === 1} onChange={() => onChange(on ? value.filter((v) => v !== i) : [...value, i].sort())} />
            <span>{name}</span>
          </label>
        );
      })}
    </div>
  </fieldset>
);
