'use client';

import { useEffect, useRef, useState } from 'react';
import Glyph from '../Glyph';

/*
 * One line of chips that never wraps, so every card keeps the same rhythm no
 * matter how many chips it has. When they don't fit:
 *   - the line fades out at the inline end (CSS mask, data-more)
 *   - hovering the card glides the line to the end and back on leave
 *   - the arrow button pages through it on touch screens (and when focused
 *     from the keyboard); at the end it returns to the start
 *   - the track itself is focusable, so arrow keys scroll it
 *   - it can also be swiped or scrolled natively
 * RTL aware (scrollLeft runs negative in Chrome/Firefox for dir="rtl").
 */
export default function ChipRail({ items, label, moreLabel }) {
  const railRef = useRef(null);
  const [overflow, setOverflow] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    const measure = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      setOverflow(max > 2);
      setAtEnd(max > 2 && Math.abs(rail.scrollLeft) >= max - 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(rail);
    rail.addEventListener('scroll', measure, { passive: true });

    // Glide to the end while the card is hovered (fine pointers only).
    const card = rail.closest('.j13-svc');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const sign = getComputedStyle(rail).direction === 'rtl' ? -1 : 1;
    const onEnter = () => rail.scrollTo({ left: sign * (rail.scrollWidth - rail.clientWidth), behavior });
    const onLeave = () => rail.scrollTo({ left: 0, behavior });
    if (card && fine) {
      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mouseleave', onLeave);
    }
    return () => {
      ro.disconnect();
      rail.removeEventListener('scroll', measure);
      if (card && fine) {
        card.removeEventListener('mouseenter', onEnter);
        card.removeEventListener('mouseleave', onLeave);
      }
    };
  }, []);

  const page = () => {
    const rail = railRef.current;
    if (!rail) return;
    const sign = getComputedStyle(rail).direction === 'rtl' ? -1 : 1;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (atEnd) rail.scrollTo({ left: 0, behavior });
    else rail.scrollBy({ left: sign * rail.clientWidth * 0.7, behavior });
  };

  return (
    <div className="j13-chiprail" data-more={overflow && !atEnd ? '' : undefined}>
      <ul ref={railRef} className="j13-chips j13-svc__chips j13-chiprail__track" aria-label={label} tabIndex={overflow ? 0 : undefined}>
        {items.map((tag) => (
          <li key={tag} className="j13-chip">
            {tag}
          </li>
        ))}
      </ul>
      {overflow ? (
        <button type="button" className={`j13-chiprail__btn${atEnd ? ' is-back' : ''}`} onClick={page} aria-label={moreLabel}>
          <Glyph name="arrow" size={14} flip />
        </button>
      ) : null}
    </div>
  );
}
