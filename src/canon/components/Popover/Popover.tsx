import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

/**
 * POPOVER — a panel anchored under the control that opened it, in Books' shared
 * dropdown style (zohobooks_web dropdown.scss, app-variables.scss): white,
 * padding 4, radius 6, a 1px #EBEAF2 edge and `0 7px 12px #D7D5E2`, at most
 * 400 tall and scrolling past that. It sits 2px below the trigger (the popper
 * gap) plus the menu's own top margin — 5 for most, 15 for Recent Activities
 * (`gap`), aligned to the trigger's start or end edge (`placement`).
 *
 * ── IT TAKES NO LAYOUT SLOT ──────────────────────────────────────────────────
 * Portalled to <body> and `position: fixed`. Rendered in place it would be a
 * flex item of whatever row holds its trigger — the bug `Menu`'s wrapper had,
 * where opening Home's location picker pushed the helpline sideways — and the
 * top bar clips its overflow, so it would be cut off besides.
 *
 * Outside a pointer press or Escape closes it; Escape also returns focus to
 * the trigger. Focus moves to the first focusable thing inside on open.
 */

export interface PopoverProps {
  /** The element it hangs from — a TopBar handler hands it over. */
  anchor: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  /** Its accessible name. */
  label: string;
  /** Which edge of the trigger it lines up with. */
  placement?: 'bottom-start' | 'bottom-end';
  /** `near` — Books' `.mt-2` (5 + 2). `far` — `.mt-4` (15 + 2), Recent Activities. */
  gap?: 'near' | 'far';
  /**
   * `menu` hugs its rows between 240 and 300 (Recent Activities). `wide` is the
   * search scope list's 335. `auto` sizes to the content (Quick Create).
   */
  width?: 'menu' | 'wide' | 'auto';
  /** `flush` drops the 4px inset, for content that draws its own padding. */
  inset?: 'default' | 'flush';
  children: ReactNode;
  className?: string;
}

const WIDTH = {
  menu: 'min-w-dropdown-min max-w-dropdown-max',
  wide: 'w-dropdown-wide',
  auto: 'w-max max-w-qc-max',
};

export function Popover({
  anchor, open, onClose, label, placement = 'bottom-start', gap = 'near', width = 'menu',
  inset = 'default', children, className,
}: PopoverProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left?: number; right?: number } | null>(null);

  const place = useCallback(() => {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    //  The gap is a token, read back so placement and paint agree.
    const g = parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue(gap === 'far' ? '--zf-chrome-popover-far' : '--zf-chrome-popover-near')) || 0;
    setPos(placement === 'bottom-end'
      ? { top: r.bottom + g, right: window.innerWidth - r.right }
      : { top: r.bottom + g, left: r.left });
  }, [anchor, gap, placement]);

  //  Measured in a frame callback rather than in the effect body, so the first
  //  paint is the panel parked off-screen and the second is it in place.
  useLayoutEffect(() => {
    if (!open) return undefined;
    const raf = requestAnimationFrame(place);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, place]);

  //  Focus moves to the PANEL on open, not its first row: a focused row draws
  //  as highlighted, and Books opens its menus with nothing highlighted. The
  //  arrow keys then step into the rows (`onPanelKey`); Tab reaches them too.
  useEffect(() => {
    if (!open || !pos) return;
    const el = panel.current;
    if (!el || el.contains(document.activeElement)) return;
    el.focus({ preventScroll: true });
  }, [open, pos]);

  const onPanelKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.target !== panel.current) return;
    const rows = [...(panel.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input',
    ) ?? [])];
    if (!rows.length) return;
    if (e.key === 'ArrowDown' || e.key === 'Home') { e.preventDefault(); rows[0].focus(); }
    if (e.key === 'ArrowUp' || e.key === 'End') { e.preventDefault(); rows[rows.length - 1].focus(); }
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || anchor?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
      anchor?.focus();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, anchor, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onPanelKey}
      data-zf-popover
      style={{ top: pos?.top ?? -9999, left: pos?.left, right: pos?.right }}
      className={cn(
        'fixed z-200 box-border flex flex-col outline-none',
        'max-h-dropdown-tall overflow-y-auto overscroll-contain',
        'bg-surface-default rounded-md border border-solid border-dropdown-border shadow-dropdown',
        inset === 'default' && 'p-2',
        WIDTH[width],
        className,
      )}
    >
      {children}
    </div>,
    document.body,
  );
}
