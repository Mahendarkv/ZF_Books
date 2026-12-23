import { useId, useState } from 'react';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';
import { SERIES_BG, SERIES_STROKE } from '../../utils/chart';
import type { SeriesSlot } from '../../utils/chart';

/**
 * DONUT CHART — a whole split into a handful of named parts, with the total in
 * the hole and a legend that lists each part and its amount.
 *
 * Built for Books' Top Expenses panel (zohobooks_web components/dashboard/
 * top-expenses: "All Expenses ₹…" in the centre, accounts listed beside it) and,
 * at `sm`, the per-project billed/unbilled ring in the Projects panel.
 *
 * ── A DONUT, AS BOOKS DRAWS IT — AND THE COST ───────────────────────────────
 * dataviz deprioritises the donut: angles are compared less accurately than
 * lengths, and a ranked bar reads part-to-whole better. It is built because
 * Books draws one, under the canon's "match the drawing, flag the cost" rule.
 * The cost is paid back by the LEGEND, which carries every exact amount in
 * descending order; the ring is the gestalt, the list is the reading.
 *
 * ── RULES IT KEEPS ──────────────────────────────────────────────────────────
 *   At most five slices, chart/1–5 in the caller's order (colour follows the
 *   part, never its rank). A sixth part folds into "Other" before it gets here.
 *   A 2px surface gap between slices, drawn as a surface-coloured stroke, never
 *   an outline in another colour.
 *   The hovered slice stays at full strength while the rest step back.
 *   A visually hidden table carries the same values.
 */

export interface DonutSlice {
  id: string;
  label: string;
  value: number;
  slot: SeriesSlot;
}

export interface DonutChartProps {
  slices: DonutSlice[];
  format: (n: number) => string;
  /** Names the chart — "Top expenses, this fiscal year". */
  label: string;
  /** Text in the hole: a caption and a value — "All Expenses", "₹4,82,150". */
  centre?: { caption: string; value: string };
  /** `md` (160, with legend) for a panel; `sm` (32, no legend, no centre) for a row. */
  size?: 'md' | 'sm';
  className?: string;
}

//  md: Books' 180 viewBox, outer radius 85, inner 65 — a 20 ring.
const DIM = { md: { d: 180, w: 20 }, sm: { d: 32, w: 6 } };

function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const p = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const [x0, y0] = p(a0); const [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1}`;
}

export function DonutChart({ slices, format, label, centre, size = 'md', className }: DonutChartProps) {
  const uid = useId();
  const [hover, setHover] = useState<string | null>(null);
  const { d, w } = DIM[size];
  const r = (d - w) / 2;
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  const parts = slices.filter((s) => s.value > 0);

  //  Each slice starts where the previous ended — a fold, not a mutated counter.
  const arcs = parts.reduce<{ s: DonutSlice; a0: number; a1: number }[]>((acc, s) => {
    const a0 = acc.length ? acc[acc.length - 1].a1 : 0;
    return [...acc, { s, a0, a1: a0 + (s.value / total) * Math.PI * 2 }];
  }, []);

  const ring = (
    <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} role="img" aria-labelledby={`${uid}-l`} className="block flex-none">
      <title id={`${uid}-l`}>{`${label}. ${slices.map((s) => `${s.label} ${format(s.value)}`).join(', ')}`}</title>
      {/*  The track: what an empty whole looks like — no expense recorded. */}
      <circle cx={d / 2} cy={d / 2} r={r} fill="none" className="stroke-surface-sunken" strokeWidth={w} />
      {arcs.length === 1 ? (
        <circle cx={d / 2} cy={d / 2} r={r} fill="none" strokeWidth={w}
          className={SERIES_STROKE[arcs[0].s.slot - 1]} />
      ) : arcs.map(({ s, a0, a1 }) => (
        <g key={s.id} onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)}
          className={cn('transition-opacity motion-reduce:transition-none', hover && hover !== s.id && 'opacity-40')}>
          <path d={arc(d / 2, d / 2, r, a0, a1)} fill="none" strokeWidth={w}
            className={SERIES_STROKE[s.slot - 1]} />
          {/*  The 2px surface gap at the slice's start: a radial rule in the
               surface colour, across the ring's full width. */}
          <line
            x1={d / 2 + (r - w / 2 - 1) * Math.sin(a0)} y1={d / 2 - (r - w / 2 - 1) * Math.cos(a0)}
            x2={d / 2 + (r + w / 2 + 1) * Math.sin(a0)} y2={d / 2 - (r + w / 2 + 1) * Math.cos(a0)}
            className="stroke-surface-default" strokeWidth={2}
          />
        </g>
      ))}
      {centre && size === 'md' ? (
        <>
          <text x={d / 2} y={d / 2 - 8} textAnchor="middle" className="fill-text-tertiary text-caption">{centre.caption}</text>
          <text x={d / 2} y={d / 2 + 12} textAnchor="middle" className="fill-text-default text-body font-semibold tabular-nums">{centre.value}</text>
        </>
      ) : null}
    </svg>
  );

  if (size === 'sm') return <span className={cn('inline-flex', className)}>{ring}</span>;

  return (
    <div className={cn('flex flex-wrap items-center gap-12', className)}>
      {ring}
      <ul className="m-0 p-0 list-none flex flex-col gap-4 min-w-0 flex-1">
        {slices.map((s) => (
          <li key={s.id}
            onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)}
            className={cn('flex items-center gap-4 min-w-0', hover && hover !== s.id && 'opacity-60')}>
            <span aria-hidden className={cn('size-4 flex-none rounded-xs', SERIES_BG[s.slot - 1])} />
            <Text as="span" size="body-sm" tone="secondary" truncate className="min-w-0 flex-1">{s.label}</Text>
            <Text as="span" size="body-sm" weight="medium" className="tabular-nums">{format(s.value)}</Text>
          </li>
        ))}
      </ul>
      {/*  The table view, hidden. The WRAPPER carries `sr-only`, not the
          table: a table ignores `height: 1px` and keeps its rows' height,
          so an sr-only <table> still adds ~280px of scrollable overflow and
          made every dashboard panel holding a chart scroll. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <tbody>{slices.map((s) => <tr key={s.id}><th scope="row">{s.label}</th><td>{format(s.value)}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
