import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

/**
 * Surface roles. `canvas` is what a page sits on; `default` is the page or card;
 * `sunken` is a recessed well; `raised` is a card above the page; `inverse` is
 * the dark band a step trail sits on.
 *
 * `pressed` is neutral/500, deliberately NOT neutral/400 — §7 of the colours doc
 * records it being added at 400, exactly where `disabled` and `sunken` already
 * sat, so a pressed control and a disabled control were the same colour. The
 * interaction ladder is monotonic in both panes and disabled sits OFF it, which
 * is correct: disabled is not a stronger version of pressed.
 */
const toneMap = {
  canvas: 'bg-surface-canvas',
  default: 'bg-surface-default',
  raised: 'bg-surface-raised',
  sunken: 'bg-surface-sunken',
  /** `surface/band` — a tinted header strip (Books' MCP card while on). */
  band: 'bg-surface-band',
  hover: 'bg-surface-hover',
  pressed: 'bg-surface-pressed',
  selected: 'bg-surface-selected',
  disabled: 'bg-surface-disabled',
  inverse: 'bg-surface-inverse',
} as const;

/** Padding as a step on the 2px scale — same vocabulary as Stack's `gap`. */
const padMap = {
  0: 'p-0',
  2: 'p-2', // 4px
  3: 'p-3', // 6px
  4: 'p-4', // 8px
  5: 'p-5', // 10px
  6: 'p-6', // 12px
  8: 'p-8', // 16px
  10: 'p-10', // 20px
  12: 'p-12', // 24px
} as const;

/**
 * Radius, md §1.5. `md` (6px) is the default — 371 uses, buttons and inputs.
 *
 * Prefer `full` over any half-of-height arithmetic: §1.5 records an avatar drawn
 * with `cornerRadius: 50` on one size and 999 on three others. 999 always
 * resolves to a capsule; 50 is a circle at exactly 100px and a rounded
 * rectangle at every other size.
 */
const radiusMap = {
  //  A ROLE, not a step — `chrome/card` at 10. It sits between `lg` (8) and `xl`
  //  (12) and is deliberately not on the ramp: 10 is a retired scale value and
  //  the guard rejects it inside `--zf-radius-*`. Named so a section cannot be
  //  "about 10" in one screen and 11 in the next.
  card: 'rounded-card',
  none: 'rounded-none',
  xs: 'rounded-xs',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
} as const;

/**
 * Border roles. `default` is 1.31:1 against white and FAILS WCAG 1.4.11 — nine
 * components inherit that failure and the neutral ramp has nothing near 3:1.
 * Open items 12 and 35; do not paper over it per component.
 */
const borderMap = {
  none: '',
  default: 'border border-border-default',
  hover: 'border border-border-hover',
  strong: 'border border-border-strong',
  divider: 'border border-border-divider',
} as const;

/**
 * Elevation. §1 defines no scale (open item 13), so these are the four values
 * actually drawn in the file, promoted to roles in tokens/scale.css so a fifth
 * shadow cannot be invented per component.
 */
const elevationMap = {
  none: '',
  raised: 'shadow-raised',
  popover: 'shadow-popover',
  modal: 'shadow-modal',
  drawer: 'shadow-drawer',
} as const;

/**
 * Decoration. A TINT IN A CORNER, and deliberately the only one.
 *
 * `wash` is the soft rose-to-azure bloom off the end edge — what marks a card as
 * the new thing on a page of otherwise identical cards. It carries NO meaning:
 * the badge beside the title is what says "new", and removing the wash loses
 * nothing a screen reader or a forced-colors user was getting.
 *
 * Three things follow from that, and each is why this is a Surface prop rather
 * than something a screen paints:
 *
 *   · it is `aria-hidden` and `pointer-events-none`, so it is outside the
 *     accessibility tree and cannot eat a click meant for the card;
 *   · it fades to `transparent` before it reaches any label, so it never sits
 *     under text that has to pass 1.4.3 against it — the two stops are light
 *     tints and would fail if text landed on them;
 *   · it vanishes in `forced-colors`, where backgrounds flatten and a
 *     decorative bloom would either disappear anyway or, worse, paint a block
 *     over the card's own text.
 *
 * Its extent is a FRACTION, not a named width. A decoration should hold the
 * same visual weight when the card reflows, and the card's width is the only
 * thing it is ever measured against — a fixed 280 is a third of a narrow card
 * and a tenth of a wide one, which is two different decorations wearing one
 * token.
 */
const decorationMap = {
  none: '',
  wash: 'relative overflow-hidden isolate',
} as const;

export interface SurfaceProps {
  tone?: keyof typeof toneMap;
  pad?: keyof typeof padMap;
  radius?: keyof typeof radiusMap;
  border?: keyof typeof borderMap;
  elevation?: keyof typeof elevationMap;
  /** A decorative corner tint. Never the only carrier of meaning — see `decorationMap`. */
  decoration?: keyof typeof decorationMap;
  grow?: boolean;
  children?: ReactNode;
  className?: string;
}

/**
 * Any panel, card or region needing a background, border, radius or shadow.
 * Centralising those four decisions is what stops eight subtly different cards
 * appearing across the product — md §2.14.3 found one component with three
 * nested cards at radius 16, 11 and 10, two borders and two shadows.
 */
export function Surface({
  tone = 'default', pad = 8, radius = 'md', border = 'none',
  elevation = 'none', decoration = 'none', grow, children, className,
}: SurfaceProps) {
  return (
    <div
      className={cn(
        toneMap[tone], padMap[pad], radiusMap[radius],
        borderMap[border], elevationMap[elevation],
        decorationMap[decoration],
        grow && 'flex-1 min-h-0',
        className,
      )}
    >
      {decoration === 'wash' ? (
        //  BEHIND the content and outside the tree. `-z-10` with `isolate` on
        //  the parent, so the stacking context is the card and the bloom cannot
        //  slide under a neighbouring one.
        //
        //  `bg-linear-to-tl` runs the gradient toward the top-left corner, which
        //  puts the azure stop in the bottom-right and fades it out diagonally
        //  across the card — the direction the reference draws it. Both stops
        //  are roles; `to-transparent` is Tailwind's own keyword and holds no
        //  colour, which is what keeps the fade out of the token layer.
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-y-0 end-0 -z-10 w-1/2',
            //  THE FADE IS HORIZONTAL, AND THAT IS NOT A STYLE CHOICE.
            //
            //  A diagonal (`to-tl`) fade was tried first, because that is the
            //  direction the reference draws the bloom. It cannot work inside a
            //  box: CSS projects every point onto the gradient LINE, so a
            //  corner-to-corner axis puts the transparent stop on ONE corner and
            //  leaves the other three edges painted — which drew a hard vertical
            //  seam down the card wherever this box started. Pulling the stops
            //  in (`to-65%`) moved the seam without removing it, because the
            //  bottom-left corner's projection depends on the box's aspect ratio
            //  and the card's height is not fixed.
            //
            //  Left to right, the transparent stop lands on the whole left EDGE
            //  at every height. There is no seam to tune, and nothing to re-check
            //  when a card grows a third line of text.
            'bg-linear-to-l from-decoration-wash-azure via-decoration-wash-rose via-40% to-transparent',
            'forced-colors:hidden',
          )}
        />
      ) : null}
      {children}
    </div>
  );
}
