import { useId, useState } from 'react';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';
import { SERIES_BG, SERIES_FILL, compactINR, niceTicks, useElementWidth } from '../../utils/chart';
import type { SeriesSlot } from '../../utils/chart';
import { ChartTooltip } from '../../utils/ChartTooltip';

/**
 * BAR CHART — a few series compared across categories, as grouped columns.
 *
 * Built for Books' Income and Expense panel (zohobooks_web components/
 * dashboard/profit-loss): income and expense, side by side, month by month.
 *
 * ── dataviz, applied ────────────────────────────────────────────────────────
 *   Columns ≤ 24 wide, never filling their slot — the band's leftover is air.
 *   4px rounded at the data end, SQUARE at the baseline.
 *   A 2px surface gap between the columns of a group, never a stroke.
 *   A legend for two or more series, rect swatches to mirror the marks.
 *   One axis. Two measures of different scale are two charts, not this one.
 *
 * Hover is per CATEGORY, not per column: the band lights and the readout lists
 * every series in it, so comparing income with expense for March takes one
 * hover, not two.
 */

export interface BarChartSeries {
  id: string;
  label: string;
  slot: SeriesSlot;
  /** One value per category, in the categories' order. */
  values: number[];
}

export interface BarChartProps {
  categories: string[];
  series: BarChartSeries[];
  format: (n: number) => string;
  formatTick?: (n: number) => string;
  /** Names the chart — "Income and expense by month, this fiscal year". */
  label: string;
  height?: number;
  /**
   * Books' bar chart (profit-loss): bars about 16 wide, 1px apart, every corner
   * at 2, dashed gridlines, ~7 ticks — and no legend row, because Books keys the
   * series with the totals above the chart. `default` is dataviz's.
   */
  appearance?: 'default' | 'books';
  className?: string;
}

const M = { top: 8, right: 8, bottom: 28, left: 52 };
const BAR_MAX = 24;
const GAP = 2;
const R = 4;

/** A column with its data end rounded and its baseline end square. */
function column(x: number, w: number, yTop: number, yBase: number): string {
  const h = yBase - yTop;
  if (h <= 0) return '';
  const r = Math.min(R, w / 2, h);
  return `M${x},${yBase} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + w - r} Q${x + w},${yTop} ${x + w},${yTop + r} V${yBase} Z`;
}

export function BarChart({
  categories, series, format, formatTick = compactINR, label, height = 220, appearance = 'default', className,
}: BarChartProps) {
  const books = appearance === 'books';
  const barMax = books ? 16 : BAR_MAX;
  const gap = books ? 1 : GAP;
  const uid = useId();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const all = series.flatMap((s) => s.values);
  const ticks = niceTicks(0, Math.max(...all, 0), books ? 6 : 4);
  const hi = ticks[ticks.length - 1] || 1;
  const plotW = Math.max(0, width - M.left - M.right);
  const plotH = height - M.top - M.bottom;
  const band = categories.length ? plotW / categories.length : plotW;
  const k = series.length;
  const barW = Math.max(2, Math.min(barMax, (band * 0.6 - gap * (k - 1)) / Math.max(k, 1)));
  const groupW = barW * k + gap * (k - 1);
  const y = (v: number) => M.top + ((hi - v) / hi) * plotH;
  //  Books' two-line month labels are narrow ('Apr' over '2026'), so all twelve fit.
  const every = Math.max(1, Math.ceil((categories.length * (books ? 26 : 40)) / Math.max(plotW, 1)));

  return (
    <div className={cn('flex flex-col gap-8', className)}>
      {/*  Legend first, above the plot: the reader knows which colour is which
           before reading a single column. Books keys the series with its totals
           row instead, so `books` leaves it to the screen. */}
      <ul className={cn('m-0 p-0 list-none flex flex-wrap items-center gap-x-10 gap-y-2', books && 'sr-only')}>
        {series.map((s) => (
          <li key={s.id} className="flex items-center gap-3">
            <span aria-hidden className={cn('size-4 flex-none rounded-xs', SERIES_BG[s.slot - 1])} />
            <Text as="span" size="body-sm" tone="secondary">{s.label}</Text>
          </li>
        ))}
      </ul>

      <div ref={ref} className="relative w-full">
        <svg width={width} height={height} role="img" aria-labelledby={`${uid}-l`} className="block overflow-visible">
          <title id={`${uid}-l`}>{label}</title>
          {hover !== null ? (
            <rect x={M.left + band * hover} y={M.top} width={band} height={plotH} className="fill-surface-hover" />
          ) : null}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + plotW} y1={y(t)} y2={y(t)} className="stroke-border-divider" strokeWidth={1}
                strokeDasharray={books ? '2 3' : undefined} shapeRendering="crispEdges" />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-text-tertiary text-caption tabular-nums">
                {formatTick(t)}
              </text>
            </g>
          ))}
          {categories.map((c, i) => {
            const x0 = M.left + band * i + (band - groupW) / 2;
            return (
              <g key={c}>
                {series.map((s, j) => (
                  books ? (
                    <rect key={s.id} x={x0 + j * (barW + gap)} y={y(s.values[i] ?? 0)} width={barW}
                      height={Math.max(0, y(0) - y(s.values[i] ?? 0))} rx={2} className={SERIES_FILL[s.slot - 1]} />
                  ) : (
                    <path key={s.id} d={column(x0 + j * (barW + gap), barW, y(s.values[i] ?? 0), y(0))} className={SERIES_FILL[s.slot - 1]} />
                  )
                ))}
                {i % every === 0 ? (
                  <text x={M.left + band * i + band / 2} y={height - (books && c.includes(' ') ? 20 : 8)} textAnchor="middle" className="fill-text-tertiary text-caption">
                    {/*  Books splits "Apr 2026" over two lines, the year beneath. */}
                    {books && c.includes(' ') ? (
                      <>
                        <tspan x={M.left + band * i + band / 2}>{c.split(' ')[0]}</tspan>
                        <tspan x={M.left + band * i + band / 2} dy="1.2em">{c.split(' ').slice(1).join(' ')}</tspan>
                      </>
                    ) : c}
                  </text>
                ) : null}
                {/*  The band is the hit target — bigger than any column in it. */}
                <rect
                  x={M.left + band * i} y={M.top} width={band} height={plotH} fill="transparent"
                  onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>

        {hover !== null ? (
          <ChartTooltip
            x={M.left + band * hover + band / 2 + (M.left + band * hover > width * 0.6 ? -band / 2 : band / 2)}
            y={M.top + plotH / 3}
            title={categories[hover]}
            placement={M.left + band * hover > width * 0.6 ? 'left' : 'right'}
            rows={series.map((s) => ({ slot: s.slot, label: s.label, value: format(s.values[hover] ?? 0) }))}
          />
        ) : null}

        {/*  The table view, hidden. The WRAPPER carries `sr-only`, not the
            table: a table ignores `height: 1px` and keeps its rows' height,
            so an sr-only <table> still adds ~280px of scrollable overflow and
            made every dashboard panel holding a chart scroll. */}
        <div className="sr-only">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">Period</th>{series.map((s) => <th key={s.id} scope="col">{s.label}</th>)}</tr></thead>
            <tbody>
              {categories.map((c, i) => (
                <tr key={c}><th scope="row">{c}</th>{series.map((s) => <td key={s.id}>{format(s.values[i] ?? 0)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
