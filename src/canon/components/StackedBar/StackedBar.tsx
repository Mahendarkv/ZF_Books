import { useState } from 'react';
import type { ReactNode } from 'react';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';
import { SERIES_BG } from '../../utils/chart';
import type { SeriesSlot } from '../../utils/chart';

/**
 * STACKED BAR — one whole, split into parts, with a legend that names each part
 * and its amount. dataviz's "segmented bar": no baseline, so no square end.
 *
 * Built for Books' Total Receivables and Total Payables, where the whole is
 * what you are owed (or owe) and the parts are Current and Overdue
 * (zohobooks_web templates/components/dashboard/invoice-aging.hbs).
 *
 * ── THE NUMBERS ARE IN THE LEGEND, NOT ON THE BAR ───────────────────────────
 * Books prints "Current : ₹0.00" and "Overdue : ₹11,122.00 ▾" under the bar,
 * and that IS the reading: the bar is the at-a-glance proportion, the legend is
 * the value. So the bar is the THIN segmented bar (no text inside), and each
 * segment's name, amount and share are also on hover and in its accessible name.
 *
 * ── GEOMETRY ────────────────────────────────────────────────────────────────
 *   20 tall with 2px corners — Books' ComparatorbarChart (@height 20,
 *   @barBorderRadius 2) — and a 2px surface gap between parts.
 *   Widths proportional; a part at zero draws nothing.
 *   All parts zero → an empty `surface/sunken` track, which is what Books shows
 *   for "Total Unpaid Bills ₹0.00". An empty bar is still a reading: nothing owed.
 *
 * Colour follows the PART, never its rank: `slot` is fixed per part by the
 * caller, so Overdue is chart/5 whether it is the larger part or zero.
 */

export interface StackedBarSegment {
  id: string;
  label: string;
  value: number;
  /** The categorical slot, chart/1–5. Fixed per part, not per position. */
  slot: SeriesSlot;
  /**
   * After the legend's value — Books' ▾ on Overdue, which opens the aging
   * buckets. A control, so it is not inside the label's text.
   */
  trailing?: ReactNode;
}

export interface StackedBarProps {
  segments: StackedBarSegment[];
  /** Formats every amount — the legend, the hover, the accessible name. */
  format: (n: number) => string;
  /** Names the bar for assistive tech — "Total unpaid invoices by age". */
  label: string;
  className?: string;
}

export function StackedBar({ segments, format, label, className }: StackedBarProps) {
  const [hover, setHover] = useState<string | null>(null);
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const shown = segments.filter((s) => s.value > 0);
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0);
  const describe = (s: StackedBarSegment) => `${s.label}: ${format(s.value)} (${pct(s.value)}%)`;

  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <div
        role="img"
        aria-label={`${label}. ${segments.map(describe).join(', ')}`}
        //  Books' comparator: a 25 bar in a 20 viewBox from a 4 top margin, so
        //  16 shows, the top corners round at 2 and the bottom ones are clipped
        //  square. The parts abut — Books draws no gap between them.
        className="flex h-8 w-full overflow-hidden rounded-t-xs bg-surface-sunken"
      >
        {shown.map((s) => (
          <span
            key={s.id}
            title={describe(s)}
            onPointerEnter={() => setHover(s.id)}
            onPointerLeave={() => setHover(null)}
            className={cn(
              'h-full min-w-1 transition-opacity motion-reduce:transition-none',
              SERIES_BG[s.slot - 1],
              hover && hover !== s.id && 'opacity-60',
            )}
            style={{ flexGrow: s.value, flexBasis: 0 }}
          />
        ))}
      </div>

      {/*  Books' legend is 15 (`font-medium`), a retired size here; 14 is the
           nearest step on the scale. */}
      <ul className="m-0 p-0 list-none flex flex-wrap items-center gap-x-12 gap-y-4">
        {segments.map((s) => (
          <li key={s.id} className="flex items-center gap-3">
            <span aria-hidden className={cn('size-4 flex-none rounded-xs', SERIES_BG[s.slot - 1])} />
            <Text as="span" size="body-lg" tone="secondary">{s.label} :</Text>
            <Text as="span" size="body-lg" weight="medium" className="tabular-nums">{format(s.value)}</Text>
            {s.trailing}
          </li>
        ))}
      </ul>
    </div>
  );
}
