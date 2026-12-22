import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Mail, X } from 'lucide-react';
import { LinkedinIcon } from './Icons';
import { PERSONAL_INFO } from '../../data/portfolioData';

export const ACTIVE_DELAY_MS = 60_000;
export const SESSION_DISMISSED_KEY = 'vr_lets_connect_dismissed';
export const SESSION_ELAPSED_KEY = 'vr_lets_connect_elapsed_ms';
export const SESSION_SCROLLED_KEY = 'vr_lets_connect_scrolled';
const MAILTO_SUBJECT = "Let's Connect — Vivek Rathod Portfolio";
const TICK_INTERVAL_MS = 1000;

interface LetsConnectPopupProps {
  /** Prevents opening while another known overlay (e.g. CommandPalette) is active. */
  blocked?: boolean;
}

function safeGetStorage(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or restricted-context failures gracefully.
  }
}

function isOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

function isUserInteractingElsewhere(blocked: boolean): boolean {
  if (blocked) return true;
  if (document.querySelector('dialog[open]')) return true;
  // Existing CertificateModal and CommandPalette render fixed full-screen z-50 overlays.
  if (document.querySelector('.fixed.inset-0.z-50')) return true;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
    return true;
  }
  return false;
}

export const LetsConnectPopup: React.FC<LetsConnectPopupProps> = ({ blocked = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const blockedRef = useRef(blocked);
  const hasTriggeredRef = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    blockedRef.current = blocked;
  }, [blocked]);

  const markDismissed = useCallback(() => {
    hasTriggeredRef.current = true;
    safeSetStorage(SESSION_DISMISSED_KEY, 'true');
    setIsOpen(false);
  }, []);

  const handleClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
      return;
    }
    markDismissed();
  }, [markDismissed]);

  const handleActionClick = useCallback(() => {
    hasTriggeredRef.current = true;
    safeSetStorage(SESSION_DISMISSED_KEY, 'true');
    // Defer unmounting until the browser finishes initiating target="_blank" or mailto:.
    window.setTimeout(() => {
      const dialog = dialogRef.current;
      if (dialog?.open) {
        dialog.close();
      } else {
        setIsOpen(false);
      }
    }, 0);
  }, []);

  // Client-only active browsing timer + scroll gate + tab visibility pause.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (safeGetStorage(SESSION_DISMISSED_KEY) === 'true') {
      hasTriggeredRef.current = true;
      return;
    }

    let elapsedMs = Number(safeGetStorage(SESSION_ELAPSED_KEY) || '0');
    if (!Number.isFinite(elapsedMs) || elapsedMs < 0) elapsedMs = 0;

    let hasScrolled = safeGetStorage(SESSION_SCROLLED_KEY) === 'true' || window.scrollY > 0;
    if (hasScrolled) {
      safeSetStorage(SESSION_SCROLLED_KEY, 'true');
    }

    let lastTick = document.hidden ? null : Date.now();
    let timerId: number | null = null;

    const tryOpen = () => {
      if (hasTriggeredRef.current || document.hidden) return;
      if (safeGetStorage(SESSION_DISMISSED_KEY) === 'true') {
        hasTriggeredRef.current = true;
        return;
      }
      if (elapsedMs >= ACTIVE_DELAY_MS && hasScrolled && !isUserInteractingElsewhere(blockedRef.current)) {
        hasTriggeredRef.current = true;
        safeSetStorage(SESSION_DISMISSED_KEY, 'true');
        setIsOpen(true);
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }
    };

    const onScroll = () => {
      if (!hasScrolled) {
        hasScrolled = true;
        safeSetStorage(SESSION_SCROLLED_KEY, 'true');
      }
      tryOpen();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (lastTick !== null) {
          elapsedMs += Date.now() - lastTick;
          safeSetStorage(SESSION_ELAPSED_KEY, String(Math.min(elapsedMs, ACTIVE_DELAY_MS)));
          lastTick = null;
        }
      } else {
        lastTick = Date.now();
        tryOpen();
      }
    };

    const tick = () => {
      if (hasTriggeredRef.current) return;
      if (document.hidden) {
        lastTick = null;
        return;
      }
      const now = Date.now();
      if (lastTick !== null) {
        elapsedMs += now - lastTick;
        safeSetStorage(SESSION_ELAPSED_KEY, String(Math.min(elapsedMs, ACTIVE_DELAY_MS)));
      }
      lastTick = now;
      tryOpen();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    timerId = window.setInterval(tick, TICK_INTERVAL_MS);

    return () => {
      if (lastTick !== null && !document.hidden) {
        elapsedMs += Date.now() - lastTick;
        safeSetStorage(SESSION_ELAPSED_KEY, String(Math.min(elapsedMs, ACTIVE_DELAY_MS)));
      }
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (timerId !== null) {
        window.clearInterval(timerId);
      }
    };
  }, []);

  // Open native modal dialog in top layer and wire close / light-dismiss fallback.
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const onNativeClose = () => {
      dialog.returnValue = '';
      markDismissed();
    };

    dialog.addEventListener('close', onNativeClose);

    // Fallback for browsers without native <dialog closedby="any"> support (e.g., Safari).
    const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype;
    let pressedOutside = false;

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutsideDialog(e, dialog);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutsideDialog(e, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (!supportsClosedBy) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', onNativeClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      }
    };
  }, [isOpen, markDismissed]);

  if (!isOpen) return null;

  const mailtoHref = `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(MAILTO_SUBJECT)}`;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="connect-dialog m-auto p-0 bg-transparent text-navy border-0 rounded-3xl overflow-visible focus:outline-none"
    >
      <div className="relative rounded-3xl overflow-hidden border border-border bg-white shadow-[0_0_0_1px_rgba(0,92,230,0.08),0_28px_70px_rgba(11,25,44,0.18),0_0_36px_rgba(0,210,255,0.12)]">
        {/* Top blue-cyan-emerald gradient accent matching the portfolio */}
        <div
          className="h-1.5 w-full bg-gradient-to-r from-blue-electric via-cyan-accent to-emerald-500"
          aria-hidden="true"
        />

        {/* Subtle ambient corner glow */}
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-44 h-44 rounded-full bg-cyan-accent/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 w-48 h-48 rounded-full bg-emerald-400/12 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative p-6 sm:p-7">
          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Let's Connect dialog"
            className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-50 text-text-muted transition-colors hover:border-blue-electric/40 hover:bg-surface-200 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-electric"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.65)]" aria-hidden="true" />
            <span>Open to Connect</span>
          </div>

          {/* Heading */}
          <h2
            id={titleId}
            className="mt-4 flex items-center gap-2.5 pr-10 text-2xl font-extrabold tracking-tight text-navy"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              👋
            </span>
            <span>Let&apos;s Connect!</span>
          </h2>

          {/* Description */}
          <div id={descriptionId} className="mt-3 space-y-2.5 text-sm leading-relaxed text-text-muted">
            <p>
              Interested in discussing cybersecurity, internships, freelance work, technical
              projects, or professional collaborations?
            </p>
            <p className="text-navy font-semibold">
              Let&apos;s connect and explore opportunities together.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={PERSONAL_INFO.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              autoFocus
              onClick={handleActionClick}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-electric to-[#0070f3] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,92,230,0.28)] transition-all hover:from-[#0052cc] hover:to-cyan-600 hover:shadow-[0_10px_26px_rgba(0,92,230,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-electric focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <LinkedinIcon className="h-4 w-4 shrink-0" />
              <span>Connect on LinkedIn</span>
            </a>

            <a
              href={mailtoHref}
              onClick={handleActionClick}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-blue-200/90 bg-surface-100 px-4 py-3 text-sm font-semibold text-navy transition-colors hover:border-blue-electric/45 hover:bg-blue-50 hover:text-blue-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-electric focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <Mail className="h-4 w-4 shrink-0 text-blue-electric" aria-hidden="true" />
              <span>Contact via Email</span>
            </a>

            <button
              type="button"
              onClick={handleClose}
              className="mt-0.5 inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-medium text-text-light transition-colors hover:bg-surface-200/80 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-border-hover"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};
