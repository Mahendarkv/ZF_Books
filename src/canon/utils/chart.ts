import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Shared by the chart components (StackedBar, AreaChart, BarChart, DonutChart).
 * Infrastructure, not a component: nothing here renders.
 */

/** The categorical roles, in their FIXED order — chart/1, chart/2, … — never cycled. */
export const SERIES_FILL = ['fill-chart-1', 'fill-chart-2', 'fill-chart-3', 'fill-chart-4', 'fill-chart-5', 'fill-chart-6', 'fill-chart-7', 'fill-chart-8'] as const;
export const SERIES_STROKE = ['stroke-chart-1', 'stroke-chart-2', 'stroke-chart-3', 'stroke-chart-4', 'stroke-chart-5', 'stroke-chart-6', 'stroke-chart-7', 'stroke-chart-8'] as const;
export const SERIES_BG = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6', 'bg-chart-7', 'bg-chart-8'] as const;

/** A series slot, chart/1–8: 1 blue, 2 cyan, 3 purple, 4 green, 5 orange, 6 sky, 7 red, 8 yellow — Books' chart colours. */
export type SeriesSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/**
 * Clean ticks for a value axis — 0 / 200K / 400K, never 0 / 187K / 374K — and
 * always including zero, so a bar or area grows from a real baseline.
 */
export function niceTicks(min: number, max: number, count = 4): number[] {
  const lo = Math.min(0, min);
  const hi = Math.max(0, max);
  if (lo === hi) return [0];
  //  d3's tickIncrement — what Books' charts use: the 1 / 2 / 5 step NEAREST the
  //  raw step (by the √2, √10, √50 thresholds), not the next one up. Over
  //  0…-1.35 M at six ticks that is 200 K, as Books draws it, not 500 K.
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const err = raw / mag;
  const step = (err >= Math.sqrt(50) ? 10 : err >= Math.sqrt(10) ? 5 : err >= Math.sqrt(2) ? 2 : 1) * mag;
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

/**
 * Axis labels in the Indian system Books uses — 1.2 K, 3.4 L, 2.1 Cr — so the
 * axis reads like the amounts beside it. One style per axis.
 */
export function compactINR(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, ''));
  if (a >= 1e7) return `${sign}${fmt(a / 1e7)} Cr`;
  if (a >= 1e5) return `${sign}${fmt(a / 1e5)} L`;
  if (a >= 1e3) return `${sign}${fmt(a / 1e3)} K`;
  return `${sign}${fmt(a)}`;
}

/** The chart's own width, so SVG text keeps its size instead of scaling with a viewBox. */
export function useElementWidth<T extends HTMLElement>(fallback = 600) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(0, Math.floor(el.getBoundingClientRect().width)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}
