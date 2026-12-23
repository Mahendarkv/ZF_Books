import { useId, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../../utils/cn';
import { SERIES_FILL, SERIES_STROKE, compactINR, niceTicks, useElementWidth } from '../../utils/chart';
import type { SeriesSlot } from '../../utils/chart';
import { ChartTooltip } from '../../utils/ChartTooltip';

/**
 * AREA CHART — one quantity over time: a 2px line over a 10% wash, from a
 * zero baseline.
 *
 * Built for Books' Cash Flow panel (zohobooks_web components/dashboard/
 * cash-flow), where the line is the running cash balance month by month across
 * the fiscal year.
 *
 * ── dataviz, applied ────────────────────────────────────────────────────────
 * One series, so NO legend box — the panel's title names it. Ticks are clean
 * (0 / 2 L / 4 L) and in the Indian system the amounts use. Gridlines are
 * `border/divider` hairlines, solid. The wash is anchored to ZERO, not to the
 * bottom of the plot: a negative balance hangs below the zero line, which is
 * the whole point of a cash chart.
 *
 * ── HOVER, AND ITS TWIN ─────────────────────────────────────────────────────
 * A crosshair snaps to the nearest month wherever the pointer is — nobody aims
 * at a 2px line — with a ringed dot and the readout. The same values are in a
 * visually hidden table, so the hover enhances and never gates.
 *
 * The curve is monotone (Fritsch–Carlson): smooth like Books' spline, but it
 * never overshoots between two points, so it never invents a dip below zero that
 * is not in the data.
 */

export interface AreaChartPoint {
  label: string;
  value: number;
}

export interface AreaChartProps {
  data: AreaChartPoint[];
  /** Formats the hover readout and the table — the full amount. */
  format: (n: number) => string;
  /** Formats the axis ticks. Compact Indian units by default — 2 L, 1.5 Cr. */
  formatTick?: (n: number) => string;
  /** Names the chart — "Cash balance by month, this fiscal year". */
  label: string;
  /** What the series is, for the readout — "Cash balance". */
  seriesLabel: string;
  slot?: SeriesSlot;
  height?: number;
  /**
   * Books' line chart (zf-ember-charts line-chart.js): a 1px line with a 3px
   * dot on every point, dashed 2 3 gridlines, ~6 ticks, and month labels split
   * over two lines ("Apr" / "2026"). `default` is dataviz's: 2px, no dots, solid.
   */
  appearance?: 'default' | 'books';
  className?: string;
}

const M = { top: 8, right: 12, bottom: 28, left: 52 };
const M_BOOKS = { top: 10, right: 20, bottom: 40, left: 45 };

/** Monotone cubic through the points — no overshoot. */
function monotonePath(pts: [number, number][]): string {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  const dx: number[] = []; const m: number[] = [];
  for (let i = 0; i < n - 1; i++) { dx.push(pts[i + 1][0] - pts[i][0]); m.push((pts[i + 1][1] - pts[i][1]) / dx[i]); }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
  t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i]; const b = t[i + 1] / m[i]; const h = a * a + b * b;
    if (h > 9) { const k = 3 / Math.sqrt(h); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i]; const [x1, y1] = pts[i + 1]; const h = dx[i] / 3;
    d += ` C${x0 + h},${y0 + t[i] * h} ${x1 - h},${y1 - t[i + 1] * h} ${x1},${y1}`;
  }
  return d;
}

export function AreaChart({
  data, format, formatTick = compactINR, label, seriesLabel, slot = 1, height = 220, appearance = 'default', className,
}: AreaChartProps) {
  const books = appearance === 'books';
  const m = books ? M_BOOKS : M;
  const uid = useId();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const values = data.map((d) => d.value);
  const ticks = niceTicks(Math.min(...values, 0), Math.max(...values, 0), books ? 6 : 4);
  const lo = ticks[0]; const hi = ticks[ticks.length - 1];
  const plotW = Math.max(0, width - m.left - m.right);
  const plotH = height - m.top - m.bottom;
  const x = (i: number) => m.left + (data.length <= 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v: number) => m.top + (hi === lo ? plotH : ((hi - v) / (hi - lo)) * plotH);
  const pts = data.map((d, i) => [x(i), y(d.value)] as [number, number]);
  const line = monotonePath(pts);
  const area = pts.length ? `${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : '';
  //  Thin the month labels when they would collide: 40px a label is the floor.
  const every = Math.max(1, Math.ceil((data.length * 40) / Math.max(plotW, 1)));

  const onMove = (e: ReactPointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const i = data.length <= 1 ? 0 : Math.round((px / r.width) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  return (
    <div ref={ref} className={cn('relative w-full', className)}>
      <svg width={width} height={height} role="img" aria-labelledby={`${uid}-l`} className="block overflow-visible">
        <title id={`${uid}-l`}>{label}</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={m.left + plotW} y1={y(t)} y2={y(t)} className="stroke-border-divider" strokeWidth={1}
              strokeDasharray={books ? '2 3' : undefined} shapeRendering="crispEdges" />
            <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-text-tertiary text-caption tabular-nums">
              {formatTick(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => (i % every === 0 ? (
          <text key={d.label} x={x(i)} y={height - (books ? 24 : 8)} textAnchor="middle" className="fill-text-tertiary text-caption">
            {books && d.label.includes(' ') ? (
              <>
                <tspan x={x(i)}>{d.label.split(' ')[0]}</tspan>
                <tspan x={x(i)} dy="1.2em">{d.label.split(' ').slice(1).join(' ')}</tspan>
              </>
            ) : d.label}
          </text>
        ) : null))}

        <path d={area} className={cn(SERIES_FILL[slot - 1], 'opacity-10')} />
        <path d={line} fill="none" className={SERIES_STROKE[slot - 1]} strokeWidth={books ? 1 : 2} strokeLinejoin="round" strokeLinecap="round" />
        {books ? pts.map(([px, py], i) => (
          <circle key={i} aria-hidden cx={px} cy={py} r={3} className={cn(SERIES_FILL[slot - 1], SERIES_STROKE[slot - 1])} />
        )) : null}

        {hover !== null ? (
          <g aria-hidden>
            <line x1={x(hover)} x2={x(hover)} y1={m.top} y2={m.top + plotH} className="stroke-border-strong" strokeWidth={1} />
            <circle cx={x(hover)} cy={y(data[hover].value)} r={4} className={cn(SERIES_FILL[slot - 1], 'stroke-surface-default')} strokeWidth={2} />
          </g>
        ) : null}

        {/*  The hit layer: the whole plot, so the pointer only has to be over a
             MONTH, never on the line. */}
        <rect
          x={m.left} y={m.top} width={plotW} height={plotH} fill="transparent"
          onPointerMove={onMove} onPointerLeave={() => setHover(null)}
        />
      </svg>

      {hover !== null ? (
        <ChartTooltip
          x={x(hover)}
          y={y(data[hover].value)}
          title={data[hover].label}
          placement={x(hover) > width * 0.66 ? 'left' : 'right'}
          rows={[{ slot, label: seriesLabel, value: format(data[hover].value) }]}
        />
      ) : null}

      {/*  The table view, hidden. The WRAPPER carries `sr-only`, not the
          table: a table ignores `height: 1px` and keeps its rows' height,
          so an sr-only <table> still adds ~280px of scrollable overflow and
          made every dashboard panel holding a chart scroll. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead><tr><th scope="col">Period</th><th scope="col">{seriesLabel}</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.label}><th scope="row">{d.label}</th><td>{format(d.value)}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
