import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * REPORT SHEET — a report's printed body: Books' report header and table
 * (zohobooks_web reports/common/table-header.hbs, reports.scss
 * `.financial-comparison`, the zi-table), exactly:
 *  · centred, 25 above and below: the organisation (14, muted), the report's
 *    name (18 / 500), "Basis : Accrual" (Basis muted) and the period;
 *  · a table at least 60% wide, centred: a #F9F9FB header band with 12px
 *    uppercase labels in #6C718A (amount columns end-aligned), 14px cells;
 *  · `statement` rows — a section title at 600; an account indented by depth,
 *    its name and amount as links in #1C5BD9; a total at 600 closed by a 1px
 *    #EBEAF2 rule; a grand total (Gross Profit, Net Profit/Loss) ruled above
 *    and below, the last one with Books' 3px double #C6C6C6;
 *  · `table` rows — plain 13px cells on #EBEAF2 rules, a bold total row, the
 *    linked columns in #1C5BD9;
 *  · no rows: Books' "There are no transactions during the selected date
 *    range." centred in the body.
 */

export interface SheetColumn {
  label: string;
  /** Amount columns end-align. */
  align?: 'start' | 'center' | 'end';
}

export type SheetRow =
  | { kind: 'section'; label: string; depth?: number }
  | { kind: 'account'; cells: string[]; depth?: number }
  | { kind: 'total'; cells: string[]; depth?: number }
  | { kind: 'grand'; cells: string[] }
  | { kind: 'line'; cells: string[] }
  | { kind: 'plain'; cells: string[]; links?: number[] };

export interface ReportSheetProps {
  org: string;
  title: string;
  /** "Accrual" — shown as "Basis : Accrual". */
  basis?: string;
  /** "From 01/04/2026 To 31/03/2027". */
  period?: ReactNode;
  columns: SheetColumn[];
  rows: SheetRow[];
  /** Totals for a `table` sheet. */
  total?: string[];
  layout?: 'statement' | 'table';
  empty?: string;
  /** A linked cell was followed (an account, a transaction). */
  onLink?: (text: string) => void;
  /** Replaces the table under the title block — Chart View's chart. */
  body?: ReactNode;
  /** Books' Report Layout: `compact` rows pad 5 instead of 9. */
  density?: 'classic' | 'compact';
  /** Books' Report Layout: `bordered` rules every cell. */
  design?: 'default' | 'bordered';
  /** In print, repeat the column headers on each page (Books' "Column Headers on Each Page"). */
  repeatHead?: boolean;
  className?: string;
}

const ALIGN = { start: 'text-start', center: 'text-center', end: 'text-end' } as const;
const INDENT = ['ps-bs-4', 'ps-10', 'ps-15', 'ps-20'];

export function ReportSheet({
  org, title, basis, period, columns, rows, total, layout = 'statement',
  empty = 'There are no transactions during the selected date range.', onLink, body,
  density = 'classic', design = 'default', repeatHead = true, className,
}: ReportSheetProps) {
  const statement = layout === 'statement';
  const ruled = design === 'bordered' && 'border border-solid border-reports-rule';
  const cellText = statement ? 'text-body-lg' : 'text-body';
  const lastGrand = rows.reduce((at, r, i) => (r.kind === 'grand' ? i : at), -1);
  const td = (i: number, extra?: string) => cn(
    'box-border px-bs-4 leading-books-normal text-reports-cell', cellText,
    density === 'compact' ? 'py-bs-2' : 'py-reports-row-y', ruled,
    ALIGN[columns[i]?.align ?? 'start'], extra,
  );
  const link = (text: string) => (
    <a href="#account" onClick={(e) => { e.preventDefault(); onLink?.(text); }}
      className="text-reports-link no-underline hover:underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
      {text}
    </a>
  );
  return (
    <div className={cn('box-border w-full pb-20', className)}>
      <div className="text-center my-bs-6">
        {org ? <p className="m-0 mb-bs-4 text-body-lg text-reports-head-text">{org}</p> : null}
        <h2 className="m-0 text-heading leading-none font-medium text-text-default">{title}</h2>
        {basis ? (
          <p className="m-0 pt-bs-3 text-body-lg text-reports-cell">
            <span className="text-reports-head-text">Basis</span>&nbsp;:&nbsp;{basis}
          </p>
        ) : null}
        {period ? <p className="m-0 pt-bs-3 text-body-lg text-reports-cell">{period}</p> : null}
      </div>
      {body ?? (
      <table className={cn('mx-auto border-collapse', statement ? 'min-w-reports-sheet' : 'w-full')}>
        <thead className={repeatHead ? undefined : 'print:table-row-group'}>
          <tr>
            {columns.map((c, i) => (
              <th key={c.label} scope="col" className={cn(
                'box-border py-reports-cell-y px-bs-4 bg-reports-head-band text-body-sm font-medium uppercase text-reports-head-text', ruled,
                ALIGN[c.align ?? 'start'], i === 0 && statement && 'ps-bs-4',
              )}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-20 text-center text-body text-reports-head-text">{empty}</td>
            </tr>
          ) : rows.map((r, ri) => {
            const key = `${ri}`;
            if (r.kind === 'section') {
              return (
                <tr key={key}>
                  <td colSpan={columns.length} className={cn(td(0, 'font-semibold pt-bs-4'), INDENT[r.depth ?? 0])}>{r.label}</td>
                </tr>
              );
            }
            if (r.kind === 'plain') {
              return (
                <tr key={key} className="border-0 border-t border-solid border-reports-rule">
                  {r.cells.map((c, i) => <td key={`${key}-${i}`} className={td(i)}>{r.links?.includes(i) && c ? link(c) : c}</td>)}
                </tr>
              );
            }
            const isGrand = r.kind === 'grand';
            const bold = r.kind === 'total' || isGrand || r.kind === 'line';
            const depth = 'depth' in r ? (r.depth ?? 0) : 0;
            return (
              <tr key={key} className={cn(
                (r.kind === 'total') && 'border-0 border-b border-solid border-reports-rule',
                isGrand && 'border-0 border-y border-solid border-reports-rule',
                isGrand && ri === lastGrand && 'border-b-3 border-double border-b-reports-total-rule',
              )}>
                {r.cells.map((c, i) => (
                  <td key={`${key}-${i}`} className={cn(
                    td(i, cn(bold && 'font-semibold')),
                    i === 0 && INDENT[r.kind === 'account' ? depth + (depth ? 0 : 1) : depth],
                  )}>
                    {r.kind === 'account' && c && (i === 0 || i === r.cells.length - 1) ? link(c) : c}
                  </td>
                ))}
              </tr>
            );
          })}
          {total && rows.length ? (
            <tr className="border-0 border-t border-solid border-reports-rule">
              {total.map((c, i) => <td key={`t-${i}`} className={td(i, 'font-semibold')}>{c}</td>)}
            </tr>
          ) : null}
        </tbody>
      </table>
      )}
    </div>
  );
}
