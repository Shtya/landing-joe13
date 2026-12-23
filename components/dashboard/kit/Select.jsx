'use client';

import { Check, ChevronDown, Search } from 'lucide-react';
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { t } from '../text';
import { useField } from './controls';
import { usePopover } from './overlay';

/** Loose Arabic matching: hamza forms, taa marbuta and vowel marks don't matter. */
const clean = (s) => String(s).toLowerCase().replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/**
 * The dropdown used everywhere instead of the browser's own. A search box
 * appears by itself on long lists. trigger(props, current) draws another button.
 * options: [{ value, label, about, tone, group }]
 */
export function Select({ locale, value, onChange, options, label, placeholder, className = '', trigger }) {
  const p = t(locale);
  const field = useField();
  const own = useId();
  const id = field.id || own;
  const { anchor, layer, open, show, hide, toggle, place } = usePopover({ match: true });
  const [term, setTerm] = useState('');
  const [at, setAt] = useState(0);
  const search = useRef(null);
  const typed = useRef({ text: '', when: 0 });

  const long = options.length > 9;
  const shown = term ? options.filter((o) => clean(`${o.label} ${o.about || ''}`).includes(clean(term))) : options;
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    setTerm('');
    setAt(Math.max(0, options.findIndex((o) => o.value === value)));
    // the layer is painted after this event; focus once it is
    requestAnimationFrame(() => search.current?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens
  }, [open]);
  useEffect(() => {
    if (open) layer.current.querySelector('[data-at="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at, open, layer]);
  useEffect(() => {
    if (open) place(); // the list got shorter or longer
  }, [term, open, place]);

  const pick = (option) => {
    hide();
    anchor.current.focus();
    if (option && option.value !== value) onChange(option.value);
  };

  function onKeyDown(e) {
    const inSearch = e.target === search.current;
    const move = { ArrowDown: at + 1, ArrowUp: at - 1, ...(inSearch ? {} : { Home: 0, End: shown.length - 1 }) }[e.key];
    if (move !== undefined) {
      e.preventDefault();
      if (!open) show();
      else setAt(Math.max(0, Math.min(shown.length - 1, move)));
    } else if (e.key === 'Enter' || (e.key === ' ' && !inSearch)) {
      e.preventDefault();
      if (open) pick(shown[at]);
      else show();
    } else if (e.key === 'Tab' && open) {
      hide();
    } else if (!inSearch && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      // typing jumps to the first match
      const now = Date.now();
      typed.current = { text: (now - typed.current.when < 700 ? typed.current.text : '') + e.key, when: now };
      const found = options.findIndex((o) => clean(o.label).startsWith(clean(typed.current.text)));
      if (found < 0) return;
      if (open) setAt(found);
      else onChange(options[found].value);
    }
  }

  const combo = {
    role: 'combobox',
    'aria-haspopup': 'listbox',
    'aria-expanded': open,
    'aria-controls': `${id}list`,
    'aria-activedescendant': open && shown[at] ? `${id}o${at}` : undefined,
  };
  const button = {
    ...combo,
    ref: anchor,
    id,
    type: 'button',
    onClick: toggle,
    onKeyDown,
    'aria-describedby': field.hintId,
    ...(field.labelId ? { 'aria-labelledby': `${field.labelId} ${id}` } : { 'aria-label': `${label}: ${current?.label || placeholder || ''}` }),
  };

  return (
    <>
      {trigger ? (
        trigger(button, current)
      ) : (
        <button {...button} className={`dsh-input dsh-select ${className}`}>
          {current?.tone && <i className={`dsh-dot is-${current.tone}`} />}
          <span className={current ? undefined : 'dsh-dim'}>{current?.label || placeholder}</span>
          <ChevronDown size={17} aria-hidden />
        </button>
      )}
      <div ref={layer} popover="auto" className="dsh-pop dsh-list">
        {long && (
          <div className="dsh-list-search">
            <Search size={16} aria-hidden />
            <input
              ref={search}
              value={term}
              placeholder={p('بحث', 'Search')}
              aria-label={p('بحث', 'Search')}
              {...combo}
              onKeyDown={onKeyDown}
              onChange={(e) => {
                setTerm(e.target.value);
                setAt(0);
              }}
            />
          </div>
        )}
        <ul role="listbox" id={`${id}list`} aria-label={label || placeholder}>
          {shown.map((o, i) => (
            <Fragment key={o.value}>
              {o.group && o.group !== shown[i - 1]?.group && (
                <li role="presentation" className="dsh-list-group">
                  {o.group}
                </li>
              )}
              <li
                id={`${id}o${i}`}
                role="option"
                aria-selected={o.value === value}
                data-at={i === at}
                onMouseMove={() => setAt(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
              >
                {o.tone && <i className={`dsh-dot is-${o.tone}`} />}
                <span>
                  {o.label}
                  {o.about && <small>{o.about}</small>}
                </span>
                {o.value === value && <Check size={16} aria-hidden />}
              </li>
            </Fragment>
          ))}
          {!shown.length && (
            <li role="presentation" className="dsh-list-group">
              {p('لا توجد نتيجة', 'No match')}
            </li>
          )}
        </ul>
      </div>
    </>
  );
}
