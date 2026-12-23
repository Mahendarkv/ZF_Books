import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * INSIGHT CARD — one of Zia's Summary's report cards (zohobooks_web
 * ai-summary-dashboard-component.hbs, zf-zia.scss, dashboard.scss), exactly:
 *  · a white card, 1px #EBEAF2, radius 10, `.shadow-sm`, padding 20, 15 above;
 *  · a header on a 1px rule with 10 under it: a 45 circle (#FAFAFC, 1px
 *    #EBEAF2) holding an 18 glyph in #6C718A, 15 to the title (16 / 500), the
 *    description under it (13, #4A4D63), and the period on the right with its
 *    14 calendar glyph (#9598AB) and 13 text in #21263C;
 *  · two equal columns 30 apart, 15 below: the chart panel — 1px #EBEAF2,
 *    radius 10, padding 15 / 10, Books' four-stop sweep, its title at 13 in
 *    #565A70 — and the insights: a 12 sparkle and "Insights" in #2D3145, then
 *    up to three items 15 apart, each a 16 bulb and 13 rich text, then
 *    "More Insights" as a link.
 *
 * Rich text is Books' `processInsightMap` (reports-utils.js:153-193): a date is
 * italic 600, a number or a column name 600, a positive number 600 #197B55, a
 * negative one 600 #C85022.
 *
 * `animated` (default) is Books' entrance: hidden, then a 30px drop and fade
 * over 0.5s starting at 3s — as the greeting above finishes typing.
 */

export type InsightRun =
  | string
  | { text: string; as: 'strong' | 'date' | 'positive' | 'negative' };

export interface InsightCardProps {
  /** An 18px glyph painting `currentColor`. */
  icon: ReactNode;
  title: string;
  description: string;
  /** "This Year". */
  period: string;
  /** A 14px calendar glyph painting `currentColor`. */
  periodIcon?: ReactNode;
  /** The chart panel's title — "Forecasted Net Profit/Loss". */
  chartTitle: string;
  /** The panel's content: a `ForecastChart`, or a total and an `AgingBar`. */
  chart: ReactNode;
  insightsLabel?: string;
  /** A 12px sparkle painting `currentColor`, before "Insights". */
  insightsIcon?: ReactNode;
  /** The bulb before each insight — Books' multicolour `pagetips-color`. */
  bulb?: string;
  insights: InsightRun[][];
  more?: { label: string; onSelect: () => void };
  animated?: boolean;
  className?: string;
}

const RUN = {
  strong: 'font-semibold',
  date: 'italic font-semibold',
  positive: 'font-semibold text-zia-positive',
  negative: 'font-semibold text-zia-negative',
} as const;

export function InsightCard({
  icon, title, description, period, periodIcon, chartTitle, chart,
  insightsLabel = 'Insights', insightsIcon, bulb, insights, more, animated = true, className,
}: InsightCardProps) {
  return (
    <article
      aria-label={title}
      className={cn(
        'box-border w-full mt-bs-4 p-10',
        'bg-surface-default border border-solid border-zia-edge rounded-xlg shadow-books-sm',
        animated && 'animate-zia-card motion-reduce:animate-none',
        className,
      )}
    >
      <header className="flex items-center pb-bs-3 border-0 border-b border-solid border-zia-edge">
        <span aria-hidden className={cn(
          'grid flex-none place-items-center box-border size-zia-icon me-bs-4 rounded-full',
          'bg-zia-icon-surface border border-solid border-zia-edge text-zia-muted',
        )}>
          <span className="block size-books-icon-lg">{icon}</span>
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="m-0 mb-bs-2 text-books-16 leading-books-tight font-medium text-text-default">{title}</h3>
          <p className="m-0 mb-bs-3 text-body leading-books text-zia-description">{description}</p>
        </div>
        <span className="flex flex-none items-center ms-bs-4 text-body whitespace-nowrap">
          {periodIcon ? <span aria-hidden className="block size-icon-sm text-zia-calendar">{periodIcon}</span> : null}
          <span className="ms-bs-2 text-zia-period">{period}</span>
        </span>
      </header>

      <div className="grid grid-cols-2 max-lg:grid-cols-1 gap-15 mt-bs-4">
        <div className="flex flex-col items-center min-w-0 box-border py-bs-4 px-bs-3 border border-solid border-zia-edge rounded-xlg bg-zia-panel">
          <p className="m-0 text-body text-zia-chart-title">{chartTitle}</p>
          {chart}
        </div>
        <div className="min-w-0">
          <p className="flex items-start m-0 mb-bs-4 text-body text-zia-insights-head">
            {insightsIcon ? <span aria-hidden className="block flex-none size-icon-xs mt-bs-1">{insightsIcon}</span> : null}
            <span className="ms-bs-2">{insightsLabel}</span>
          </p>
          <ul className="list-none m-0 p-0">
            {insights.map((runs) => (
              <li key={runs.map((r) => (typeof r === 'string' ? r : r.text)).join('')} className="flex mb-bs-4">
                {bulb ? <img src={bulb} alt="" width={16} height={16} className="block flex-none size-8 mt-bs-1" /> : null}
                <p className="m-0 ms-bs-2 text-body leading-books text-text-default">
                  {runs.map((r, j) => (typeof r === 'string'
                    ? <span key={`t${j}`}>{r}</span>
                    : <span key={`r${j}`} className={RUN[r.as]}>{r.text}</span>))}
                </p>
              </li>
            ))}
          </ul>
          {more ? (
            <button
              type="button"
              onClick={more.onSelect}
              className={cn(
                'p-0 m-0 border-0 bg-transparent cursor-pointer text-body text-homehead-link',
                'hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
              )}
            >
              {more.label}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
