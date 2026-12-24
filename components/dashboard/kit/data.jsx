'use client';

import { Check, ChevronLeft, ChevronRight, Copy, Info, Pause, Play, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { errorText, num, percent, t } from '../text';
import { Button } from './controls';

/** Top of every page. trail: [{ label, href }] leading to this page. */
export const PageHead = ({ locale, title, about, trail = [], badge, children }) => (
  <header className="dsh-head">
    <div>
      {trail.length > 0 && (
        <nav className="dsh-trail" aria-label={t(locale)('المسار', 'Breadcrumb')}>
          {trail.map((x) => (
            <Link key={x.href} href={x.href}>
              {x.label}
            </Link>
          ))}
        </nav>
      )}
      <h1>
        {title}
        {badge}
      </h1>
      {about && <p>{about}</p>}
    </div>
    {children && <div className="dsh-head-actions">{children}</div>}
  </header>
);

/** A titled part of a form: words at the start, fields beside them. */
export const Section = ({ title, about, children }) => (
  <section className="dsh-section">
    <header>
      <h2>{title}</h2>
      {about && <p>{about}</p>}
    </header>
    <div className="dsh-card">{children}</div>
  </section>
);

/** flush: the content (a table) runs to the edges. */
export const Card = ({ title, aside, flush, children }) => (
  <section className={flush ? 'dsh-card is-flush' : 'dsh-card'}>
    {title && (
      <header>
        <h2>{title}</h2>
        {aside}
      </header>
    )}
    {children}
  </section>
);

/** tone: good | info | warn | bad | mute. `live` makes the dot pulse. */
export const Badge = ({ tone = 'mute', live, children }) => (
  <span className={`dsh-badge is-${tone}`}>
    <i className={`dsh-dot is-${tone}${live ? ' is-live' : ''}`} />
    {children}
  </span>
);

export const Notice = ({ tone = 'info', children, action }) => (
  <div className={`dsh-notice is-${tone}`} role={tone === 'bad' ? 'alert' : undefined}>
    {tone === 'info' ? <Info size={18} aria-hidden /> : <TriangleAlert size={18} aria-hidden />}
    <div>{children}</div>
    {action}
  </div>
);

export const Problem = ({ locale, error }) => (error ? <Notice tone="bad">{errorText(locale, error)}</Notice> : null);

export const Empty = ({ title, children, action }) => (
  <div className="dsh-empty">
    <Trace items={[]} size={44} />
    <h2>{title}</h2>
    {children && <p>{children}</p>}
    {action}
  </div>
);

export const Loading = ({ locale }) => (
  <div className="dsh-loading" role="status" aria-label={t(locale)('جارٍ التحميل', 'Loading')}>
    <i />
    <i />
    <i />
  </div>
);

/*
 * The call line: one bar per customer or call, in order. The taller the bar,
 * the further that person got; its colour is the outcome's tone.
 * items: [{ tone, level: 1-5, label }]; empty places up to `size` stay flat.
 */
export function Trace({ items, size = 40, label, big }) {
  const bars = items.slice(-size);
  return (
    <div className={big ? 'dsh-trace is-big' : 'dsh-trace'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {bars.map((x, i) => (
        <i key={i} className={`is-${x.tone} l${x.level}`} title={x.label} />
      ))}
      {Array.from({ length: size - bars.length }, (_, i) => (
        <i key={`e${i}`} />
      ))}
    </div>
  );
}

/** Steps people pass through. steps: [{ label, value, of }]; `of` gives the share. */
export const Funnel = ({ steps }) => (
  <dl className="dsh-funnel">
    {steps.map((s) => (
      <div key={s.label}>
        <dt>{s.label}</dt>
        <dd>
          {num(s.value)}
          {s.of !== undefined && percent(s.value, s.of) && <small>{percent(s.value, s.of)}</small>}
        </dd>
      </div>
    ))}
  </dl>
);

/** Share per group. rows: [{ key, label, tone, n }]; onPick turns rows into filters. */
export function Bars({ rows, onPick, picked }) {
  const total = rows.reduce((sum, r) => sum + r.n, 0);
  const max = Math.max(1, ...rows.map((r) => r.n));
  const Row = onPick ? 'button' : 'div';
  return (
    <ul className="dsh-bars">
      {rows.map((r) => (
        <li key={r.key}>
          <Row {...(onPick ? { type: 'button', onClick: () => onPick(r.key), 'aria-pressed': picked === r.key } : {})}>
            <span>{r.label}</span>
            <i>
              <b className={`is-${r.tone}`} style={{ width: `${(r.n / max) * 100}%` }} />
            </i>
            <span className="dsh-num">
              {num(r.n)}
              <small>{percent(r.n, total)}</small>
            </span>
          </Row>
        </li>
      ))}
    </ul>
  );
}

const SHOWN_DAYS = 30;

/**
 * People per day in two parts, reached and not. days: [{ day: 'YYYY-MM-DD', reached, missed }],
 * oldest first; days with nobody in between are drawn empty.
 */
export function Days({ locale, days, reached, missed }) {
  const p = t(locale);
  const on = new Map(days.map((d) => [d.day, d]));
  const at = (day) => new Date(`${day}T00:00:00Z`).getTime();
  const end = at(days[days.length - 1].day);
  const from = Math.max(at(days[0].day), end - (SHOWN_DAYS - 1) * 86400000);
  const shown = [];
  for (let time = from; time <= end; time += 86400000) {
    const day = new Date(time).toISOString().slice(0, 10);
    shown.push(on.get(day) || { day, reached: 0, missed: 0 });
  }
  const max = Math.max(1, ...shown.map((d) => d.reached + d.missed));
  const name = (day) => new Date(at(day)).toLocaleDateString(locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
  const step = Math.ceil(shown.length / 8); // names that fit under the columns
  return (
    <figure className="dsh-days">
      <figcaption>
        <span className="is-info"><i className="dsh-dot" />{reached}</span>
        <span className="is-bad"><i className="dsh-dot" />{missed}</span>
        {from > at(days[0].day) && <small>{p('آخر 30 يومًا', 'Last 30 days')}</small>}
        <small>{p('أكثر يوم:', 'Busiest day:')} {num(max)}</small>
      </figcaption>
      <ol>
        {shown.map((d, i) => (
          <li key={d.day} tabIndex={0} aria-label={`${name(d.day)}: ${reached} ${num(d.reached)}, ${missed} ${num(d.missed)}`}>
            <div aria-hidden>
              {d.missed > 0 && <i className="is-bad" style={{ height: `${(d.missed / max) * 100}%` }} />}
              {d.reached > 0 && <i className="is-info" style={{ height: `${(d.reached / max) * 100}%` }} />}
            </div>
            <span aria-hidden>{i % step === 0 ? name(d.day) : ''}</span>
            <b aria-hidden>
              {name(d.day)}
              <small>{reached} {num(d.reached)}</small>
              <small>{missed} {num(d.missed)}</small>
            </b>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/**
 * The table used everywhere; on phones each row becomes a small card.
 * columns: [{ key, label, cell(row), num, wide, end }]; the first is the title.
 * onRow(row) opens a row, unless canOpen(row) says there is nothing to open.
 */
export const Table = ({ columns, rows, rowKey = (r) => r.id, onRow, canOpen = () => true, empty }) =>
  rows.length ? (
    <div className="dsh-scroll">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.end ? 'is-end' : undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const opens = onRow && canOpen(r);
            return (
              <tr key={rowKey(r)} className={opens ? 'is-open' : undefined} onClick={opens ? (e) => !e.target.closest('a,button,[popover]') && onRow(r) : undefined}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label || undefined} className={[c.num && 'is-num', c.wide && 'is-wide', c.end && 'is-end'].filter(Boolean).join(' ') || undefined}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="dsh-none">{empty}</p>
  );

/** Title cell: a name that opens the row, with one quiet line under it. */
export const Title = ({ href, onClick, sub, children }) => (
  <span className="dsh-title">
    {href && <Link href={href}>{children}</Link>}
    {onClick && (
      <button type="button" onClick={onClick}>
        {children}
      </button>
    )}
    {!href && !onClick && <b>{children}</b>}
    {sub && <small>{sub}</small>}
  </span>
);

export function Pager({ locale, page, setPage, found, size }) {
  const p = t(locale);
  if (found <= size) return null;
  const [Prev, Next] = locale === 'ar' ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];
  return (
    <nav className="dsh-pager" aria-label={p('الصفحات', 'Pages')}>
      <span>
        {num(page * size + 1)} {p('إلى', 'to')} {num(Math.min(found, (page + 1) * size))} {p('من', 'of')} {num(found)}
      </span>
      <Button kind="quiet" size="small" icon={Prev} label={p('السابق', 'Previous')} disabled={!page} onClick={() => setPage(page - 1)} />
      <Button kind="quiet" size="small" icon={Next} label={p('التالي', 'Next')} disabled={(page + 1) * size >= found} onClick={() => setPage(page + 1)} />
    </nav>
  );
}

/** Something to copy into a file or another system. */
export function Code({ locale, children }) {
  const p = t(locale);
  const [done, setDone] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText([].concat(children).join('')).then(
      () => {
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      },
      () => {},
    );
  return (
    <div className="dsh-code" dir="ltr">
      <code>{children}</code>
      <Button kind="ghost" size="small" icon={done ? Check : Copy} label={done ? p('تم النسخ', 'Copied') : p('نسخ', 'Copy')} onClick={copy} />
    </div>
  );
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function Player({ locale, src }) {
  const p = t(locale);
  const audio = useRef(null);
  const [{ playing, at, total }, setState] = useState({ playing: false, at: 0, total: 0 });
  const merge = (next) => setState((s) => ({ ...s, ...next }));
  return (
    <div className="dsh-player" dir="ltr">
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => merge({ playing: true })}
        onPause={() => merge({ playing: false })}
        onTimeUpdate={(e) => merge({ at: e.target.currentTime })}
        onDurationChange={(e) => merge({ total: Number.isFinite(e.target.duration) ? e.target.duration : 0 })}
      />
      <Button size="small" icon={playing ? Pause : Play} label={playing ? p('إيقاف', 'Pause') : p('تشغيل', 'Play')} onClick={() => (playing ? audio.current.pause() : audio.current.play().catch(() => {}))} />
      <input
        type="range"
        min={0}
        max={total || 1}
        step={0.1}
        value={at}
        disabled={!total}
        style={{ '--at': `${total ? (at / total) * 100 : 0}%` }}
        aria-label={p('موضع التشغيل', 'Position')}
        onChange={(e) => {
          audio.current.currentTime = Number(e.target.value);
        }}
      />
      <span className="dsh-num">
        {clock(at)}
        {total > 0 && ` / ${clock(total)}`}
      </span>
    </div>
  );
}
