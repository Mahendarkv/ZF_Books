import { cn } from '../../utils/cn';

/**
 * AGING BAR — Books' receivables / payables comparator on Zia's Summary
 * (`@zoho/zf-ember-charts` ComparatorbarChart, ai-summary-dashboard-component
 * .hbs:59-80), exactly: a 350 × 25 viewBox (`xMinYMin meet`) inside 15px of
 * padding; a #F4F4F4 track 20 tall with 4px corners starting at y 8 (so its
 * bottom 3px is clipped, as Books' is); the segments side by side — Current
 * #2762D9, Overdue #B25F17 — sliding in from the left over 1s.
 *
 * `total` puts Books' 28px figure above the bar.
 *
 * Under it the legend: rows 5 apart, each on a 1px #EBEAF2 rule with 10 above,
 * a 13 × 12 swatch, the label in #6C718A and the amount right-aligned at 500.
 */

export interface AgingSegment {
  id: string;
  label: string;
  value: number;
  tone: 'current' | 'overdue';
}

export interface AgingBarProps {
  /** The formatted total above the bar — Books' 28px figure ("₹11,122.00"). */
  total?: string;
  segments: AgingSegment[];
  /** Names the bar — "Total Receivables by age". */
  label: string;
  format?: (value: number) => string;
  className?: string;
}

const FILL = { current: 'fill-zia-line', overdue: 'fill-zia-overdue' } as const;
const SWATCH = { current: 'bg-zia-line', overdue: 'bg-zia-overdue' } as const;

export function AgingBar({ total, segments, label, format = (v) => String(v), className }: AgingBarProps) {
  const sum = segments.reduce((s, x) => s + Math.max(0, x.value), 0);
  const widths = segments.map((s) => (sum ? (Math.max(0, s.value) / sum) * 350 : 0));
  const bars = segments.map((s, i) => ({
    ...s, w: widths[i], x: widths.slice(0, i).reduce((a, b) => a + b, 0),
  }));
  return (
    <div className={cn('w-full', className)}>
      {/*  Books' `h4` total: 28 / 400, 5 above, centred in its panel. */}
      {total ? <p className="m-0 mt-bs-2 text-center text-books-28 font-regular text-text-default">{total}</p> : null}
      <div className="p-bs-4">
        <svg viewBox="0 0 350 25" preserveAspectRatio="xMinYMin meet" role="img"
          aria-label={`${label}: ${segments.map((s) => `${s.label} ${format(s.value)}`).join(', ')}`}
          className="block w-full h-auto overflow-hidden">
          <defs>
            <clipPath id={`aging-${label.replace(/\W+/g, '-')}`}>
              <rect x={0} y={8} width={350} height={20} rx={4} />
            </clipPath>
          </defs>
          <g clipPath={`url(#aging-${label.replace(/\W+/g, '-')})`}>
            <rect x={0} y={8} width={350} height={20} className="fill-zia-track" />
            <g className="animate-aging-bar motion-reduce:animate-none">
              {bars.map((b) => (b.w ? (
                <rect key={b.id} x={b.x} y={8} width={b.w} height={20} className={FILL[b.tone]} />
              ) : null))}
            </g>
          </g>
        </svg>
      </div>
      <ul className="list-none m-0 my-bs-3 px-bs-4 flex flex-col gap-bs-2">
        {segments.map((s) => (
          <li key={s.id} className="flex items-center border-0 border-t border-solid border-zia-edge pt-bs-3 text-body">
            <span aria-hidden className={cn('flex-none w-zia-swatch-w h-zia-swatch-h rounded-sm', SWATCH[s.tone])} />
            <span className="ms-bs-2 text-zia-muted">{s.label}</span>
            <span className="ms-auto font-medium text-text-default">{format(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
