import Image from 'next/image';
import Button from './ui/Button';
import Logo from './ui/Logo';
import Tiers from './ui/Tiers';
import Icon3D from './Icon3D';

/*
 * One project's page (/[locale]/work/[slug]): what it is, the screenshots,
 * what it does and what it runs on, then a way to start a similar project.
 * Server-rendered and static — no motion system needed, so it is fast and
 * fully readable by search engines. Styles: .j13-wd* in redesign.css.
 */
export default function WorkDetail({ item, more, copy, locale, labels }) {
  const other = locale === 'ar' ? 'en' : 'ar';
  const home = `/${locale}`;
  return (
    <div className="j13 j13-wd" dir={copy.dir} lang={locale}>
      <div className="j13-backdrop" aria-hidden="true">
        <div className="j13-orbs">
          <i />
          <i />
          <i />
        </div>
        <div className="j13-grid" />
        <div className="j13-noise" />
      </div>

      <header className="j13-wd__bar">
        <div className="j13-container j13-wd__bar-inner">
          <a href={home} aria-label={copy.brand}>
            <Logo priority />
          </a>
          <nav className="j13-wd__nav" aria-label={labels.nav}>
            <a href={`${home}#work`} className="j13-navlink">
              {labels.allWork}
            </a>
            <a href={`/${other}/work/${item.slug}`} className="j13-navlink" hrefLang={other} lang={other}>
              {copy.ui.language}
            </a>
          </nav>
        </div>
      </header>

      <main id="main" className="j13-wd__main">
        <section className="j13-container j13-wd__hero" aria-labelledby="wd-title">
          <nav aria-label={labels.breadcrumb} className="j13-wd__crumbs">
            <a href={home}>{copy.brand}</a>
            <span aria-hidden="true">/</span>
            <a href={`${home}#work`}>{labels.allWork}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{item.name}</span>
          </nav>
          <p className="j13-case__sector">
            <span className={`j13-case__kind j13-case__kind--${item.kind}`}>{labels.kinds[item.kind]}</span>
            {item.tag}
          </p>
          {item.logo ? (
            <span className="j13-logo j13-wd__logo">
              <Image className="j13-logo__on-dark" src={item.logo.dark} alt="" width={690} height={900} sizes="64px" />
              <Image className="j13-logo__on-light" src={item.logo.light} alt="" width={690} height={900} sizes="64px" />
            </span>
          ) : null}
          <h1 id="wd-title" className="j13-wd__title">
            {item.name}
          </h1>
          <p className="j13-lead j13-wd__lead">{item.summary}</p>
          <div className="j13-wd__actions">
            {item.url ? (
              <Button href={item.url} target="_blank" rel="noopener" size="lg">
                {labels.visit}
                <span className="j13-sr"> ({labels.opensNew})</span>
              </Button>
            ) : null}
            <Button href={`${home}#contact`} variant={item.url ? 'secondary' : 'primary'} size="lg">
              {item.pricing ? labels.order : labels.cta}
            </Button>
          </div>
        </section>

        <section className="j13-container" aria-label={labels.screens}>
          <figure className="j13-glass j13-wd__cover">
            {item.cover ? (
              <Image src={item.cover} alt={`${item.name} — ${item.tag}`} width={1440} height={900} sizes="(max-width: 1240px) 94vw, 1200px" priority />
            ) : (
              <span className="j13-case__art j13-wd__art">
                <Icon3D name={item.icon} size={220} alt={item.name} />
              </span>
            )}
          </figure>
        </section>

        {item.pricing ? (
          <section className="j13-container" aria-labelledby="wd-pricing">
            <h2 id="wd-pricing" className="j13-h3 j13-wd__section-title">
              {item.pricing.title}
            </h2>
            <Tiers pricing={item.pricing} name={item.name} big />
            {item.pricing.url ? (
              <a href={item.pricing.url} target="_blank" rel="noopener" className="j13-navlink j13-tiers__more">
                {labels.pricing}
                <span className="j13-sr"> ({labels.opensNew})</span>
              </a>
            ) : null}
          </section>
        ) : null}

        <section className="j13-container j13-wd__grid" aria-labelledby="wd-about">
          <div className="j13-wd__about">
            <h2 id="wd-about" className="j13-h3">
              {labels.about}
            </h2>
            {item.about.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <aside className="j13-glass j13-wd__facts" aria-label={labels.facts}>
            <h2 className="j13-wd__facts-title">{labels.features}</h2>
            <ul className="j13-wd__features">
              {item.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <h2 className="j13-wd__facts-title">{labels.stack}</h2>
            <ul className="j13-chips">
              {item.stack.map((t) => (
                <li key={t} className="j13-chip">
                  {t}
                </li>
              ))}
            </ul>
          </aside>
        </section>

        {item.gallery?.length ? (
          <section className="j13-container" aria-labelledby="wd-gallery">
            <h2 id="wd-gallery" className="j13-h3 j13-wd__section-title">
              {labels.screens}
            </h2>
            <div className="j13-wd__gallery">
              {item.gallery.map((src, i) => (
                <figure key={src} className="j13-glass j13-wd__shot">
                  <Image src={src} alt={`${item.name} — ${labels.screen} ${i + 1}`} width={1440} height={900} sizes="(max-width: 767px) 94vw, 46vw" />
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        <section className="j13-container" aria-labelledby="wd-more">
          <h2 id="wd-more" className="j13-h3 j13-wd__section-title">
            {labels.more}
          </h2>
          <ul className="j13-wd__more">
            {more.map((m) => (
              <li key={m.slug}>
                <a href={`/${locale}/work/${m.slug}`} className="j13-glass j13-wd__card">
                  <span className="j13-wd__card-media">
                    {m.cover ? (
                      <Image src={m.cover} alt="" width={1440} height={900} sizes="(max-width: 767px) 94vw, 30vw" />
                    ) : (
                      <span className="j13-case__art">
                        <Icon3D name={m.icon} size={96} />
                      </span>
                    )}
                  </span>
                  <span className="j13-wd__card-body">
                    <small>{m.tag}</small>
                    <strong>{m.name}</strong>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="j13-wd__foot">
        <div className="j13-container j13-wd__foot-inner">
          <p>{copy.footer.copyright}</p>
          <a href={`${home}#contact`} className="j13-navlink">
            {labels.cta}
          </a>
        </div>
      </footer>
    </div>
  );
}
