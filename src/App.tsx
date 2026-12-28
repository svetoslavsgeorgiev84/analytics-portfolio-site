import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siteConfig } from './config';
import { content, type HighlightedSegments, type Locale } from './content';
import { DemoPanel } from './components/DemoPanel';
import { PrivacyDialog } from './components/PrivacyDialog';
import {
  IconExternalLink,
  IconLayers,
  IconMail,
  IconShield,
  IconTable,
  IconTrendingUp,
} from './components/Icons';

const STORAGE_KEY = 'site-locale';
const SECTION_IDS = new Set(['main', 'top', 'problems', 'process', 'demo', 'approach', 'contact']);
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

interface NavigationEntry {
  key: string;
  id: string;
}

interface DocumentNavigation extends EventTarget {
  currentEntry: NavigationEntry | null;
  entries(): NavigationEntry[];
}

interface EntryGeometry {
  width: number;
  height: number;
  maxY: number;
  reference: number;
  top: number;
  bottom: number;
  covered: number;
  fontSize: string;
  lang: string;
}

interface EntryPosition {
  geometry: EntryGeometry;
  y: number;
}

interface CurrentPosition extends EntryPosition {
  entry: NavigationEntry;
}

interface Visit {
  id: string;
  source?: HTMLAnchorElement;
  position?: EntryPosition;
}

function clampScroll(y: number, maxY: number) {
  return Math.max(0, Math.min(y, maxY));
}

function getFragmentTarget(hash: string) {
  try {
    const id = decodeURIComponent(hash.slice(1));
    return SECTION_IDS.has(id) ? document.getElementById(id) : null;
  } catch {
    return null;
  }
}

function getFragmentScrollY(target: HTMLElement) {
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
  const maxScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  return clampScroll(window.scrollY + target.getBoundingClientRect().top - margin, maxScroll);
}

function coveredByHeader(header: HTMLElement | null) {
  return header && getComputedStyle(header).position === 'sticky'
    ? Math.max(0, header.getBoundingClientRect().bottom)
    : 0;
}

function measureEntry(target: HTMLElement | null, header: HTMLElement | null): EntryGeometry {
  const root = document.documentElement;
  const rect = target?.getBoundingClientRect();
  return {
    width: root.clientWidth,
    height: root.clientHeight,
    maxY: Math.max(0, root.scrollHeight - root.clientHeight),
    reference: target ? getFragmentScrollY(target) : 0,
    top: rect ? rect.top + window.scrollY : 0,
    bottom: rect ? rect.bottom + window.scrollY : 0,
    covered: coveredByHeader(header),
    fontSize: getComputedStyle(root).fontSize,
    lang: root.lang,
  };
}

function comparableGeometry(a: EntryGeometry, b: EntryGeometry) {
  return a.lang === b.lang && a.fontSize === b.fontSize
    && (['width', 'height', 'maxY', 'reference', 'top', 'bottom', 'covered'] as const)
      .every((field) => Math.abs(a[field] - b[field]) <= 1);
}

function visibleSectionHeight(geometry: EntryGeometry, y: number) {
  return Math.min(geometry.bottom, y + geometry.height)
    - Math.max(geometry.top, y + geometry.covered);
}

function getRestoredY(saved: EntryPosition | undefined, current: EntryGeometry, hasFragment: boolean) {
  if (!saved) return hasFragment ? current.reference : window.scrollY;
  if (!hasFragment || comparableGeometry(saved.geometry, current)) {
    return clampScroll(saved.y, current.maxY);
  }
  if (visibleSectionHeight(saved.geometry, saved.y) <= 1) {
    // Keep a useful native position when the visitor deliberately left the URL section.
    return visibleSectionHeight(current, window.scrollY) <= 1
      ? window.scrollY
      : clampScroll(saved.y, current.maxY);
  }
  const relativeY = clampScroll(current.reference + saved.y - saved.geometry.reference, current.maxY);
  return visibleSectionHeight(current, relativeY) > 1 ? relativeY : current.reference;
}

function isVisibleLink(link: HTMLAnchorElement) {
  return Array.from(link.getClientRects()).some((rect) => {
    const left = Math.max(0, rect.left);
    const right = Math.min(document.documentElement.clientWidth, rect.right);
    const top = Math.max(0, rect.top);
    const bottom = Math.min(document.documentElement.clientHeight, rect.bottom);
    return right > left && bottom > top
      && link.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
  });
}

function restoreSourceFocus(link: HTMLAnchorElement | undefined) {
  if (!link?.isConnected || !link.matches('a[href]') || link.tabIndex < 0
    || link.closest('[inert], [hidden], [aria-disabled="true"]')
    || getComputedStyle(link).visibility !== 'visible') return false;
  const revealsOnFocus = link.classList.contains('skip-link') && window.scrollY <= 1;
  if (!revealsOnFocus && !isVisibleLink(link)) return false;
  link.focus({ preventScroll: true });
  return document.activeElement === link && isVisibleLink(link);
}

function focusVisibleSection(header: HTMLElement | null) {
  const covered = coveredByHeader(header);
  const viewportBottom = document.documentElement.clientHeight;
  let best: HTMLElement | undefined;
  let mostVisible = 1;
  for (const section of document.querySelectorAll<HTMLElement>('main > section[tabindex="-1"]')) {
    const rect = section.getBoundingClientRect();
    const visible = Math.min(rect.bottom, viewportBottom) - Math.max(rect.top, covered);
    if (visible > mostVisible) {
      mostVisible = visible;
      best = section;
    }
  }
  best?.focus({ preventScroll: true });
}

function getInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'bg') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }

  try {
    const browserLanguage = window.navigator.language?.split('-')[0].toLowerCase();
    return browserLanguage === 'bg' ? 'bg' : 'en';
  } catch {
    return 'en';
  }
}

function HighlightedText({
  before,
  highlight1,
  middle,
  highlight2,
  after,
}: HighlightedSegments) {
  return (
    <>
      {before}
      <strong className="text-highlight">{highlight1}</strong>
      {middle}
      <strong className="text-highlight">{highlight2}</strong>
      {after}
    </>
  );
}

export function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const headerRef = useRef<HTMLElement>(null);
  const modalNavigation = useRef<{ open: () => void; close: () => boolean } | null>(null);
  const rememberModalVisit = useCallback(() => modalNavigation.current?.open(), []);
  const restoreModalVisit = useCallback(() => modalNavigation.current?.close() ?? false, []);
  const closingPrivacyTrigger = useRef<HTMLButtonElement | null>(null);

  function closePrivacyVisit(dialog: HTMLDialogElement, trigger: HTMLButtonElement) {
    // Native close can return focus synchronously before the history visit resumes.
    closingPrivacyTrigger.current = trigger;
    try {
      dialog.close();
    } finally {
      closingPrivacyTrigger.current = null;
    }
    return restoreModalVisit();
  }

  const t = content[locale];
  const emailBreak = siteConfig.email.lastIndexOf('@');
  const mailtoHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
    siteConfig.emailSubject[locale],
  )}`;

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const measure = () => {
      const { height } = header.getBoundingClientRect();
      const inFlow = height > 65.5 && height > root.clientHeight / 3;
      header.classList.toggle('is-in-flow', inFlow);
      root.style.setProperty('--section-scroll-margin', `${inFlow ? 7 : height + 7}px`);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(header);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--section-scroll-margin');
    };
  }, []);

  useLayoutEffect(() => {
    const initialHash = window.location.hash;
    const initialTarget = getFragmentTarget(initialHash);
    const controller = new AbortController();
    const correctionEvents = new AbortController();
    const navigation = (window as Window & { navigation?: DocumentNavigation }).navigation;
    const visits = new Map<string, Visit>();
    const listener = { signal: controller.signal };
    let queuedFrame = 0;
    let anchorHash: string | null = null;
    let previousHash = initialHash;
    let traversing = false;
    let traversalCount = 0;
    let historyFrame = 0;
    let pending: {
      hash: string;
      entry: NavigationEntry | null;
      restorePosition: boolean;
      awaitingHashChange: boolean;
    } | null = null;
    let gesture: CurrentPosition | null = null;
    let settled: CurrentPosition | null = null;
    let opened: { href: string; id: string | undefined; traversalCount: number } | null = null;

    const cancelCorrection = () => {
      correctionEvents.abort();
      cancelAnimationFrame(queuedFrame);
    };
    const modalIsOpen = () => document.querySelector('dialog:modal') !== null;
    const currentEntry = () => navigation?.currentEntry ?? null;
    const currentGeometry = (target: HTMLElement | null) => measureEntry(target, headerRef.current);
    const getVisit = (entry: NavigationEntry) => {
      const visit = visits.get(entry.key);
      if (visit?.id === entry.id) return visit;
      const next: Visit = { id: entry.id };
      visits.set(entry.key, next);
      return next;
    };

    const rememberSettledPosition = (atReference = false) => {
      const entry = currentEntry();
      if (!entry || modalIsOpen()) return;
      const target = getFragmentTarget(window.location.hash);
      const geometry = currentGeometry(target);
      settled = { entry, geometry, y: atReference && target ? geometry.reference : window.scrollY };
    };

    const captureManualPosition = () => {
      if (!gesture || modalIsOpen() || gesture.entry.id !== currentEntry()?.id) return;
      const geometry = currentGeometry(getFragmentTarget(window.location.hash));
      if (!comparableGeometry(gesture.geometry, geometry)) {
        gesture = null;
      } else if (Math.abs(window.scrollY - gesture.y) > 1) {
        getVisit(gesture.entry).position = { geometry, y: window.scrollY };
        settled = { entry: gesture.entry, geometry, y: window.scrollY };
      }
    };

    const cancelRestoration = () => {
      pending = null;
      cancelAnimationFrame(historyFrame);
    };

    const restoreVisit = () => {
      if (!pending || pending.awaitingHashChange || modalIsOpen()) return;
      const { hash, entry, restorePosition } = pending;
      cancelRestoration();
      if (hash !== window.location.hash || entry?.id !== currentEntry()?.id) return;

      const target = getFragmentTarget(hash);
      const visit = entry ? getVisit(entry) : undefined;
      const geometry = currentGeometry(target);
      if (visit && restorePosition && (target || !hash)) {
        const y = getRestoredY(visit.position, geometry, target !== null);
        if (Math.abs(y - window.scrollY) > 1) window.scrollTo({ top: y, behavior: 'instant' });
      }
      rememberSettledPosition();
      if (!hash && restoreSourceFocus(visit?.source)) return;
      if (target && visibleSectionHeight(geometry, window.scrollY) > 1) {
        target.focus({ preventScroll: true });
      } else {
        focusVisibleSection(headerRef.current);
      }
    };

    const queueRestoration = () => {
      if (modalIsOpen()) return;
      cancelAnimationFrame(historyFrame);
      // Same-hash traversal has no hashchange. Yield to native restoration and layout.
      historyFrame = requestAnimationFrame(() => {
        historyFrame = requestAnimationFrame(restoreVisit);
      });
    };

    const handleInput = (event: Event) => {
      cancelCorrection();
      if (modalIsOpen()) return;
      // Let a fast Tab continue from the restored target in its native sequence.
      if (event instanceof KeyboardEvent && event.key === 'Tab') restoreVisit();
      else cancelRestoration();

      const entry = currentEntry();
      if (!entry || (event instanceof KeyboardEvent && !SCROLL_KEYS.has(event.key))) return;
      captureManualPosition();
      const geometry = currentGeometry(getFragmentTarget(window.location.hash));
      // Compositor scrolling can already have moved the viewport when wheel is delivered.
      const before = settled?.entry.id === entry.id && comparableGeometry(settled.geometry, geometry)
        ? settled.y
        : window.scrollY;
      gesture = {
        entry,
        geometry,
        y: event instanceof WheelEvent ? before : window.scrollY,
      };
      captureManualPosition();
    };

    if (initialTarget) {
      initialTarget.focus({ preventScroll: true });
      window.scrollTo({ top: getFragmentScrollY(initialTarget), behavior: 'instant' });

      void document.fonts.ready.then(() => {
        if (correctionEvents.signal.aborted) return;
        // Give the font swap and dependent ResizeObservers a rendering frame.
        queuedFrame = requestAnimationFrame(() => {
          queuedFrame = requestAnimationFrame(() => {
            cancelCorrection();
            if (window.location.hash !== initialHash || modalIsOpen()
              || document.activeElement !== initialTarget) return;
            const top = getFragmentScrollY(initialTarget);
            if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' });
            rememberSettledPosition();
          });
        });
      });
    }
    rememberSettledPosition();
    const main = document.querySelector('main');
    const layoutObserver = navigation && main ? new ResizeObserver(() => {
      if (!pending && !modalIsOpen()) rememberSettledPosition();
    }) : null;
    if (main) layoutObserver?.observe(main);

    const focusInternalLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
        || event.altKey || event.shiftKey || modalIsOpen()) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const target = getFragmentTarget(link.hash);
      if (!target) return;

      cancelCorrection();
      cancelRestoration();
      captureManualPosition();
      const entry = currentEntry();
      if (entry && link.hash !== window.location.hash) getVisit(entry).source = link;
      anchorHash = link.hash !== window.location.hash ? link.hash : null;
      // Focus during activation so the next Tab starts at the destination.
      target.focus({ preventScroll: true });
    };

    navigation?.addEventListener('navigate', (event) => {
      const { navigationType } = event as Event & { navigationType: string };
      previousHash = window.location.hash;
      captureManualPosition();
      gesture = null;
      cancelCorrection();
      cancelRestoration();
      traversing = navigationType === 'traverse';
    }, listener);
    navigation?.addEventListener('currententrychange', () => {
      const entries = new Map(navigation.entries().map(({ key, id }) => [key, id]));
      for (const [key, visit] of visits) {
        if (entries.get(key) !== visit.id) visits.delete(key);
      }
    }, listener);

    document.addEventListener('click', focusInternalLink, listener);
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, handleInput, { ...listener, capture: true, passive: true });
    }
    window.addEventListener('scroll', captureManualPosition, listener);
    window.addEventListener('scrollend', () => {
      captureManualPosition();
      gesture = null;
      if (!pending) rememberSettledPosition();
    }, listener);
    document.addEventListener('focusin', (event) => {
      if (pending && !modalIsOpen() && event.target !== closingPrivacyTrigger.current
        && event.target !== getFragmentTarget(pending.hash)) {
        cancelRestoration();
      }
    }, listener);
    window.addEventListener('pagehide', () => {
      cancelCorrection();
      cancelRestoration();
      gesture = null;
    }, listener);
    window.addEventListener('popstate', () => {
      cancelCorrection();
      const hash = window.location.hash;
      const entry = currentEntry();
      if (traversing || (!entry && hash !== anchorHash)) {
        traversalCount += 1;
        pending = { hash, entry, restorePosition: true, awaitingHashChange: hash !== previousHash };
        if (!pending.awaitingHashChange) queueRestoration();
      }
      traversing = false;
      anchorHash = null;
    }, listener);
    window.addEventListener('hashchange', (event) => {
      cancelCorrection();
      const hash = new URL(event.newURL).hash;
      if (hash !== window.location.hash) return;
      previousHash = hash;
      if (pending?.hash === hash) {
        // The fragment scroll can run after popstate and its animation frames.
        pending.awaitingHashChange = false;
        const privacy = document.querySelector<HTMLDialogElement>('.privacy-dialog:modal');
        if (privacy && !privacy.contains(document.activeElement)) {
          privacy.querySelector('h2')?.focus({ preventScroll: true });
        }
        restoreVisit();
      } else {
        rememberSettledPosition(true);
      }
      anchorHash = null;
    }, listener);

    modalNavigation.current = {
      open: () => {
        opened = { href: window.location.href, id: currentEntry()?.id, traversalCount };
      },
      close: () => {
        const origin = opened;
        opened = null;
        if (!origin) return false;
        const entry = currentEntry();
        const sameVisit = origin.id && entry
          ? origin.id === entry.id
          : origin.href === window.location.href && origin.traversalCount === traversalCount;
        if (sameVisit) {
          cancelRestoration();
          return false;
        }
        // After the modal closes, the current entry owns focus and position.
        pending ??= { hash: window.location.hash, entry, restorePosition: false, awaitingHashChange: false };
        queueRestoration();
        return true;
      },
    };

    return () => {
      cancelCorrection();
      cancelRestoration();
      controller.abort();
      layoutObserver?.disconnect();
      visits.clear();
      modalNavigation.current = null;
    };
  }, []);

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

      <header ref={headerRef} className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            {t.brandName}
          </a>

          <nav className="site-nav" aria-label={t.nav.label}>
            <a href="#process">{t.nav.process}</a>
            <a href="#demo">{t.nav.demo}</a>
            <a href="#approach">{t.nav.approach}</a>
            <a className="nav-contact" href="#contact">{t.nav.contact}</a>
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

      <main id="main" tabIndex={-1}>
        {/* Section 1: Hero */}
        <section id="top" className="section hero" tabIndex={-1}>
          <div className="container">
            <div className="hero-meta">
              <span className="eyebrow">{t.hero.eyebrow}</span>
            </div>
            <h1 className="hero-title">{t.hero.headline}</h1>
            <p className="hero-subtitle">{t.hero.mission}</p>
            <p className="hero-industries">{t.hero.industries}</p>
            <div className="hero-actions">
              <a className="btn-primary" href="#demo">
                {t.hero.cta}
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: Problems */}
        <section id="problems" className="section section-alt" tabIndex={-1}>
          <div className="container">
            <h2 className="section-title">{t.problems.title}</h2>
            <div className="grid-3">
              {t.problems.items.map((item, index) => {
                const ProblemIcon =
                  index === 0
                    ? IconTable
                    : index === 1
                      ? IconTrendingUp
                      : IconLayers;
                return (
                  <article key={item.title} className="card">
                    <h3 className="card-title card-title-icon">
                      <ProblemIcon size={20} />
                      <span>{item.title}</span>
                    </h3>
                    <p className="card-text">{item.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: How it works */}
        <section id="process" className="section" tabIndex={-1}>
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

        {/* Section 4: Sample analytics system demo */}
        <section id="demo" className="section section-alt" tabIndex={-1}>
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
              <article className="summary-item">
                <h3 className="summary-title">{t.demo.insight.title}</h3>
                <p className="card-text">
                  <HighlightedText {...t.demo.insight.text} />
                </p>
              </article>
            </div>

            <DemoPanel
              copy={t.demo.panel}
              locale={locale}
              onFullscreenOpen={rememberModalVisit}
              onFullscreenClose={restoreModalVisit}
            />
          </div>
        </section>

        {/* Section 5: About & working approach */}
        <section id="approach" className="section" tabIndex={-1}>
          <div className="container">
            <h2 className="section-title">{t.approach.title}</h2>
            <p className="prose-lead">
              <HighlightedText {...t.approach.profile} />
            </p>
            <p className="prose-lead">{t.approach.profileDetail}</p>

            <h3 className="subsection-title">{t.approach.phasesTitle}</h3>
            <ol className="phases-strip">
              {t.approach.phases.map((phase) => (
                <li key={phase.title} className="phase-step">
                  <h4 className="phase-title">{phase.title}</h4>
                  <p className="card-text">{phase.text}</p>
                </li>
              ))}
            </ol>

            <h3 className="subsection-title">{t.approach.benefitsTitle}</h3>
            <ul className="grid-3 benefits-grid">
              {t.approach.benefits.map((benefit) => (
                <li key={benefit.title}>
                  <h4 className="phase-title">{benefit.title}</h4>
                  <p className="card-text">{benefit.text}</p>
                </li>
              ))}
            </ul>

            <article className="privacy-box">
              <h3 className="card-title privacy-title">
                <IconShield size={16} className="privacy-icon" />
                {t.approach.privacyTitle}
              </h3>
              <div className="privacy-grid">
                {t.approach.privacyItems.map((item) => (
                  <div key={item.title} className="privacy-item">
                    <h4 className="privacy-item-title">{item.title}</h4>
                    <p className="card-text">{item.text}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* Section 6: Contact */}
        <section id="contact" className="section section-alt" tabIndex={-1}>
          <div className="container">
            <h2 className="section-title">{t.contact.title}</h2>

            <div className="contact-panel">
              <p className="contact-invitation">{t.contact.invitation}</p>

              <div className="contact-channels">
                <div className="channel-row">
                  <span className="channel-label">{t.contact.emailLabel}</span>
                  <a className="channel-value" href={mailtoHref} aria-label={siteConfig.email}>
                    <IconMail size={16} />
                    <span>
                      {emailBreak > 0 ? (
                        <>{siteConfig.email.slice(0, emailBreak)}<wbr />{siteConfig.email.slice(emailBreak)}</>
                      ) : siteConfig.email}
                    </span>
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
                    {t.contact.openLinkedIn}
                    <IconExternalLink size={15} />
                  </a>
                </div>
              </div>
              <p className="employment-notice">{t.contact.employmentNotice}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>© {new Date().getFullYear()} {t.brandName}</p>
          <PrivacyDialog
            copy={t.privacy}
            name={t.brandName}
            onOpen={rememberModalVisit}
            onClose={closePrivacyVisit}
          />
        </div>
      </footer>
    </>
  );
}
