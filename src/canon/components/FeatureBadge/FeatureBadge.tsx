import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { Icon, type IconName } from '../../icons';

/**
 * FEATURE BADGE — "this part of the product is new", beside the thing that is.
 *
 * ── WHY NOT `StatusBadge` ────────────────────────────────────────────────────
 * `StatusBadge` is defined as "the current state of a RECORD", and its fourteen
 * statuses are all points in a record's life — `draft`, `submitted`, `overdue`,
 * `void`. "New" is not one of those and could not be added honestly:
 *
 *   · it describes the SOFTWARE, not the data. An invoice is never "new" in the
 *     way a VAT filing feature is, and a status column that could render it
 *     would be describing two different subjects in one column;
 *   · it has no workflow position. §2.1.7's check orders the status fills
 *     light-to-dark in the order a record moves through them; "new" has no
 *     place in that order and would break the ladder the generator verifies;
 *   · it needs a leading glyph, and `StatusBadge` has none by design — its
 *     children go straight into a truncating `Text`.
 *
 * So it is its own component with its own contract, and `StatusBadge` keeps the
 * one subject it had. The two are not interchangeable and nothing should make
 * them look it.
 *
 * ── IT IS AN ANNOUNCEMENT, NOT A CONTROL ─────────────────────────────────────
 * Never interactive, exactly like `StatusBadge`. If "New" should take you
 * somewhere, the thing it is labelling is the link — a badge that is sometimes
 * clickable is a badge nobody knows to click.
 *
 * ── THE FILL IS INVERSE, AND THAT IS THE POINT ───────────────────────────────
 * `surface/inverse` with `text/inverse` on it: near-black in Light and near-white
 * in Dark. It is the one badge in the system that inverts, because its job is to
 * be the highest-contrast thing on a card full of tinted panels — the sixteen
 * status tints are all pale by design and a seventeenth pale pill would not read
 * as an announcement. The pairing is the same two roles the inverse surface
 * already guarantees for each other, so it cannot drift out of contrast.
 */
export interface FeatureBadgeProps {
  /**
   * A leading glyph. `sparkle` is the one the reference draws; any roster name
   * works. Omitted, the badge is the label alone.
   */
  icon?: IconName;
  /** The visible label — "New", "Beta", "Early access". The only thing carrying the meaning. */
  children: ReactNode;
  className?: string;
}

export function FeatureBadge({ icon, children, className }: FeatureBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center gap-2 shrink-0',
        //  `h-badge` and `max-w-badge-max` are StatusBadge's own tokens, reused
        //  rather than re-measured: two badges of different heights on one line
        //  is the drift the chrome tokens exist to prevent. The radius is `sm`
        //  for the same reason.
        'h-badge max-w-badge-max px-3 rounded-sm',
        'bg-surface-inverse',
        //  Backgrounds flatten in forced-colors and the inverse fill goes with
        //  them, taking the label's contrast. A border keeps the pill a pill.
        'forced-colors:border forced-colors:border-solid',
        className,
      )}
    >
      {icon ? (
        //  DECORATIVE — no `label`. The word beside it already says "New", and
        //  an accessible name here would have a screen reader read the glyph and
        //  the label as two separate things.
        <Icon name={icon} size="xs" tone="inverse" />
      ) : null}
      <Text size="body-sm" weight="medium" as="span" tone="inverse" truncate>
        {children}
      </Text>
    </span>
  );
}
