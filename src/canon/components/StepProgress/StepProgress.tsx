import { cn } from '../../utils/cn';

/**
 * STEP PROGRESS — how many of a FIXED, COUNTABLE set of steps are done.
 *
 * ── WHY THIS IS NOT `Progress` ───────────────────────────────────────────────
 * `Progress` answers "how far along is this?" with a fraction of a continuous
 * track. This answers "how many of these five are done?", and the difference is
 * not presentational:
 *
 *   · its domain is the integers 0..total, not 0-100. A continuous bar at 20%
 *     invites a caller to pass 23% — which cannot happen, because a step is
 *     either done or it is not;
 *   · it is `role="group"` with a text label, NOT `role="progressbar"`. A
 *     progress bar announces a percentage, and "1 of 5 steps completed" is the
 *     thing the user actually wants read back;
 *   · the segment count is the CONTENT. Five blocks is five steps — the reader
 *     can count them without reading a number, which is the whole reason the
 *     design draws segments rather than a bar.
 *
 * `Progress`'s own docstring says it exists so "the next component that needs
 * one does not draw a second", and that is honoured: nothing here draws a
 * continuous track. It draws a row of discrete states, which is a different
 * shape with a different contract, and fusing the two would give one component
 * a `segments?: number` prop that silently changes its ARIA role.
 *
 * ── THE SEGMENTS ARE ON THE SCALE ────────────────────────────────────────────
 * 10 x 6 with a 2px gap — `space/5`, `space/3` and `space/1`. The reference
 * measures 11 x 7, which is off the 2px step scale in both axes and would need
 * two named chrome tokens to express. At this size the difference is one device
 * pixel per segment on a decoration whose only job is to be countable, so it
 * goes on the scale instead. A named token here would be geometry invented to
 * match a screenshot rather than geometry anything depends on.
 *
 * ── THE SEGMENTS ARE NOT THE GUARANTEE, AND CANNOT BE ────────────────────────
 * A remaining segment is `surface/sunken` — the same track role `Progress`
 * uses — and against the `surface/default` it sits on that is **1.12:1 in Light
 * and 1.05:1 in Dark**. Nothing in the neutral ramp reaches 3:1 in either pane;
 * the best available (`icon/disabled`) is 2.13 / 2.38. So the remaining
 * segments cannot be made to pass 1.4.11 by choosing a different role, and
 * CLAUDE.md is explicit that this ramp gap — open items 12 and 35, the same one
 * `border/default` sits in at 1.31:1 — is not to be papered over per component.
 *
 * It therefore is not. What carries the fact instead:
 *
 *   · `label` is REQUIRED and the accessible name is a COUNT, not a
 *     percentage — "Zoho Books setup: 1 of 5 steps completed";
 *   · every caller renders the count in text beside the segments. That is a
 *     condition of using this component, not a decoration the caller may drop;
 *   · in `forced-colors` both fills flatten to one box, so the segments take an
 *     explicit border — countable in the one mode where no background survives.
 *
 * Read the docstring above in that light: the segments are what makes the count
 * legible at a glance to someone who can see them, and the label is what makes
 * it available to everyone else. Logged in docs/BACKLOG.md §2.x with the
 * decision the system owes it.
 */
export interface StepProgressProps {
  /** How many steps are done. Clamped into 0..total. */
  value: number;
  /** How many steps there are. The number of segments drawn. */
  total: number;
  /**
   * Names what is being completed — "Zoho Books setup", never "Progress".
   * Required: the segments are shapes, and a group of shapes with no name
   * announces as nothing at all.
   */
  label: string;
  className?: string;
}

export function StepProgress({
  value, total, label, className,
}: StepProgressProps) {
  //  `total` is floored at 1: a zero-step checklist is a caller bug, and the
  //  honest failure is one empty segment rather than an empty element that
  //  looks like a layout fault.
  const steps = Math.max(1, Math.trunc(total));
  const done = Math.max(0, Math.min(steps, Math.trunc(value)));

  return (
    <div
      role="group"
      //  The name carries the COUNT, not a percentage. A screen reader user gets
      //  "1 of 5 steps completed" rather than "20%", which is the fact the
      //  segments are drawing.
      aria-label={`${label}: ${done} of ${steps} steps completed`}
      className={cn('flex items-center gap-1', className)}
    >
      {Array.from({ length: steps }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn(
            'w-5 h-3 rounded-xs shrink-0',
            //  `success/default` for done, not `primary/default`: a completed
            //  step is a completed thing, and the ramp's primary is the app's
            //  action colour — a row of five blue blocks reads as five links.
            i < done ? 'bg-success-default' : 'bg-surface-sunken',
            //  Both fills are backgrounds and backgrounds flatten, so the
            //  remaining segments would vanish. An outline keeps all five
            //  countable, which is the one thing this component must not lose.
            'forced-colors:border forced-colors:border-solid',
          )}
        />
      ))}
    </div>
  );
}
