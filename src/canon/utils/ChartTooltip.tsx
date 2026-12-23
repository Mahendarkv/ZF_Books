import { Text } from '../primitives';
import { cn } from './cn';
import { SERIES_BG } from './chart';
import type { SeriesSlot } from './chart';

/**
 * The one hover readout every chart shares. Internal — not an `@canon` export.
 *
 * dataviz's rules, applied: VALUES LEAD (the value is the strong, high-contrast
 * text and the series name follows, the legend's hierarchy inverted), every
 * series at that X in one box, and LINE KEYS — a short stroke of the series
 * colour — not filled boxes. Text never wears the series colour.
 *
 * `pointer-events-none`, so the pointer underneath keeps driving the hover and
 * the tooltip never steals it and flickers.
 */
export interface ChartTooltipRow {
  slot: SeriesSlot;
  label: string;
  value: string;
}

export function ChartTooltip({
  x, y, title, rows, placement = 'right',
}: { x: number; y: number; title?: string; rows: ChartTooltipRow[]; placement?: 'right' | 'left' }) {
  return (
    <div
      role="presentation"
      className={cn(
        'pointer-events-none absolute z-10 box-border rounded-lg px-6 py-4',
        'bg-surface-default border border-border-default shadow-popover',
        placement === 'left' ? '-translate-x-full -ms-4' : 'ms-4',
        '-translate-y-1/2',
      )}
      style={{ left: x, top: y }}
    >
      {title ? <Text as="span" size="caption" tone="tertiary" className="block mb-2">{title}</Text> : null}
      <div className="flex flex-col gap-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3 whitespace-nowrap">
            <span aria-hidden className={cn('h-1 w-5 flex-none rounded-full', SERIES_BG[r.slot - 1])} />
            <Text as="span" size="body-sm" weight="semibold" className="tabular-nums">{r.value}</Text>
            <Text as="span" size="body-sm" tone="secondary">{r.label}</Text>
          </div>
        ))}
      </div>
    </div>
  );
}
