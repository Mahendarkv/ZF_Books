import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Checkbox } from '../Checkbox/Checkbox';
import { BooksGlyph } from '../../icons/books';

/**
 * LIST TABLE — a Books module list (Items, Customers, Invoices…): zohobooks_web
 * zb-tables.scss `.zi-table` with app-variables.scss:98-110, exactly.
 *  · a sticky header band in #F9F9FB, its labels 11px, 600, uppercase, 0.5px
 *    tracking, #6C718A, 10 above and below; a #EBEAF2 rule under it and under
 *    every row;
 *  · rows on white, #F6F6FA on hover, #F1F1FA when selected or open, an
 *    inactive record's text in #6C718A;
 *  · a leading checkbox column when the list allows bulk actions;
 *  · sortable headers carry Books' small caret, turned up for ascending.
 *
 * A row click opens the record (`onRowClick`); the name cell should still be a
 * real link or button so the record is reachable without a pointer.
 */

export interface ListColumn<Row> {
  id: string;
  header: string;
  align?: 'start' | 'end';
  sortable?: boolean;
  /**
   * The record's name: drawn as Books' link (#1C5BD9) and made a real button
   * that opens the record, so it is reachable by keyboard as well as by the
   * row click. An inactive (muted) row's name is muted too.
   */
  primary?: boolean;
  cell: (row: Row) => ReactNode;
  /**
   * A muted line under the cell — Books' description under a price list's name
   * (pricebooks-item.hbs `.text-muted.font-small`). Not part of the link.
   */
  subtext?: (row: Row) => ReactNode;
}

export interface ListSort {
  columnId: string;
  direction: 'asc' | 'desc';
}

export interface ListTableProps<Row> {
  /** Names the table for assistive technology — "Items". */
  caption: string;
  columns: ListColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  selection?: {
    selected: ReadonlySet<string>;
    onChange: (next: Set<string>) => void;
    allLabel: string;
    rowLabel?: (row: Row) => string;
  };
  sort?: ListSort;
  onSortChange?: (next: ListSort) => void;
  onRowClick?: (row: Row) => void;
  /** The record open beside the list — drawn selected. */
  activeKey?: string;
  /** A record shown in the muted ink — Books' inactive rows. */
  muted?: (row: Row) => boolean;
  /** Hide the header band (the narrow list beside an open record). */
  headless?: boolean;
  /**
   * Books' row actions (pricebooks-item.hbs `.row-action`): a last cell whose
   * content shows only while the row is hovered or holds focus — "Edit |
   * Mark as Inactive | Delete" on a price list. Keyboard users reach them by
   * tabbing into the row, which reveals them.
   */
  rowActions?: (row: Row) => ReactNode;
  /** The row-actions header's accessible name. Default "Actions". */
  rowActionsLabel?: string;
  empty?: ReactNode;
  className?: string;
}

const TH = 'box-border py-bs-3 px-bs-4 text-label leading-books-normal font-semibold uppercase tracking-list-head text-list-head-text';
const TD = 'box-border py-bs-4 px-bs-4 text-body leading-books-normal align-top border-0 border-b border-solid border-list-rule';

export function ListTable<Row>({
  caption, columns, rows, rowKey, selection, sort, onSortChange, onRowClick, activeKey, muted,
  headless = false, rowActions, rowActionsLabel = 'Actions', empty, className,
}: ListTableProps<Row>) {
  const keys = rows.map(rowKey);
  const chosen = selection ? keys.filter((k) => selection.selected.has(k)).length : 0;
  const all = !selection || chosen === 0 ? 'unchecked' : chosen === keys.length ? 'checked' : 'indeterminate';
  const span = columns.length + (selection ? 1 : 0) + (rowActions ? 1 : 0);

  return (
    <table className={cn('w-full border-collapse', className)}>
      <caption className="sr-only">{caption}</caption>
      {headless ? null : (
        <thead>
          <tr>
            {selection ? (
              <th scope="col" className={cn(TH, 'sticky top-0 z-1 w-0 ps-10 bg-list-head-band border-0 border-b border-solid border-list-rule')}>
                <Checkbox
                  selection={all}
                  onSelectionChange={() => selection.onChange(all === 'checked' ? new Set() : new Set(keys))}
                  ariaLabel={selection.allLabel}
                />
              </th>
            ) : null}
            {columns.map((c) => {
              const active = sort?.columnId === c.id;
              const can = Boolean(c.sortable && onSortChange);
              const next: 'asc' | 'desc' = active && sort?.direction === 'asc' ? 'desc' : 'asc';
              return (
                <th
                  key={c.id}
                  scope="col"
                  aria-sort={!can ? undefined : active ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                  className={cn(TH, 'sticky top-0 z-1 bg-list-head-band border-0 border-b border-solid border-list-rule',
                    c.align === 'end' ? 'text-end' : 'text-start')}
                >
                  {can ? (
                    <button
                      type="button"
                      onClick={() => onSortChange?.({ columnId: c.id, direction: next })}
                      className={cn(
                        'inline-flex items-center gap-2 p-0 m-0 border-0 bg-transparent cursor-pointer uppercase',
                        'text-label font-semibold tracking-list-head text-list-head-text',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                      )}
                    >
                      {c.header}
                      {active ? (
                        <BooksGlyph name="caret-down" className={cn('size-4', sort?.direction === 'asc' && 'rotate-180')} />
                      ) : null}
                    </button>
                  ) : c.header}
                </th>
              );
            })}
            {rowActions ? (
              <th scope="col" className={cn(TH, 'sticky top-0 z-1 bg-list-head-band border-0 border-b border-solid border-list-rule')}>
                <span className="sr-only">{rowActionsLabel}</span>
              </th>
            ) : null}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={span} className="py-20 px-bs-4 text-center text-body text-list-head-text">{empty}</td>
          </tr>
        ) : rows.map((row) => {
          const k = rowKey(row);
          const isSel = selection?.selected.has(k) ?? false;
          const isOpen = activeKey === k;
          return (
            <tr
              key={k}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              aria-selected={selection ? isSel : undefined}
              className={cn(
                'group/row transition-colors duration-150 motion-reduce:transition-none',
                onRowClick && 'cursor-pointer',
                isSel || isOpen ? 'bg-list-row-selected' : 'bg-surface-default hover:bg-list-row-hover',
                muted?.(row) ? 'text-list-head-text' : 'text-list-cell',
              )}
            >
              {selection ? (
                <td className={cn(TD, 'w-0 ps-10')} onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    selection={isSel ? 'checked' : 'unchecked'}
                    onSelectionChange={() => {
                      const next = new Set(selection.selected);
                      if (next.has(k)) next.delete(k); else next.add(k);
                      selection.onChange(next);
                    }}
                    ariaLabel={selection.rowLabel?.(row) ?? k}
                  />
                </td>
              ) : null}
              {columns.map((c) => (
                <td key={c.id} className={cn(TD, c.align === 'end' ? 'text-end' : 'text-start')}>
                  {c.primary ? (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onRowClick?.(row); }}
                      className={cn(
                        'p-0 m-0 border-0 bg-transparent cursor-pointer text-start text-body leading-books-normal break-words',
                        muted?.(row) ? 'text-list-head-text' : 'text-list-link',
                        'hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
                      )}
                    >
                      {c.cell(row)}
                    </button>
                  ) : c.cell(row)}
                  {c.subtext?.(row) ? (
                    <span className="block mt-1 text-body-sm text-list-head-text">{c.subtext(row)}</span>
                  ) : null}
                </td>
              ))}
              {rowActions ? (
                <td className={cn(TD, 'text-end whitespace-nowrap')} onClick={(e) => e.stopPropagation()}>
                  <span className="invisible group-hover/row:visible group-focus-within/row:visible">{rowActions(row)}</span>
                </td>
              ) : null}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
