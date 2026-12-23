import { cn } from '../../utils/cn';
import { SERIES_BG } from '../../utils/chart';
import type { SeriesSlot } from '../../utils/chart';

/**
 * CHART KEY — the small square that ties a figure to a mark: Books' Cash Flow
 * summary prints "■ Cash as on 01/04/2026", "■ Incoming", "■ Outgoing" beside
 * the chart, each square in the colour it stands for (cash-flow.hbs, #dot).
 *
 * dataviz: text never wears the data colour, so identity rides a mark BESIDE
 * the text — this one. It is decorative (`aria-hidden`); the words beside it
 * carry the meaning.
 *
 * `slot` for a chart series (chart/1–5). `tone` for a figure that is a
 * direction rather than a series: `success` money in, `danger` money out,
 * `neutral` a balance at a point in time. Books' #1FC281 / #D64D5B / #BCBCD1.
 */

export interface ChartKeyProps {
  slot?: SeriesSlot;
  tone?: 'neutral' | 'success' | 'danger';
  className?: string;
}

const toneMap = {
  neutral: 'bg-border-strong',
  success: 'bg-success-default',
  danger: 'bg-danger-default',
} as const;

export function ChartKey({ slot, tone = 'neutral', className }: ChartKeyProps) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-4 flex-none rounded-xs', slot ? SERIES_BG[slot - 1] : toneMap[tone], className)}
    />
  );
}
