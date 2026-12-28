import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { siteConfig } from '../config';
import type { PrivacyCopy } from '../content';

const githubPrivacyUrl = 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';

interface PrivacyDialogProps {
  copy: PrivacyCopy;
  name: string;
  onOpen: () => void;
  onClose: (dialog: HTMLDialogElement, trigger: HTMLButtonElement) => boolean;
}

function watchLinkVisibility(dialog: HTMLDialogElement, body: HTMLElement, link: HTMLAnchorElement) {
  const controller = new AbortController();
  const listener = { signal: controller.signal, passive: true };
  let width = body.clientWidth;
  let height = body.clientHeight;
  let wasVisible = false;

  const resized = () => width !== body.clientWidth || height !== body.clientHeight;
  const linkHasFocus = () => dialog.matches(':modal') && document.hasFocus() && document.activeElement === link;
  const measure = () => {
    const bodyTop = body.getBoundingClientRect().top + body.clientTop;
    const dialogTop = dialog.getBoundingClientRect().top + dialog.clientTop;
    return {
      top: Math.max(0, bodyTop, dialogTop),
      bottom: Math.min(window.innerHeight, bodyTop + body.clientHeight, dialogTop + dialog.clientHeight),
      lines: Array.from(link.getClientRects()),
    };
  };
  const remember = () => {
    // A native clamp during resize must leave the pre-resize evidence intact.
    if (resized()) return;
    if (!linkHasFocus()) {
      wasVisible = false;
      return;
    }
    const { top, bottom, lines } = measure();
    wasVisible = bottom > top && lines.some((line) =>
      Math.min(line.bottom, bottom) - Math.max(line.top, top) >= Math.min(line.height, bottom - top) - 0.5);
  };
  const clearVisibility = () => { wasVisible = false; };
  const cancelResizeCorrection = () => {
    // At a stable size, let the scroll event record any movement.
    if (resized()) clearVisibility();
  };
  const observer = new ResizeObserver(() => {
    if (!resized()) return;
    width = body.clientWidth;
    height = body.clientHeight;
    if (wasVisible && linkHasFocus()) {
      const { top, bottom, lines } = measure();
      const first = lines[0];
      const last = lines.at(-1);
      if (first && last && bottom > top) {
        const delta = linkScrollDelta(lines, top, bottom, first.top, last.bottom);
        if (Math.abs(delta) > 0.5) body.scrollBy({ top: delta, behavior: 'instant' });
      }
    }
    remember();
  });

  observer.observe(body);
  link.addEventListener('focus', remember, listener);
  link.addEventListener('blur', clearVisibility, listener);
  body.addEventListener('scroll', remember, listener);
  for (const type of ['wheel', 'touchstart', 'pointerdown']) {
    body.addEventListener(type, cancelResizeCorrection, listener);
  }
  link.addEventListener('keydown', (event) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
      cancelResizeCorrection();
    }
  }, listener);
  return () => {
    controller.abort();
    observer.disconnect();
  };
}

function linkScrollDelta(lines: DOMRect[], top: number, bottom: number, first: number, last: number) {
  const nearest = (min: number, max: number) => Math.max(min, Math.min(0, max));
  if (last - first <= bottom - top) return nearest(last - bottom, first - top);

  // Keep the viewport within the text span and prefer the nearest position with a whole line.
  let best: number | undefined;
  for (const line of lines) {
    const min = Math.max(first - top, Math.min(line.top - top, line.bottom - bottom));
    const max = Math.min(last - bottom, Math.max(line.top - top, line.bottom - bottom));
    if (min > max) continue;
    const delta = nearest(min, max);
    if (best === undefined || Math.abs(delta) < Math.abs(best)) best = delta;
  }
  return best ?? nearest(first - top, last - bottom);
}

export function PrivacyDialog({ copy, name, onOpen, onClose }: PrivacyDialogProps) {
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const stopWatching = useRef<(() => void) | null>(null);

  function stopLinkWatch() {
    stopWatching.current?.();
    stopWatching.current = null;
  }

  useEffect(() => stopLinkWatch, []);

  function openDialog() {
    const dialog = dialogRef.current;
    if (!dialog || document.querySelector('dialog:modal')) return;

    dialog.showModal();
    onOpen();
    const body = bodyRef.current;
    const link = linkRef.current;
    if (body) body.scrollTop = 0;
    titleRef.current?.focus({ preventScroll: true });
    if (body && link) stopWatching.current = watchLinkVisibility(dialog, body, link);
  }

  function closeDialog() {
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    if (!dialog?.open || !trigger) return;

    stopLinkWatch();
    if (onClose(dialog, trigger)) return;

    trigger.focus({ preventScroll: true });
    trigger.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }

  function cycleFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;

    const active = document.activeElement;
    const boundary = event.shiftKey
      ? active === closeRef.current || active === titleRef.current
      : active === linkRef.current;

    if (boundary) {
      event.preventDefault();
      const next = event.shiftKey ? linkRef.current : closeRef.current;
      next?.focus();
    }
  }

  return (
    <>
      <button ref={triggerRef} type="button" className="privacy-trigger" aria-haspopup="dialog" onClick={openDialog}>
        {copy.title}
      </button>
      <dialog
        ref={dialogRef}
        className="privacy-dialog"
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onKeyDown={cycleFocus}
      >
        <div className="privacy-header">
          <h2 id={titleId} ref={titleRef} tabIndex={-1}>{copy.title}</h2>
          <button ref={closeRef} type="button" onClick={closeDialog}>
            {copy.close}
          </button>
        </div>
        <div ref={bodyRef} className="privacy-body" tabIndex={0} role="region" aria-labelledby={titleId}>
          <p>{copy.intro}</p>
          <section>
            <h3>{copy.visiting.title}</h3>
            <p>{copy.visiting.text}</p>
            <p>
              {copy.hostingBeforeLink}
              <a ref={linkRef} href={githubPrivacyUrl} target="_blank" rel="noopener noreferrer">
                {copy.hostingLink}
              </a>.
            </p>
          </section>
          <section>
            <h3>{copy.language.title}</h3>
            <p>{copy.language.text}</p>
          </section>
          <section>
            <h3>{copy.contact.title}</h3>
            <p>{copy.contact.text}</p>
            <p>{copy.firstInquiry}</p>
          </section>
          <section>
            <h3>{copy.inquiriesTitle}</h3>
            <p>{name}</p>
            <p>{siteConfig.email}</p>
          </section>
        </div>
      </dialog>
    </>
  );
}
