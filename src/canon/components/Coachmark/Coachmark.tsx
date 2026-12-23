import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, RefObject } from 'react';
import { Button } from '../Button/Button';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * COACHMARK — "do THIS first", pointed at the control that does it.
 *
 * zf-design-cannon.md §2.15 names a Popover that is really a coach mark — a
 * callout with a nose — and nothing in the canon had built it. Settings > AI
 * Integration needs exactly that: "Connect with Claude" is locked until MCP is
 * switched on, and pressing it should SHOW the switch rather than explain it.
 *
 * ── THE PAGE DIMS, THE TARGET DOES NOT ──────────────────────────────────────
 * One element, the spot, sits over the target with a ring spread past any
 * viewport (`shadow-coach-cutout`, painted in overlay/scrim). The ring IS the
 * dimmed page and the spot's inside is the hole, so the target reads at full
 * contrast with no mask, no clip-path and no four-panel frame to keep aligned.
 *
 * ── WHAT A CLICK MEANS ──────────────────────────────────────────────────────
 * On the spot: the user did what was asked, so `onTargetActivate` — the screen
 * carries on (here: opens the enable dialog). Anywhere else on the dim:
 * `onDismiss`. The spot is a real hit area rather than a hole the click falls
 * through, because a click that passes through to the toggle underneath would
 * also have to close the coach in the same tick, and two state changes from
 * one click race.
 *
 * ── A NATIVE <dialog>, LIKE Modal AND SidePanel ─────────────────────────────
 * `showModal()` puts it in the TOP LAYER, so no ancestor's stacking context or
 * `overflow` can clip the dim, and makes the page behind it inert. It is NOT
 * portalled: a portal to <body> would leave a `data-theme="dark"` panel and
 * render the callout Light. The ::backdrop is transparent — the spot's ring is
 * the dim — and Escape arrives as `cancel`, handled the way Modal handles it.
 *
 * The callout is an `alertdialog` inside it. Its one button takes focus on open
 * and Tab stays on it; focus goes back to whatever had it when the coach opened.
 */

export interface CoachmarkProps {
  open: boolean;
  /** The control being pointed at. The spot is drawn around it. */
  anchor: RefObject<HTMLElement | null>;
  title: string;
  description: string;
  /** The one button — "Ok, got it". Dismisses. */
  actionLabel: string;
  onDismiss: () => void;
  /** A click on the spot itself: the user did the thing. Omit and it dismisses. */
  onTargetActivate?: () => void;
  className?: string;
}

/*  Behaviour constants, not design values: how far the spot clears the target,
    how far the callout sits from the spot, and the viewport margin it keeps. */
const SPOT_PAD = 8;
const GAP = 12;
const MARGIN = 16;
const NOSE_INSET = 20;

interface Placement {
  spot: { top: number; left: number; width: number; height: number };
  callout: { top: number; left: number };
  noseX: number;
  above: boolean;
}

export function Coachmark({
  open, anchor, title, description, actionLabel, onDismiss, onTargetActivate, className,
}: CoachmarkProps) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [place, setPlace] = useState<Placement | null>(null);

  //  An effect event: it reads the latest anchor and callout without being a
  //  dependency, so the listeners below subscribe once per open, not per render.
  const measure = useEffectEvent(() => {
    const target = anchor.current;
    const callout = calloutRef.current;
    if (!target || !callout) return;
    const r = target.getBoundingClientRect();
    const spot = {
      top: r.top - SPOT_PAD, left: r.left - SPOT_PAD,
      width: r.width + SPOT_PAD * 2, height: r.height + SPOT_PAD * 2,
    };
    const w = callout.offsetWidth;
    const h = callout.offsetHeight;
    //  Starts at the spot's left edge and runs right, clamped into the viewport.
    //  Books' MCP switch LEADS its card header, so the natural reading line is
    //  from the switch outwards.
    const left = Math.max(MARGIN, Math.min(spot.left, window.innerWidth - w - MARGIN));
    const below = spot.top + spot.height + GAP;
    const above = below + h > window.innerHeight - MARGIN && spot.top - GAP - h >= MARGIN;
    const centre = r.left + r.width / 2 - left;
    setPlace({
      spot,
      callout: { top: above ? spot.top - GAP - h : below, left },
      noseX: Math.min(Math.max(centre, NOSE_INSET), w - NOSE_INSET),
      above,
    });
  });

  //  Open into the top layer, bring the target into view, measure — all before
  //  paint, so the callout never flashes at 0,0.
  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      el.showModal();
      anchor.current?.scrollIntoView({ block: 'nearest' });
      measure();
      okRef.current?.focus();
    }
    if (!open && el.open) {
      el.close();
      setPlace(null);
      returnTo.current?.focus?.();
    }
  }, [open, anchor]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', measure);
    //  Capture, so a scroll in ANY ancestor — the settings panel scrolls, not
    //  the window — moves the spot with the target.
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open]);

  //  Escape. Modal's §10.4 lesson: a non-cancelable `cancel` closes the dialog
  //  whatever we do, so let `close` report it rather than reporting it twice.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const onCancel = (e: Event) => {
      if (!e.cancelable) return;
      e.preventDefault();
      onDismiss();
    };
    const onClose = () => { if (open) onDismiss(); };
    el.addEventListener('cancel', onCancel);
    el.addEventListener('close', onClose);
    return () => {
      el.removeEventListener('cancel', onCancel);
      el.removeEventListener('close', onClose);
    };
  }, [open, onDismiss]);

  const onClick = (e: ReactMouseEvent) => {
    if (calloutRef.current?.contains(e.target as Node)) return;
    const s = place?.spot;
    const onSpot = s && e.clientX >= s.left && e.clientX <= s.left + s.width
      && e.clientY >= s.top && e.clientY <= s.top + s.height;
    if (onSpot) (onTargetActivate ?? onDismiss)(); else onDismiss();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'Tab') { e.preventDefault(); okRef.current?.focus(); }
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        //  `hidden open:block` — Modal's note: a bare display class overrides
        //  the UA's `dialog:not([open]) { display: none }` and the layer would
        //  render shut. Full-viewport, no box of its own: the spot and the
        //  callout are positioned inside it.
        'hidden open:block fixed inset-0 m-0 p-0 w-screen h-dvh max-w-none max-h-none',
        'bg-transparent border-0 overflow-visible backdrop:bg-transparent',
        !place && 'invisible',
        className,
      )}
    >
      <div
        aria-hidden
        className="fixed rounded-lg shadow-coach-cutout cursor-pointer"
        style={place ? place.spot : undefined}
      />

      <div
        ref={calloutRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${uid}-t`}
        aria-describedby={`${uid}-d`}
        className={cn(
          'fixed w-coach box-border p-8 rounded-xl',
          'bg-surface-default border border-border-default shadow-popover',
        )}
        style={place ? place.callout : undefined}
      >
        {/*  The nose: a square turned 45°, half of it under the callout. Its
             two outer edges carry the callout's border so it reads as one
             shape; the inner two are hidden under the callout's own fill. */}
        <span
          aria-hidden
          className={cn(
            'absolute size-5 -translate-x-1/2 rotate-45 bg-surface-default border-border-default',
            place?.above
              ? '-bottom-3 border-e border-b'
              : '-top-3 border-s border-t',
          )}
          style={place ? { left: place.noseX } : undefined}
        />
        <Stack gap={4}>
          <Text id={`${uid}-t`} size="body" weight="semibold">{title}</Text>
          <Text id={`${uid}-d`} size="body-sm" tone="secondary">{description}</Text>
          <div className="mt-2">
            <Button ref={okRef} size="sm" onClick={onDismiss}>{actionLabel}</Button>
          </div>
        </Stack>
      </div>
    </dialog>
  );
}
