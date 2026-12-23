import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../../utils/cn';

/**
 * FORECAST CHART — Books' Zia's Summary line chart (`@zoho/zf-ember-charts`
 * MultiLineChart as ai-summary-dashboard-component.ts:74-105 configures it),
 * exactly:
 *  · a 500 × 200 viewBox, width 100%, `xMidYMid meet`; margins 20 / 30 / 40 / 60;
 *  · one colour (`zia/line`, #2762D9) at 3px: actuals solid, the forecast
 *    dashed 6 / 6, both `curveMonotoneX`;
 *  · NO y-axis — Books hides every y tick and gridline (zf-zia.scss:135-137);
 *  · an x-axis line in #E4E4E4 at 20%, labels every third month as two lines,
 *    the month at 11 and the year at 9, in #999;
 *  · the line rises from the zero line to its values over 500ms (sin in-out),
 *    as d3 morphs it — after `delay`, so it can wait for its card to appear;
 *  · hover: a 2px rule in the series colour, a 4px dot, a tooltip.
 *
 * A data table under the chart carries every value for assistive technology.
 */

export interface ForecastPoint {
  /** "Apr 2026" — the month and the year, separated by a space. */
  label: string;
  value: number;
}

export interface ForecastChartProps {
  /** Recorded months, oldest first. */
  actual: ForecastPoint[];
  /** Projected months. Its first point should repeat the last actual one, so the dash joins the line. */
  forecast?: ForecastPoint[];
  /** The chart's accessible name — "Forecasted Net Profit/Loss". */
  label: string;
  format?: (value: number) => string;
  /** ms before the line rises. Books starts it 100ms after its data arrives. */
  delay?: number;
  className?: string;
}

const W = 500;
const H = 200;
const M = { t: 20, r: 30, b: 40, l: 60 };
const PW = W - M.l - M.r;
const PH = H - M.t - M.b;

type Pt = [number, number];
const sign = (x: number) => (x < 0 ? -1 : 1);
const r2 = (n: number) => Math.round(n * 100) / 100;

/*  d3's `curveMonotoneX`, the same tangents, so the shape is Books' shape.  */
function slope3(a: Pt, b: Pt, c: Pt) {
  const h0 = b[0] - a[0];
  const h1 = c[0] - b[0];
  const s0 = (b[1] - a[1]) / h0;
  const s1 = (c[1] - b[1]) / h1;
  const p = (s0 * h1 + s1 * h0) / (h0 + h1);
  return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
}
function slope2(a: Pt, b: Pt, t: number) {
  const h = b[0] - a[0];
  return h ? (3 * (b[1] - a[1]) / h - t) / 2 : t;
}
function monotone(pts: Pt[]) {
  const n = pts.length;
  if (!n) return '';
  let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  if (n === 1) return d;
  if (n === 2) return `${d}L${r2(pts[1][0])},${r2(pts[1][1])}`;
  const t: number[] = new Array(n);
  for (let i = 1; i < n - 1; i += 1) t[i] = slope3(pts[i - 1], pts[i], pts[i + 1]);
  t[0] = slope2(pts[0], pts[1], t[1]);
  t[n - 1] = slope2(pts[n - 2], pts[n - 1], t[n - 2]);
  for (let i = 0; i < n - 1; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const dx = (x1 - x0) / 3;
    d += `C${r2(x0 + dx)},${r2(y0 + dx * t[i])},${r2(x1 - dx)},${r2(y1 - dx * t[i + 1])},${r2(x1)},${r2(y1)}`;
  }
  return d;
}

const reduced = () => typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ForecastChart({
  actual, forecast = [], label, format = (v) => String(v), delay = 100, className,
}: ForecastChartProps) {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(() => (reduced() ? 1 : 0));
  const [hover, setHover] = useState<{ i: number; left: number; top: number } | null>(null);

  //  One x per month: the actuals, then the forecast after the shared joint.
  const months = useMemo(() => {
    const extra = forecast.length && actual.length && forecast[0].label === actual[actual.length - 1].label
      ? forecast.slice(1) : forecast;
    return [
      ...actual.map((p) => ({ ...p, kind: 'Actual' as const })),
      ...extra.map((p) => ({ ...p, kind: 'Forecast' as const })),
    ];
  }, [actual, forecast]);

  const values = months.map((m) => m.value);
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const span = hi - lo || 1;
  const step = months.length > 1 ? PW / (months.length - 1) : 0;
  const x = (i: number) => M.l + i * step;
  const y = (v: number) => M.t + PH - ((v - lo) / span) * PH;
  const base = y(0);

  //  The rise. A timer, not SMIL: an inline <svg>'s timeline starts when the
  //  document does, so a `begin` offset would fire before a late-mounted chart.
  useEffect(() => {
    if (reduced()) return undefined;
    let raf = 0;
    const start = window.setTimeout(() => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / 500);
        setProgress((1 - Math.cos(Math.PI * k)) / 2);
        if (k < 1) raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    }, delay);
    return () => { window.clearTimeout(start); window.cancelAnimationFrame(raf); };
  }, [delay]);

  const at = (i: number, v: number): Pt => [x(i), base + (y(v) - base) * progress];
  const actualPts = actual.map((p, i) => at(i, p.value));
  const joint = Math.max(0, actual.length - 1);
  const forecastPts = forecast.map((p, i) => at(joint + i, p.value));
  const ticks = months.map((m, i) => ({ m, i })).filter(({ i }) => i % 3 === 0);

  const onMove = (e: ReactPointerEvent<SVGRectElement>) => {
    const svg = svgRef.current;
    const box = boxRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !box || !ctm || !months.length) return;
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const loc = p.matrixTransform(ctm.inverse());
    const i = Math.max(0, Math.min(months.length - 1, Math.round((loc.x - M.l) / (step || 1))));
    const q = svg.createSVGPoint();
    q.x = x(i);
    q.y = y(months[i].value);
    const scr = q.matrixTransform(ctm);
    const r = box.getBoundingClientRect();
    setHover({ i, left: scr.x - r.left, top: scr.y - r.top });
  };

  const hv = hover ? months[hover.i] : null;

  return (
    <div ref={boxRef} className={cn('relative w-full', className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-labelledby={`${uid}-t`}
        className="block w-full h-zia-chart text-zia-line overflow-visible"
      >
        <title id={`${uid}-t`}>{label}</title>
        <line x1={M.l} x2={M.l + PW} y1={M.t + PH} y2={M.t + PH}
          className="stroke-zia-axis" strokeOpacity={0.2} strokeWidth={1} />
        {ticks.map(({ m, i }) => {
          const [mon, yr] = m.label.split(' ');
          return (
            <text key={m.label} x={x(i)} y={M.t + PH + 10 + 9} textAnchor="middle" className="fill-zia-axis-label">
              <tspan fontSize={11}>{mon}</tspan>
              {yr ? <tspan x={x(i)} dy={11} fontSize={9}>{yr}</tspan> : null}
            </text>
          );
        })}
        <path d={monotone(actualPts)} fill="none" stroke="currentColor" strokeWidth={3}
          strokeLinecap="round" strokeLinejoin="round" />
        {forecastPts.length > 1 ? (
          <path d={monotone(forecastPts)} fill="none" stroke="currentColor" strokeWidth={3}
            strokeDasharray="6" />
        ) : null}
        {hover && hv ? (
          <g aria-hidden>
            <line x1={x(hover.i)} x2={x(hover.i)} y1={M.t} y2={M.t + PH} stroke="currentColor" strokeWidth={2} />
            <circle cx={x(hover.i)} cy={y(hv.value)} r={4} fill="currentColor"
              className="stroke-surface-default" strokeWidth={2} />
          </g>
        ) : null}
        <rect x={M.l} y={M.t} width={PW} height={PH} fill="transparent"
          onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>
      {hover && hv ? (
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full',
            'box-border px-4 py-2 rounded-md whitespace-nowrap',
            'bg-surface-default border border-solid border-zia-edge shadow-picker',
            'text-body-sm text-text-default',
          )}
          style={{ left: hover.left, top: hover.top - 8 }}
        >
          <span className="block text-text-secondary">{hv.label}{hv.kind === 'Forecast' ? ' · Forecast' : ''}</span>
          <span className="block font-semibold">{format(hv.value)}</span>
        </div>
      ) : null}
      <table className="sr-only">
        <caption>{label}</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Value</th><th scope="col">Series</th></tr></thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.label}><th scope="row">{m.label}</th><td>{format(m.value)}</td><td>{m.kind}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
