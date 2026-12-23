'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import Button from '../ui/Button';
import Tiers from '../ui/Tiers';
import SectionHead from '../ui/SectionHead';
import Icon3D from '../Icon3D';
import { gsap } from '../motion';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/*
 * Work as a horizontal journey. On desktop the case track pins and vertical
 * scroll drives it sideways (leftward in English, rightward in Arabic); each
 * image drifts inside its frame for depth, and a bar tracks progress.
 * Below 1024px, or with reduced motion, it is a native swipe carousel with
 * scroll-snap — no pinning.
 *
 * Items are our products and client projects (work.js). Each card shows a
 * screenshot (or the project's 3D icon on a glow), opens its detail page at
 * /[locale]/work/[slug], and links to the live site when there is one.
 */
export default function Work({ copy, index, headingId, isArabic }) {
  const w = copy.work;
  const items = w.items;
  const pinRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);

  useIsoLayoutEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!pin || !track || !viewport) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const sign = isArabic ? 1 : -1;
      const move = gsap.to(track, {
        x: () => sign * distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'center center',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => gsap.set(barRef.current, { scaleX: self.progress }),
        },
      });
      // Only the blurred backdrop drifts: the screenshot itself stays whole and
      // still (tall ones scroll vertically on hover instead).
      track.querySelectorAll('.j13-case__bg').forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -6 * sign },
          { xPercent: 6 * sign, ease: 'none', scrollTrigger: { trigger: img.closest('.j13-case'), containerAnimation: move, start: 'left right', end: 'right left', scrub: true } },
        );
      });
    });
    // native carousel: the bar follows the swipe
    const onScroll = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      if (max > 0) gsap.set(barRef.current, { scaleX: Math.abs(viewport.scrollLeft) / max });
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      viewport.removeEventListener('scroll', onScroll);
      mm.revert();
    };
  }, [isArabic]);

  return (
    <div className="j13-work">
      <div className="j13-container">
        <SectionHead index={index} id={headingId} eyebrow={w.eyebrow} title={w.title} lead={w.lead} align="split">
          <p className="j13-hint">
            <span className="j13-hint__arrow" aria-hidden="true" />
            <span className="j13-hint__wide">{w.hint}</span>
            <span className="j13-hint__narrow">{w.hintTouch}</span>
          </p>
        </SectionHead>
      </div>

      <div ref={pinRef} className="j13-work__pin">
        <div ref={viewportRef} className="j13-work__viewport">
          <ol ref={trackRef} className="j13-work__track">
            {items.map((it, i) => (
              <li key={it.slug} className="j13-case">
                <article className={`j13-glass j13-case__card${it.cover ? '' : ' is-art'}`} aria-labelledby={`case-${it.slug}`}>
                  {/* The whole screenshot is always in view. A wide one sits on a blurred
                      copy of itself; a full-page one fills the width and scrolls from top
                      to bottom while the card is hovered. */}
                  <a
                    className={`j13-case__media${it.full ? ' is-tall' : it.cover ? ' is-fit' : ''}`}
                    href={`/${copy.locale}/work/${it.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    style={it.full ? { '--scroll-dur': `${Math.max(3, Math.round(it.full.height / it.full.width * 2.4))}s` } : undefined}
                  >
                    {it.full ? (
                      <Image className="j13-case__img" src={it.full.src} alt="" fill quality={85} sizes="(max-width: 1023px) 86vw, 46vw" />
                    ) : it.cover ? (
                      <>
                        <Image className="j13-case__bg" src={it.cover} alt="" fill quality={40} sizes="20vw" />
                        <Image className="j13-case__img" src={it.cover} alt="" fill quality={85} sizes="(max-width: 1023px) 86vw, 46vw" />
                      </>
                    ) : (
                      <span className="j13-case__art">
                        <Icon3D name={it.icon} size={168} />
                      </span>
                    )}
                    <span className="j13-case__num">
                      {String(i + 1).padStart(2, '0')}
                      <small>/{String(items.length).padStart(2, '0')}</small>
                    </span>
                  </a>
                  <div className="j13-case__body">
                    <p className="j13-case__sector">
                      <span className={`j13-case__kind j13-case__kind--${it.kind}`}>{w.kinds[it.kind]}</span>
                      {it.tag}
                    </p>
                    <h3 id={`case-${it.slug}`} className="j13-h3">
                      <a href={`/${copy.locale}/work/${it.slug}`} className="j13-case__link">
                        {it.name}
                      </a>
                    </h3>
                    <p className="j13-case__summary">{it.summary}</p>
                    {it.pricing ? <Tiers pricing={it.pricing} name={it.name} /> : null}
                    <div className="j13-case__foot">
                      <ul className="j13-chips" aria-label={w.stack}>
                        {it.stack.map((t) => (
                          <li key={t} className="j13-chip">
                            {t}
                          </li>
                        ))}
                      </ul>
                      <div className="j13-case__actions">
                        <Button href={`/${copy.locale}/work/${it.slug}`} size="sm">
                          {w.view}
                        </Button>
                        {it.url ? (
                          <Button href={it.url} target="_blank" rel="noopener" variant="secondary" size="sm" arrow={false}>
                            {w.visit}
                            <span className="j13-sr"> ({w.opensNew})</span>
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
        <div className="j13-container">
          <div className="j13-work__progress" aria-hidden="true">
            <i ref={barRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
