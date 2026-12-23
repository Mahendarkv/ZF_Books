import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../../utils/cn';
import { Menu } from '../Menu/Menu';
import { Popover } from '../Popover/Popover';

/**
 * REPORT CHART — a report's Chart View: Books' chart view (zohobooks_web
 * templates/components/reports/chart-view.hbs, chart-view.ts), exactly in
 * frame: a bordered panel (1px #EBEAF2, radius 10) whose #F8F9FA header band
 * holds "X-axis : …" and "Y-axis : …" pickers (muted label, value at 500),
 * then "Set target" (Books' set-goals glyph) and the chart type ("Bar Chart ▾",
 * with Books' chart-bar / chart-line / chart-pie glyphs).
 *
 * The plot follows the dataviz rules where Books says nothing different: one
 * series in `reports/bar`, thin bars with a 4px rounded data end on the
 * baseline, a 2px line with 8px markers, a recessive grid in `reports/grid`
 * with "5 K"-style ticks in #999 (Books' format), a dashed target line, a hover
 * tooltip, and a data table for assistive technology. With no data it keeps
 * the empty grid and says Books' "No data found."
 */

export type ChartKind = 'bar' | 'line' | 'pie';

export interface ReportChartProps {
  /** The chart's accessible name. */
  label: string;
  x: { value: string; options: string[]; onChange: (value: string) => void };
  y: { value: string; options: string[]; onChange: (value: string) => void };
  kind: ChartKind;
  onKindChange: (kind: ChartKind) => void;
  data: { label: string; value: number }[];
  format: (value: number) => string;
  target?: number;
  onTargetChange: (target: number | undefined) => void;
  className?: string;
}

const KIND_LABEL: Record<ChartKind, string> = { bar: 'Bar Chart', line: 'Line Chart', pie: 'Pie Chart' };
const KIND_ICON = {
  bar: (<svg viewBox="0 0 264 340" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs"><path d="M156,102V410a16,16,0,0,1-32,0V102a16,16,0,0,1,32,0ZM256,218a16,16,0,0,0-16,16V410a16,16,0,0,0,32,0V234A16,16,0,0,0,256,218Zm116-76.84a16,16,0,0,0-16,16V410a16,16,0,0,0,32,0V157.16A16,16,0,0,0,372,141.16Z" /></svg>),
  line: (<svg viewBox="0 0 439.78 224.89" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs"><path d="M459.89,143.56h-144a16,16,0,0,0,0,32H422l-159,159-95.49-95.49a27.57,27.57,0,0,0-39,0L40.8,326.8a16,16,0,0,0,22.62,22.63L148,264.89l95.48,95.49a27.56,27.56,0,0,0,38.95,0l161.5-161.5V303.56a16,16,0,1,0,32,0v-144A16,16,0,0,0,459.89,143.56Z" /></svg>),
  pie: (<svg viewBox="0 0 16 16" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs"><path d="M14.32 11.96a7.43 7.43 0 01-6.62 4.02A7.46 7.46 0 014.2 1.93c.34-.18.77-.05.95.29.18.34.05.77-.29.95a6.056 6.056 0 00-3.22 5.36c0 3.34 2.72 6.06 6.06 6.06 2.28 0 4.34-1.25 5.38-3.27a.699.699 0 011.24.64zm.98-3.82c-.39.48-.96.76-1.59.76h-4.8c-1.13 0-2.04-.92-2.04-2.04v-4.8c0-.62.28-1.2.76-1.59.5-.4 1.14-.54 1.77-.41 3.13.7 5.6 3.17 6.3 6.3.14.63 0 1.28-.41 1.77zm-.96-1.47A6.943 6.943 0 009.1 1.43a.663.663 0 00-.59.13c-.09.07-.24.23-.24.5v4.8c0 .35.29.64.64.64h4.8c.27 0 .42-.15.49-.23.13-.16.18-.38.13-.59z" /></svg>),
};

const H = 320;
const M = { t: 24, r: 24, b: 40, l: 56 };
const compact = (v: number) => (Math.abs(v) >= 1000 ? `${Math.round((v / 1000) * 10) / 10} K` : String(v));

function niceMax(v: number) {
  if (v <= 0) return 5000;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function Caret({ open }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 8 5" width="8" height="5" aria-hidden focusable="false" fill="currentColor" className={cn('block', open && 'rotate-180')}>
      <path d="M0 0h8L4 5z" />
    </svg>
  );
}

const PICK = cn(
  'inline-flex items-center gap-2 p-0 m-0 border-0 bg-transparent cursor-pointer text-body-lg font-medium text-reports-cell whitespace-nowrap',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
);

export function ReportChart({
  label, x, y, kind, onKindChange, data, format, target, onTargetChange, className,
}: ReportChartProps) {
  const uid = useId();
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  const [menu, setMenu] = useState<{ id: 'x' | 'y' | 'kind'; el: HTMLElement } | null>(null);
  const [targetEl, setTargetEl] = useState<HTMLElement | null>(null);
  const [draft, setDraft] = useState('');
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(320, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const empty = data.length === 0;
  const max = niceMax(Math.max(target ?? 0, ...data.map((d0) => d0.value)));
  const min = Math.min(0, ...data.map((d0) => d0.value));
  const pw = w - M.l - M.r;
  const ph = H - M.t - M.b;
  const yOf = (v: number) => M.t + ph - ((v - min) / (max - min || 1)) * ph;
  const ticks = Array.from({ length: 6 }, (_, i) => min + ((max - min) / 5) * i);
  const slot = data.length ? pw / data.length : pw;
  const bw = Math.min(28, Math.max(6, slot * 0.4));
  const cx = (i: number) => M.l + slot * i + slot / 2;

  const onMove = (e: ReactPointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * data.length);
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  const pick = (id: 'x' | 'y' | 'kind', el: HTMLElement) => setMenu((m) => (m?.id === id ? null : { id, el }));

  /*  Pie: slices from 12 o'clock, a 2px surface gap between them.  */
  const pie = () => {
    const tot = data.reduce((s, d0) => s + Math.max(0, d0.value), 0) || 1;
    const R = Math.min(ph, pw) / 2;
    const c = { x: M.l + pw / 2, y: M.t + ph / 2 };
    let a0 = -Math.PI / 2;
    return data.map((d0, i) => {
      const a1 = a0 + (Math.max(0, d0.value) / tot) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = `M${c.x},${c.y}L${c.x + R * Math.cos(a0)},${c.y + R * Math.sin(a0)}A${R},${R} 0 ${large} 1 ${c.x + R * Math.cos(a1)},${c.y + R * Math.sin(a1)}Z`;
      a0 = a1;
      return <path key={d0.label} d={p} className="fill-reports-bar stroke-surface-default" strokeWidth={2} opacity={1 - i * 0.12} />;
    });
  };

  return (
    <div className={cn('box-border mx-bs-4 mb-bs-4 border border-solid border-reports-rule rounded-xlg', className)}>
      <div className="flex items-center p-bs-3 rounded-t-xlg bg-reports-chart-head border-0 border-b border-solid border-reports-rule">
        <div className="flex flex-1 items-center">
          <span className="px-bs-3 border-0 border-e border-solid border-reports-rule">
            <button type="button" aria-haspopup="menu" aria-expanded={menu?.id === 'x'} className={PICK} onClick={(e) => pick('x', e.currentTarget)}>
              <span className="font-regular text-reports-head-text">X-axis :</span>{x.value}<Caret open={menu?.id === 'x'} />
            </button>
          </span>
          <span className="px-bs-3">
            <button type="button" aria-haspopup="menu" aria-expanded={menu?.id === 'y'} className={PICK} onClick={(e) => pick('y', e.currentTarget)}>
              <span className="font-regular text-reports-head-text">Y-axis :</span>{y.value}<Caret open={menu?.id === 'y'} />
            </button>
          </span>
        </div>
        {kind !== 'pie' ? (
          <span className="px-bs-3 border-0 border-e border-solid border-reports-rule">
            {target !== undefined ? (
              <span className="inline-flex items-center gap-2 text-body-lg font-medium text-reports-cell">
                {format(target)}
                <button type="button" aria-label="Reset target" title="Reset" onClick={() => onTargetChange(undefined)}
                  className="p-0 border-0 bg-transparent cursor-pointer text-reports-close">✕</button>
              </span>
            ) : (
              <button type="button" aria-haspopup="dialog" aria-expanded={Boolean(targetEl)} className={PICK}
                onClick={(e) => { setDraft(''); setTargetEl(targetEl ? null : e.currentTarget); }}>
                <svg viewBox="0 0 511.19 511.19" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm"><path d="M112.4,287.6a112,112,0,0,0,224,0c0-.39,0-.78,0-1.17a16,16,0,0,1,32-.63c0,.6,0,1.19,0,1.8,0,79.4-64.59,144-144,144s-144-64.6-144-144,64.6-144,144-144h1.78a16,16,0,1,1-.6,32H224.4A112.13,112.13,0,0,0,112.4,287.6ZM431.11,259a16,16,0,0,0-15.05,16.9c.23,3.94.34,7.86.34,11.66,0,105.86-86.13,192-192,192s-192-86.14-192-192,86.14-192,192-192c3.8,0,7.72.11,11.66.34A16,16,0,1,0,237.91,64c-4.55-.26-9.09-.39-13.51-.39a224,224,0,1,0,224,224c0-4.41-.13-9-.39-13.51A16,16,0,0,0,431.11,259Zm75.8-132.94L432,201a30.93,30.93,0,0,1-22,9.12h0l-76.9-.09a31.12,31.12,0,0,1-7.53-.93l-67,67a36,36,0,1,1-22.63-22.63l67-67A31.12,31.12,0,0,1,302,179l-.09-76.9A30.92,30.92,0,0,1,311,80L385.9,5.09a16,16,0,0,1,27.31,11.3l.1,82.3,82.3.1a16,16,0,0,1,11.3,27.31ZM333.6,102.64h0ZM457,130.74l-59.7-.07a16,16,0,0,1-16-16L381.26,55l-47.4,47.39.09,75.67,75.67.09Z" /></svg>
                Set target
              </button>
            )}
          </span>
        ) : null}
        <span className="px-bs-3">
          <button type="button" aria-haspopup="menu" aria-expanded={menu?.id === 'kind'} className={PICK} onClick={(e) => pick('kind', e.currentTarget)}>
            {KIND_ICON[kind]}{KIND_LABEL[kind]}<Caret open={menu?.id === 'kind'} />
          </button>
        </span>
      </div>

      <div ref={box} className="relative w-full">
        <svg width={w} height={H} role="img" aria-labelledby={`${uid}-t`} className="block">
          <title id={`${uid}-t`}>{empty ? `${label}: No data found.` : label}</title>
          {kind !== 'pie' || empty ? ticks.map((t0) => (
            <g key={t0}>
              <line x1={M.l} x2={M.l + pw} y1={yOf(t0)} y2={yOf(t0)} className="stroke-reports-grid" strokeWidth={1} />
              <text x={M.l - 10} y={yOf(t0) + 4} textAnchor="end" fontSize={11} className="fill-reports-axis-label">{compact(t0)}</text>
            </g>
          )) : null}
          {!empty && kind === 'bar' ? data.map((d0, i) => {
            const top = yOf(Math.max(0, d0.value));
            const bot = yOf(Math.min(0, d0.value));
            const h0 = Math.max(0, bot - top);
            const x0 = cx(i) - bw / 2;
            const r0 = Math.min(4, h0);
            const p = d0.value >= 0
              ? `M${x0},${bot}V${top + r0}Q${x0},${top} ${x0 + r0},${top}H${x0 + bw - r0}Q${x0 + bw},${top} ${x0 + bw},${top + r0}V${bot}Z`
              : `M${x0},${top}V${bot - r0}Q${x0},${bot} ${x0 + r0},${bot}H${x0 + bw - r0}Q${x0 + bw},${bot} ${x0 + bw},${bot - r0}V${top}Z`;
            return <path key={d0.label} d={p} className="fill-reports-bar" opacity={hover === null || hover === i ? 1 : 0.6} />;
          }) : null}
          {!empty && kind === 'line' ? (
            <>
              <polyline fill="none" strokeWidth={2} className="stroke-reports-bar" points={data.map((d0, i) => `${cx(i)},${yOf(d0.value)}`).join(' ')} />
              {data.map((d0, i) => <circle key={d0.label} cx={cx(i)} cy={yOf(d0.value)} r={4} className="fill-reports-bar stroke-surface-default" strokeWidth={2} />)}
            </>
          ) : null}
          {!empty && kind === 'pie' ? pie() : null}
          {!empty && kind !== 'pie' ? data.map((d0, i) => (
            (data.length <= 12 || i % Math.ceil(data.length / 12) === 0) ? (
              <text key={d0.label} x={cx(i)} y={M.t + ph + 20} textAnchor="middle" fontSize={11} className="fill-reports-axis-label">{d0.label}</text>
            ) : null
          )) : null}
          {target !== undefined && kind !== 'pie' ? (
            <line x1={M.l} x2={M.l + pw} y1={yOf(target)} y2={yOf(target)} strokeDasharray="6 4" strokeWidth={1.5} className="stroke-reports-accent" />
          ) : null}
          {!empty && kind !== 'pie' ? (
            <rect x={M.l} y={M.t} width={pw} height={ph} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
          ) : null}
        </svg>
        {empty ? (
          <p className="absolute inset-0 m-0 grid place-items-center text-body-lg text-reports-head-text pointer-events-none">No data found.</p>
        ) : null}
        {hover !== null && data[hover] ? (
          <div aria-hidden className={cn(
            'pointer-events-none absolute z-10 -translate-x-1/2 box-border px-4 py-2 rounded-md whitespace-nowrap',
            'bg-surface-default border border-solid border-reports-rule shadow-picker text-body-sm text-reports-cell',
          )} style={{ left: cx(hover), top: Math.max(0, yOf(Math.max(0, data[hover].value)) - 52) }}>
            <span className="block text-reports-head-text">{data[hover].label}</span>
            <span className="block font-semibold">{y.value}: {format(data[hover].value)}</span>
          </div>
        ) : null}
        <table className="sr-only">
          <caption>{label}</caption>
          <thead><tr><th scope="col">{x.value}</th><th scope="col">{y.value}</th></tr></thead>
          <tbody>{data.map((d0) => <tr key={d0.label}><th scope="row">{d0.label}</th><td>{format(d0.value)}</td></tr>)}</tbody>
        </table>
      </div>

      <Menu anchor={menu?.id === 'x' ? menu.el : null} open={menu?.id === 'x'} onClose={() => setMenu(null)} align="start" label="X-axis"
        entries={x.options.map((o) => ({ id: o, label: o, checked: o === x.value, onSelect: () => x.onChange(o) }))} />
      <Menu anchor={menu?.id === 'y' ? menu.el : null} open={menu?.id === 'y'} onClose={() => setMenu(null)} align="start" label="Y-axis"
        entries={y.options.map((o) => ({ id: o, label: o, checked: o === y.value, onSelect: () => y.onChange(o) }))} />
      <Menu anchor={menu?.id === 'kind' ? menu.el : null} open={menu?.id === 'kind'} onClose={() => setMenu(null)} align="end" label="Chart type"
        entries={(['bar', 'line', 'pie'] as ChartKind[]).map((k) => ({ id: k, label: KIND_LABEL[k], icon: KIND_ICON[k], checked: k === kind, onSelect: () => onKindChange(k) }))} />
      <Popover anchor={targetEl} open={Boolean(targetEl)} onClose={() => setTargetEl(null)} label="Set target" placement="bottom-end" width="menu">
        <form className="flex flex-col gap-5 p-5" onSubmit={(e) => { e.preventDefault(); const v = Number(draft); if (draft && !Number.isNaN(v)) onTargetChange(v); setTargetEl(null); }}>
          <label htmlFor={`${uid}-target`} className="text-body text-reports-cell">Set target</label>
          <input id={`${uid}-target`} inputMode="decimal" value={draft} onChange={(e) => setDraft(e.target.value)}
            className="box-border h-reports-chip px-5 rounded-md border border-solid border-reports-btn-edge text-body outline-none focus:border-reports-accent" />
          <span className="flex gap-5">
            <button type="submit" className="h-reports-btn px-5 rounded-md border-0 bg-reports-accent text-primary-on-primary text-body cursor-pointer">Apply</button>
            <button type="button" onClick={() => setTargetEl(null)} className="h-reports-btn px-5 rounded-md border border-solid border-reports-btn-edge bg-reports-btn text-body cursor-pointer">Cancel</button>
          </span>
        </form>
      </Popover>
    </div>
  );
}
