import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * PATTERN BAND — a page's top band with a faint repeating illustration behind
 * whatever it holds.
 *
 * Built for Books' Home, where the greeting and the home tabs sit on a strip of
 * line-drawn finance doodles (zohobooks_web home.scss .home-tab-sticky.books-bg,
 * home-header-bg-books.svg, repeat-x).
 *
 * ── THE PATTERN IS A MASK, NOT A PICTURE ────────────────────────────────────
 * Books paints the SVG as a background image, so its ink is fixed at #EEF —
 * near-invisible on white, and a glaring lavender scribble on a dark pane. Here
 * the SVG is the MASK of a layer filled with `border/divider`: the shapes come
 * from the file and the colour from the theme, so the doodles are the faint
 * rule colour in both panes. Light's divider is #E9EAF5, 5 levels from Books'
 * #EEF.
 *
 * ── ONLY THE TOP OF IT ──────────────────────────────────────────────────────
 * The pattern layer is `chrome/pattern-band` tall (133, the SVG's own height)
 * at the band's top edge, however tall the band's content runs. So one
 * PatternBand can wrap a whole page and still paint only behind its header
 * strip, as Books' sticky header does, without the doodles stretching down it.
 *
 * Decorative throughout: `aria-hidden`, under the content (`-z-10` in its own
 * stacking context), and never the only carrier of anything.
 */

export interface PatternBandProps {
  /** A single-colour SVG from `public/`, used as a mask. Repeats horizontally across the top 133. */
  pattern: string;
  children: ReactNode;
  className?: string;
}

export function PatternBand({ pattern, children, className }: PatternBandProps) {
  const mask = `url("${pattern}")`;
  return (
    <div className={cn('relative isolate', className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-pattern-band -z-10 bg-border-divider"
        style={{
          maskImage: mask, WebkitMaskImage: mask,
          maskRepeat: 'repeat-x', WebkitMaskRepeat: 'repeat-x',
          maskSize: 'auto 100%', WebkitMaskSize: 'auto 100%',
        }}
      />
      {children}
    </div>
  );
}
