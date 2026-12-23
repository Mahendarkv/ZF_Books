import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

/**
 * FLYOUT — Books' right panel under the top bar (zohobooks_web zb-layout.scss
 * `.flyout-sm`, common/sidebar-wormhole): 400 wide, from the bar's bottom edge
 * to the window's, white, `-2px 5px 10px 1px` at 17.6%, sliding in over 0.3s
 * from 10px right at 0.3 opacity. The page under it — but not the bar — dims
 * to #191C29 at 0.7 (All Zoho Apps: #14192F at 0.5), and a white caret with a
 * #CCC edge points up at the control that opened it.
 *
 * Every panel the top bar opens is one of these: Organizations, Refer and Earn,
 * Notifications, My Profile, All Zoho Apps.
 *
 * ── NOT MODAL ───────────────────────────────────────────────────────────────
 * The bar stays live above the dimmed page, as in Books: pressing another
 * control there swaps the panel rather than first closing this one. So it is a
 * `dialog` without `aria-modal`, and nothing outside it is made inert. Escape
 * or a press on the dimmed page closes it and returns focus to the trigger.
 */

export interface FlyoutProps {
  open: boolean;
  onClose: () => void;
  /** Its accessible name — "Organizations", "Notifications"… */
  label: string;
  /** The control that opened it: the caret points at it and focus returns to it. */
  anchor?: HTMLElement | null;
  /** `apps` — the All Zoho Apps panel's lighter #14192F at 0.5. */
  backdrop?: 'default' | 'apps';
  /**
   * The caret's fill, matched to whatever the panel's top edge is: `band` for a
   * #F7F7FE header (Organizations, Notifications), `soft` for the profile's
   * #F9F9FB, `plain` for white.
   */
  caret?: 'band' | 'soft' | 'plain';
  children: ReactNode;
  className?: string;
}

const CARET = {
  band: 'bg-flyout-band',
  soft: 'bg-flyout-soft',
  plain: 'bg-surface-default',
};

export function Flyout({
  open, onClose, label, anchor, backdrop = 'default', caret = 'plain', children, className,
}: FlyoutProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [caretX, setCaretX] = useState<number | null>(null);

  //  The caret sits over the trigger's centre, measured in the panel's box.
  useLayoutEffect(() => {
    if (!open || !anchor) return undefined;
    const place = () => {
      const p = panel.current?.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      if (!p) return;
      const x = a.left + a.width / 2 - p.left;
      setCaretX(x > 0 && x < p.width ? x : null);
    };
    const raf = requestAnimationFrame(place);
    window.addEventListener('resize', place);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', place); };
  }, [open, anchor]);

  useEffect(() => {
    if (!open) return undefined;
    panel.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      //  A menu or popover inside the panel owns its own Escape.
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('[data-zf-popover]')) return;
      onClose();
      anchor?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, anchor, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        aria-hidden
        data-zf-flyout-backdrop
        onClick={() => { onClose(); anchor?.focus(); }}
        className={cn(
          'fixed inset-x-0 bottom-0 top-topbar z-190',
          backdrop === 'apps' ? 'bg-apps-backdrop opacity-50' : 'bg-flyout-backdrop opacity-70',
        )}
      />
      <div
        ref={panel}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        data-zf-flyout
        className={cn(
          'fixed top-topbar end-0 bottom-0 z-200 box-border flex flex-col w-flyout max-w-full',
          'bg-surface-default shadow-flyout outline-none',
          'animate-flyout-in motion-reduce:animate-none',
          className,
        )}
      >
        {caretX !== null ? (
          <span
            aria-hidden
            style={{ left: caretX }}
            className={cn(
              'absolute top-0 z-10 size-flyout-caret -translate-x-1/2 -translate-y-1/2 rotate-45',
              'border border-solid border-flyout-caret-edge border-b-0 border-e-0',
              CARET[caret],
            )}
          />
        ) : null}
        <div className="relative flex flex-col flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </>,
    document.body,
  );
}

export interface FlyoutHeaderProps {
  title: ReactNode;
  /** The band's fill: #F7F7FE (`band`), #F9F9FB (`soft`) or white. */
  tone?: 'band' | 'soft' | 'plain';
  /** `tall` — All Zoho Apps' 65px header, centred. */
  size?: 'default' | 'tall';
  /** Controls between the title and the close button — Manage, Mark All as Read. */
  actions?: ReactNode;
  onClose: () => void;
  /** The close button's name. Books: "Close". */
  closeLabel?: string;
  /** A row under the title — Notifications' tabs. */
  children?: ReactNode;
  className?: string;
}

export function FlyoutHeader({
  title, tone = 'band', size = 'default', actions, onClose, closeLabel = 'Close', children, className,
}: FlyoutHeaderProps) {
  return (
    <div className={cn(
      'sticky top-0 z-1 flex flex-col flex-none px-10 border-0 border-b border-solid border-flyout-rule',
      tone === 'band' ? 'bg-flyout-band' : tone === 'soft' ? 'bg-flyout-soft' : 'bg-surface-default',
      className,
    )}>
      <div className={cn('flex items-center gap-5',
        size === 'tall' ? 'h-flyout-head' : 'pt-10 pb-5')}>
        <h2 className="m-0 flex-1 min-w-0 truncate text-subheading font-medium text-text-default">{title}</h2>
        {actions}
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className={cn(
            'grid flex-none place-items-center size-icon-button p-0 rounded-md border-0 bg-transparent',
            'text-flyout-close cursor-pointer hover:bg-surface-hover',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        >
          {/*  Books' `close-icon`, red, 12px. */}
          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
            <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
          </svg>
        </button>
      </div>
      {children}
    </div>
  );
}
