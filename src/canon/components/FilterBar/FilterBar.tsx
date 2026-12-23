import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * FILTER BAR — a report's filter row: Books' report fields tab (zohobooks_web
 * report-fields-tab.hbs, reports.scss `.reporttab-container`, `.filterbar`),
 * exactly: white with a 1px #EBEAF2 rule under it; "Filters :" with Books'
 * funnel glyph, 12 / 17 of padding; then the filter chips 5 apart; "More
 * Filters" as a chip with Books' blue plus; and Run Report 20 after them.
 *
 * FILTER CHIP — one filter: #F6F6FA, a 1px #F6F6FA border that turns #0080FF
 * on hover, radius 6, 5 / 12 of padding, 14px. Either a fixed prefix
 * ("Report Basis :") or a choosable field ("Date Range ⌄ :") before the value
 * ("This Year ⌄"); each choosable part opens its own menu, anchored to itself.
 */

export interface FilterPart {
  text: string;
  /** Names the menu it opens — "Date range", "Report basis". */
  label: string;
  onOpen: (anchor: HTMLElement) => void;
  open?: boolean;
}

export interface FilterChipProps {
  /** A fixed label before the value — "Report Basis". */
  prefix?: string;
  /** A choosable field before the value — "Date Range ⌄". */
  field?: FilterPart;
  value: FilterPart;
  /** Books' 134px value box (a select), rather than hugging the text. */
  wide?: boolean;
}

/*  Books' down-open-mini, 8px.  */
function Caret({ open }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
      className={cn('block flex-none size-4 text-reports-head-text transition-transform', open && 'rotate-180')}>
      <path d="M2.157 159.57c0 13.773 5.401 27.542 16.195 38.02l198.975 192.867c21.411 20.725 55.94 20.725 77.34 0L493.63 197.59c21.508-20.846 21.637-54.778.269-75.773-21.35-20.994-56.104-21.098-77.612-.26L256.004 276.93 95.721 121.562c-21.528-20.833-56.268-20.734-77.637.26C7.472 132.261 2.157 145.923 2.157 159.57z" />
    </svg>
  );
}

const PART = cn(
  'inline-flex items-center gap-3 p-0 m-0 border-0 bg-transparent cursor-pointer text-body-lg text-reports-cell',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
);

export function FilterChip({ prefix, field, value, wide = false }: FilterChipProps) {
  return (
    <span className={cn(
      'box-border inline-flex items-center h-reports-chip px-6 ms-bs-2 rounded-md',
      'border border-solid border-reports-filter bg-reports-filter hover:border-reports-filter-hover',
      'transition-colors motion-reduce:transition-none',
    )}>
      {prefix ? <span className="pe-5 text-body-lg text-reports-cell">{prefix}&nbsp;:</span> : null}
      {field ? (
        <>
          <button type="button" aria-haspopup="menu" aria-expanded={Boolean(field.open)} aria-label={`${field.label}: ${field.text}`}
            onClick={(e) => field.onOpen(e.currentTarget)} className={PART}>
            {field.text}
            <Caret open={field.open} />
          </button>
          <span aria-hidden className="px-5 text-body-lg text-reports-cell">:</span>
        </>
      ) : null}
      <button type="button" aria-haspopup="menu" aria-expanded={Boolean(value.open)} aria-label={`${value.label}: ${value.text}`}
        onClick={(e) => value.onOpen(e.currentTarget)} className={cn(PART, 'justify-between', wide && 'min-w-reports-select')}>
        {value.text}
        <Caret open={value.open} />
      </button>
    </span>
  );
}

export interface FilterBarProps {
  /** The FilterChips. */
  children: ReactNode;
  /** Books' "More Filters" chip. */
  more?: { label: string; onClick: (anchor: HTMLElement) => void; active?: boolean };
  /** Run Report and its split menu — a SplitButton. */
  run?: ReactNode;
  className?: string;
}

export function FilterBar({ children, more, run, className }: FilterBarProps) {
  return (
    <div className={cn('flex items-center bg-surface-default border-0 border-b border-solid border-reports-rule', className)}>
      <span className="flex flex-none items-center gap-2 py-6 ps-8 text-body-lg text-reports-cell">
        <svg viewBox="0 0 370.42 413.65" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm">
          <path d="M202.47 413.65c-9.72 0-19.41-2.75-27.88-8.19l-26.06-16.75c-19.64-12.62-31.35-34.09-31.35-57.44l.03-73.63c0-20.43-7-40.49-19.73-56.47L12.8 94.83C-1.31 77.13-3.96 53.46 5.87 33.06 15.7 12.67 35.87 0 58.51 0h253.41c22.59 0 42.75 12.63 52.59 32.97 9.85 20.33 7.26 43.98-6.75 61.7l-84.21 106.54c-12.59 15.93-19.52 35.88-19.52 56.18v104.68c0 18.87-10.29 36.21-26.85 45.26a51.461 51.461 0 0 1-24.71 6.31Zm-43.29-82.37c0 8.98 4.51 17.24 12.06 22.09l26.06 16.75c4.15 2.67 7.89 1.36 9.75.35s4.98-3.46 4.98-8.39V257.4c0-29.71 10.15-58.92 28.57-82.23l84.21-106.54c5.77-7.29 3.25-14.56 1.9-17.35-1.35-2.79-5.49-9.27-14.79-9.27H58.51c-9.32 0-13.46 6.5-14.8 9.3-1.35 2.8-3.85 10.08 1.95 17.37l84.68 106.33c18.63 23.39 28.88 52.74 28.87 82.65l-.03 73.63Z" />
        </svg>
        Filters&nbsp;:
      </span>
      <div className="flex flex-wrap items-center gap-y-2 ps-2 pe-3 py-2">
        {children}
        {more ? (
          <button
            type="button"
            onClick={(e) => more.onClick(e.currentTarget)}
            aria-expanded={Boolean(more.active)}
            className={cn(
              'box-border inline-flex items-center gap-2 h-reports-chip px-6 ms-bs-2 rounded-md cursor-pointer',
              'border border-solid border-reports-filter bg-reports-filter hover:border-reports-filter-hover',
              'text-body-lg', more.active ? 'text-reports-link' : 'text-reports-cell',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}
          >
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-8 text-reports-nav-glyph-current">
              <path d="M255.8 40.8c-118.9 0-215.4 96.5-215.4 215.4s96.5 215.4 215.4 215.4 215.4-96.4 215.4-215.4S374.7 40.8 255.8 40.8zm94.5 237h-72.9v72.9c-.3 11.9-10.1 21.4-22.1 21.2-11.6-.2-20.9-9.6-21.2-21.2v-72.9h-72.9c-11.9 0-21.6-9.7-21.6-21.6s9.7-21.6 21.6-21.6h72.9v-72.9c.3-11.9 10.1-21.4 22.1-21.2 11.6.2 20.9 9.6 21.2 21.2v72.9h72.9c11.9 0 21.6 9.7 21.6 21.6 0 12-9.7 21.6-21.6 21.6z" />
            </svg>
            {more.label}
          </button>
        ) : null}
        {run ? <span className="ms-10">{run}</span> : null}
      </div>
    </div>
  );
}
