import {
  useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState,
} from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { ToastContext } from './context';
import type { ToastApi, ToastOptions } from './context';

/**
 * TOAST — Books' notification (`@zoho/zf-ember-notification`, addon.scss and
 * templates/components/zf-notification.hbs), exact values: a card fixed 25px
 * from the top and centred, a 2px white border, radius 12, `0 4px 12px
 * #D7D5E2`, padding 10; a 32px tile in the tone's solid colour holding a white
 * 13px glyph; the message beside it, 10 either side, at most 325 wide.
 *
 *  | tone    | card      | tile      | glyph                | clears              |
 *  | success | `#E8F7F1` | `#22B378` | Books' circle tick   | by itself after 2 s |
 *  | error   | `#FEEDEE` | `#F7525A` | Books' warning       | only by its close ✕ |
 *  | info    | `#E7F2FE` | `#1894DC` | the same circle "i"  | by itself after 2 s |
 *
 * One at a time, as in Books: a new toast replaces the one showing.
 *
 * ── WHY A POPOVER ──────────────────────────────────────────────────────────────
 * Books raises toasts from inside dialogs and slide-overs ("Successfully
 * Copied" from the MCP server panel). Ours are native `<dialog>`s in the top
 * layer, which paints above any z-index — a fixed div would sit UNDER the
 * panel's scrim. A manual popover joins the top layer too, and re-showing it
 * for each toast puts it above whatever opened most recently.
 *
 * ── ANNOUNCING ─────────────────────────────────────────────────────────────────
 * The live region is inside the popover and is filled one frame AFTER the
 * popover shows: text inserted together with its region is not announced
 * reliably. `status` (polite) for success and info, `alert` for an error.
 */

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastProps {
  tone: ToastTone;
  message: ReactNode;
  /** Shows the close ✕. Books shows it only on toasts that do not clear themselves. */
  onClose?: () => void;
  className?: string;
}

const CARD: Record<ToastTone, string> = {
  success: 'bg-toast-success',
  error: 'bg-toast-error',
  info: 'bg-toast-info',
};
const TILE: Record<ToastTone, string> = {
  success: 'bg-toast-success-mark',
  error: 'bg-toast-error-mark',
  info: 'bg-toast-info-mark',
};

/*  Books' notification-success / notification-warning, path for path. Info has
    no glyph of its own in the addon; it takes the tick's circle with an "i".  */
function Glyph({ tone }: { tone: ToastTone }) {
  const cls = 'block size-toast-glyph';
  if (tone === 'error') {
    return (
      <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className={cls}>
        <path d="M490.9 426.2c15.6-28.1 14.8-61.2-2.1-88.5L330.2 82.2c-16-25.8-43.8-41.3-74.2-41.3-30.4 0-58.2 15.4-74.2 41.3L23.2 337.7c-17 27.3-17.7 60.4-2.1 88.5s44.2 44.9 76.3 44.9h317.2c32.1 0 60.7-16.8 76.3-44.9zm-211.5-38.8c-.1.8-.2 1.6-.3 2.3-.1.7-.3 1.5-.6 2.2-.2.7-.5 1.4-.8 2.2-.3.7-.6 1.4-1 2.1-.7 1.4-1.6 2.6-2.6 3.8-.6.7-1.1 1.2-1.6 1.7s-1 1-1.7 1.6c-1.2 1-2.5 1.8-3.8 2.6-.6.3-1.3.6-2.1 1-.7.3-1.4.5-2.2.8-.8.2-1.5.4-2.2.6-.7.1-1.5.3-2.3.3-.8.1-1.6.1-2.3.1-.7 0-1.5 0-2.3-.1-.8-.1-1.6-.2-2.3-.3-.7-.1-1.5-.3-2.2-.6-.7-.2-1.5-.5-2.2-.8-.8-.3-1.5-.7-2.1-1-2-1.1-3.9-2.5-5.6-4.1-.5-.5-1.1-1.1-1.5-1.7-.5-.6-.9-1.2-1.4-1.9-.4-.6-.8-1.3-1.2-2-.4-.7-.7-1.4-1-2.1-.6-1.4-1-2.9-1.3-4.4-.2-.9-.3-1.6-.3-2.3-.1-.8-.1-1.6-.1-2.3 0-.7 0-1.5.1-2.3.1-.7.2-1.4.3-2.3.2-.8.4-1.5.6-2.2.2-.7.5-1.5.8-2.2.3-.6.6-1.3 1-2.1s.8-1.4 1.2-2c.4-.7.9-1.3 1.4-1.9.5-.6 1-1.1 1.5-1.7.7-.6 1.2-1.1 1.7-1.6.5-.4 1.2-.9 1.8-1.4.7-.4 1.4-.8 2-1.2.7-.4 1.4-.7 2.1-1 1.4-.6 2.9-1 4.4-1.3.7-.1 1.5-.3 2.3-.3 1.5-.2 3.1-.2 4.6 0 .8.1 1.5.2 2.3.3 1.5.3 3 .8 4.4 1.3 1.4.6 2.8 1.3 4.1 2.2.7.5 1.3.9 1.9 1.4 1.2 1 2.3 2.1 3.3 3.3 1 1.2 1.8 2.5 2.6 3.8.4.7.7 1.4 1 2.1.3.8.6 1.5.8 2.2.2.7.4 1.5.6 2.2.3 1.5.5 3.1.5 4.6-.2.9-.2 1.7-.3 2.4zm.1-85.8c0 13-10.6 23.5-23.5 23.5s-23.5-10.6-23.5-23.5V163.4c0-13 10.6-23.5 23.5-23.5s23.5 10.6 23.5 23.5v138.2z" />
      </svg>
    );
  }
  if (tone === 'info') {
    return (
      <svg viewBox="0 0 429.3 429.3" aria-hidden focusable="false" fill="currentColor" className={cls}>
        <path d="M214.6 0C96.1 0 0 96.1 0 214.7s96.1 214.6 214.6 214.6 214.7-96.1 214.7-214.6S333.2 0 214.6 0Zm0 95.4a26 26 0 1 1 0 52 26 26 0 0 1 0-52Zm23.3 229.1a23.3 23.3 0 0 1-46.6 0V203.2a23.3 23.3 0 0 1 46.6 0Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 429.3 429.3" aria-hidden focusable="false" fill="currentColor" className={cls}>
      <path d="M214.6 0C96.1 0 0 96.1 0 214.7s96.1 214.6 214.6 214.6 214.7-96.1 214.7-214.6S333.2 0 214.6 0Zm112 163.4L192.4 297.6c-4.5 4.5-10.5 6.8-16.5 6.8s-11.9-2.3-16.5-6.8l-55.7-55.7c-9.1-9.1-9.1-23.8 0-32.9 9.1-9.1 23.8-9.1 32.9 0l39.3 39.3 117.8-117.8c9.1-9.1 23.8-9.1 32.9 0 9.1 9.1 9.1 23.8 0 32.9Z" />
    </svg>
  );
}

/** The card alone — what the provider shows, and what stories render. */
export function Toast({ tone, message, onClose, className }: ToastProps) {
  return (
    <div
      data-zf-toast={tone}
      className={cn(
        'box-border inline-flex p-5 m-0 rounded-xl',
        'border-2 border-solid border-surface-default shadow-toast',
        CARD[tone],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('grid flex-none place-items-center size-toast-mark rounded-md text-primary-on-primary', TILE[tone])}
      >
        <Glyph tone={tone} />
      </span>
      <span className="flex items-center">
        <span className="mx-5 max-w-toast-msg text-start text-body text-text-default">{message}</span>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn(
              'grid flex-none place-items-center p-0 m-0 border-0 bg-transparent cursor-pointer',
              'text-toast-close rounded-sm',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}
          >
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
              <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
            </svg>
          </button>
        ) : null}
      </span>
    </div>
  );
}

interface Shown { id: number; tone: ToastTone; message: ReactNode; autoClear: boolean }

export interface ToastProviderProps {
  children: ReactNode;
  /** How long a self-clearing toast stays. Books' `clearDuration`: 2000. */
  duration?: number;
}

export function ToastProvider({ children, duration = 2000 }: ToastProviderProps) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [spoken, setSpoken] = useState<ReactNode>(null);
  const layer = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  const show = useCallback((tone: ToastTone, message: ReactNode, options?: ToastOptions) => {
    seq.current += 1;
    setShown({ id: seq.current, tone, message, autoClear: options?.autoClear ?? tone !== 'error' });
  }, []);
  const dismiss = useCallback(() => setShown(null), []);
  const api = useMemo<ToastApi>(() => ({
    success: (m, o) => show('success', m, o),
    error: (m, o) => show('error', m, o),
    info: (m, o) => show('info', m, o),
    dismiss,
  }), [show, dismiss]);

  /*  Into the top layer, and to the top OF it, for every new toast.  */
  useLayoutEffect(() => {
    const el = layer.current;
    if (!el || typeof el.showPopover !== 'function') return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (shown) el.showPopover();
  }, [shown]);

  /*  The announcement, one frame after the region is on screen.  */
  useEffect(() => {
    if (!shown) return undefined;
    const raf = window.requestAnimationFrame(() => setSpoken(shown.message));
    return () => { window.cancelAnimationFrame(raf); setSpoken(null); };
  }, [shown]);

  useEffect(() => {
    if (!shown?.autoClear) return undefined;
    const t = window.setTimeout(() => setShown(null), duration);
    return () => window.clearTimeout(t);
  }, [shown, duration]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        ref={layer}
        popover="manual"
        data-zf-toast-layer
        className={cn(
          //  The UA's popover box (inset 0, margin auto, a border, a canvas
          //  fill) is undone, then Books' container: fixed, 25 from the top,
          //  centred, as wide as the card.
          'fixed inset-x-0 top-toast-top bottom-auto mx-auto my-0 w-fit h-fit p-0',
          'border-0 bg-transparent overflow-visible',
        )}
      >
        {shown ? (
          <Toast
            key={shown.id}
            tone={shown.tone}
            message={shown.message}
            onClose={shown.autoClear ? undefined : dismiss}
            className="animate-modal-in motion-reduce:animate-none"
          />
        ) : null}
        <span className="sr-only" role={shown?.tone === 'error' ? 'alert' : 'status'}>{spoken}</span>
      </div>
    </ToastContext.Provider>
  );
}
