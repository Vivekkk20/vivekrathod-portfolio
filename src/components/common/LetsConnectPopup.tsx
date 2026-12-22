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
      className="connect-dialog m-auto p-0 bg-transparent text-slate-100 border-0 rounded-3xl overflow-visible focus:outline-none"
    >
      <div className="relative rounded-3xl overflow-hidden border border-emerald-400/35 bg-[#07131e] shadow-[0_0_0_1px_rgba(0,210,255,0.16),0_28px_70px_rgba(2,6,18,0.78),0_0_42px_rgba(16,185,129,0.16)]">
        {/* Top emerald-to-cyan gradient accent */}
        <div
          className="h-1 w-full bg-gradient-to-r from-emerald-400 via-cyan-accent to-emerald-500"
          aria-hidden="true"
        />

        {/* Subtle ambient cyber glow */}
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-44 h-44 rounded-full bg-cyan-accent/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 w-48 h-48 rounded-full bg-emerald-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative p-6 sm:p-7">
          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Let's Connect dialog"
            className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-300 transition-colors hover:border-cyan-accent/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" aria-hidden="true" />
            <span>Open to Connect</span>
          </div>

          {/* Heading */}
          <h2
            id={titleId}
            className="mt-4 flex items-center gap-2.5 pr-10 text-2xl font-extrabold tracking-tight text-white"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              👋
            </span>
            <span>Let&apos;s Connect!</span>
          </h2>

          {/* Description */}
          <div id={descriptionId} className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
            <p>
              Interested in discussing cybersecurity, internships, freelance work, technical
              projects, or professional collaborations?
            </p>
            <p className="text-slate-200 font-medium">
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
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-sm font-bold text-[#041418] shadow-[0_8px_24px_rgba(16,185,129,0.28)] transition-all hover:from-emerald-400 hover:to-cyan-accent hover:shadow-[0_10px_28px_rgba(0,210,255,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#07131e]"
            >
              <LinkedinIcon className="h-4 w-4 shrink-0" />
              <span>Connect on LinkedIn</span>
            </a>

            <a
              href={mailtoHref}
              onClick={handleActionClick}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-cyan-accent/35 bg-cyan-accent/10 px-4 py-3 text-sm font-semibold text-cyan-100 transition-colors hover:border-cyan-accent/70 hover:bg-cyan-accent/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#07131e]"
            >
              <Mail className="h-4 w-4 shrink-0 text-cyan-accent" aria-hidden="true" />
              <span>Contact via Email</span>
            </a>

            <button
              type="button"
              onClick={handleClose}
              className="mt-0.5 inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};
