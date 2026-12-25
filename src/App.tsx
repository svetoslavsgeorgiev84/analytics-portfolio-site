import { useEffect, useState } from 'react';
import { siteConfig } from './config';
import { content, type Locale } from './content';
import { DemoMockup } from './components/DemoMockups';

const STORAGE_KEY = 'site-locale';

function getInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'bg') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return 'en';
}

export function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);

  const t = content[locale];
  const mailtoHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
    siteConfig.emailSubject[locale],
  )}`;
  const legalNote = siteConfig.legalNote[locale].trim();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.meta.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', t.meta.description);
    }
  }, [locale, t.meta.title, t.meta.description]);

  const handleLocaleChange = (next: Locale) => {
    setLocale(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors.
    }
  };

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            {t.brandName}
          </a>

          <nav className="site-nav" aria-label={t.nav.label}>
            <a href="#process">{t.nav.process}</a>
            <a href="#demo">{t.nav.demo}</a>
            <a href="#approach">{t.nav.approach}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>

          <div
            className="lang-switch"
            role="group"
            aria-label={t.nav.langSwitchLabel}
          >
            <button
              type="button"
              className={locale === 'en' ? 'lang-btn is-active' : 'lang-btn'}
              aria-pressed={locale === 'en'}
              onClick={() => handleLocaleChange('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={locale === 'bg' ? 'lang-btn is-active' : 'lang-btn'}
              aria-pressed={locale === 'bg'}
              onClick={() => handleLocaleChange('bg')}
            >
              BG
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Section 1: Hero */}
        <section id="top" className="section hero">
          <div className="container">
            <div className="hero-meta">
              <span className="eyebrow">{t.hero.eyebrow}</span>
              <span className="status-badge">
                <span className="status-dot" aria-hidden="true" />
                {siteConfig.availabilityBadge[locale]}
              </span>
            </div>
            <h1 className="hero-title">{t.hero.headline}</h1>
            <p className="hero-subtitle">{t.hero.subtitle}</p>
            <div className="hero-actions">
              <a className="btn-primary" href="#contact">
                {t.hero.cta}
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: Problems */}
        <section id="problems" className="section section-alt">
          <div className="container">
            <h2 className="section-title">{t.problems.title}</h2>
            <div className="grid-3">
              {t.problems.items.map((item) => (
                <article key={item.title} className="card">
                  <h3 className="card-title">{item.title}</h3>
                  <p className="card-text">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: How it works */}
        <section id="process" className="section">
          <div className="container">
            <h2 className="section-title">{t.process.title}</h2>
            <p className="section-lead">{t.process.subtitle}</p>
            <ol className="arch-diagram" aria-label={t.process.diagramLabel}>
              <li className="arch-level">
                <ul className="arch-row-3">
                  {t.process.sources.map((label) => (
                    <li key={label} className="arch-node">
                      <span className="arch-node-label">{label}</span>
                    </li>
                  ))}
                </ul>
              </li>

              <li className="arch-level">
                <div className="arch-conn arch-conn-merge" aria-hidden="true" />
                <div className="arch-node arch-node-single">
                  <h3 className="arch-node-title">{t.process.processing.title}</h3>
                  <p className="arch-node-text">{t.process.processing.text}</p>
                </div>
              </li>

              <li className="arch-level">
                <div className="arch-conn arch-conn-arrow" aria-hidden="true" />
                <div className="arch-node arch-node-single arch-node-core">
                  <h3 className="arch-node-title">{t.process.system.title}</h3>
                  <p className="arch-node-text">{t.process.system.text}</p>
                </div>
              </li>

              <li className="arch-level">
                <div className="arch-conn arch-conn-split" aria-hidden="true" />
                <ul className="arch-row-3">
                  {t.process.outputs.map((label) => (
                    <li key={label} className="arch-node">
                      <span className="arch-node-label">{label}</span>
                    </li>
                  ))}
                </ul>
              </li>

              <li className="arch-level">
                <div className="arch-conn arch-conn-merge" aria-hidden="true" />
                <div className="arch-node arch-node-single arch-node-outcome">
                  <h3 className="arch-node-title">{t.process.outcome}</h3>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* Section 4: DieCut Stats Demo */}
        <section id="demo" className="section section-alt">
          <div className="container">
            <span className="demo-badge">{t.demo.badge}</span>
            <h2 className="section-title">{t.demo.title}</h2>
            <p className="section-lead">{t.demo.originNote}</p>

            <div className="demo-summary">
              {t.demo.summary.map((block) => (
                <article key={block.title} className="summary-item">
                  <h3 className="summary-title">{block.title}</h3>
                  <p className="card-text">{block.text}</p>
                </article>
              ))}
            </div>

            <div className="demo-grid">
              {siteConfig.demoShots.map((shot) => {
                const imgSrc = shot.imageSrc.trim();
                return (
                  <figure key={shot.id} className="demo-card">
                    <div className="demo-frame">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={shot.alt[locale]}
                          loading="lazy"
                          className="demo-img"
                        />
                      ) : (
                        <DemoMockup variant={shot.id} locale={locale} />
                      )}
                    </div>
                    <figcaption className="demo-caption">
                      {shot.caption[locale]}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 5: About & working approach */}
        <section id="approach" className="section">
          <div className="container">
            <h2 className="section-title">{t.approach.title}</h2>
            <p className="prose-lead">{t.approach.profileText}</p>

            <h3 className="subsection-title">{t.approach.phasesTitle}</h3>
            <div className="grid-2 phases-grid">
              {t.approach.phases.map((phase) => (
                <article key={phase.title} className="card card-flat">
                  <h4 className="card-title">{phase.title}</h4>
                  <p className="card-text">{phase.text}</p>
                </article>
              ))}
            </div>

            <div className="grid-2 info-grid">
              <article className="info-block">
                <h3 className="card-title">{t.approach.capacityTitle}</h3>
                <p className="card-text">{t.approach.capacityText}</p>
              </article>
              <article className="info-block">
                <h3 className="card-title">{t.approach.ipTitle}</h3>
                <p className="card-text">{t.approach.ipText}</p>
              </article>
            </div>

            <article className="privacy-box">
              <h3 className="card-title">{t.approach.privacyTitle}</h3>
              <p className="card-text">{t.approach.privacyText}</p>
            </article>
          </div>
        </section>

        {/* Section 6: Stages, availability & contact */}
        <section id="contact" className="section section-alt">
          <div className="container">
            <h2 className="section-title">{t.contact.title}</h2>

            <div className="grid-3 stages-grid">
              {t.contact.stages.map((stage) => (
                <article key={stage.title} className="card">
                  <h3 className="card-title">{stage.title}</h3>
                  <p className="card-text">{stage.text}</p>
                </article>
              ))}
            </div>

            <div className="contact-panel">
              <div className="contact-status">
                <span className="status-badge">
                  <span className="status-dot" aria-hidden="true" />
                  {siteConfig.availabilityDetail[locale]}
                </span>
                <p className="employment-notice">{t.contact.employmentNotice}</p>
                <p className="card-text">{t.contact.directNote}</p>
              </div>

              <div className="contact-channels">
                <div className="channel-row">
                  <span className="channel-label">{t.contact.emailLabel}</span>
                  <a className="channel-value" href={mailtoHref}>
                    {siteConfig.email}
                  </a>
                </div>

                <div className="channel-row channel-divider">
                  <span className="channel-label">{t.contact.linkedInLabel}</span>
                  <a
                    className="channel-link"
                    href={siteConfig.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.contact.openLinkedIn} →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>{t.footer}</p>
          {legalNote ? <p className="footer-legal">{legalNote}</p> : null}
        </div>
      </footer>
    </>
  );
}
