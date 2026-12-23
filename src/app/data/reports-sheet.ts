/**
 * REPORT SHEETS — one report's columns and rows for the options Books' Customize
 * Report panel sets (report-customization.hbs): the date ranges (the period and
 * any Compare With periods), the report basis, Filter Accounts and the columns
 * shown, in the order Show / Hide Columns put them. The details screen renders
 * the result; Export writes it out as PDF / XLS / XLSX / CSV.
 *
 * A statement's columns are Books' — Account and Total (locked), Account Code
 * and Year To Date (from the fiscal year's start to the period's end). A table
 * report's columns are its own; the first is locked.
 */

import type { ColumnOption, SheetColumn, SheetRow } from '@canon';
import {
  FISCAL_START_MONTH, balanceSheet, cashFlow, fmtDate, money, profitAndLoss, tableData,
} from './reports';
import type { Basis, DatePreset, DateRange, FinRow, ReportDef } from './reports';
import type { ExportTable } from './reports-export';
import type { LayoutPrefs } from './reports-schedule';

export type AccountFilter = 'non_zero' | 'has_transaction' | 'all';

/** Books' Filter Accounts, with the line it shows under each. */
export const ACCOUNT_FILTERS: { value: AccountFilter; label: string; description: string }[] = [
  { value: 'non_zero', label: 'Accounts Without Zero Balance', description: 'Filter every account except the ones with zero-balance.' },
  { value: 'has_transaction', label: 'Accounts With Transactions', description: 'Filter the accounts with transactions that were created during the specified period.' },
  { value: 'all', label: 'All Accounts', description: 'Display all accounts, including the ones with zero balance.' },
];

export const COMPARE_MODES = ['None', 'Previous Year(s)', 'Previous Period(s)'];

export const isStatement = (def: ReportDef) => def.kind !== 'table';

/** Every column the report can show — Show / Hide Columns' lists. */
export function columnOptions(def: ReportDef): ColumnOption[] {
  if (!isStatement(def)) {
    return (def.columns ?? []).map((c, i) => ({ id: c, label: c, group: 'Reports', locked: i === 0 }));
  }
  return [
    { id: 'account', label: 'Account', group: 'Reports', locked: true },
    ...(def.kind !== 'cashflow' ? [{ id: 'code', label: 'Account Code', group: 'Reports' }] : []),
    { id: 'total', label: 'Total', group: 'Reports', locked: true },
    ...(def.asOf ? [] : [{ id: 'ytd', label: 'Year To Date', group: 'Reports' }]),
  ];
}

/** The columns a report opens with. */
export const defaultColumns = (def: ReportDef) => columnOptions(def).filter((c) => c.id !== 'ytd').map((c) => c.id);

export const shiftYears = (r: DateRange, n: number): DateRange => ({
  from: new Date(r.from.getFullYear() - n, r.from.getMonth(), r.from.getDate()),
  to: new Date(r.to.getFullYear() - n, r.to.getMonth(), r.to.getDate()),
});
export const shiftPeriod = (r: DateRange, n: number): DateRange => {
  const days = Math.round((r.to.getTime() - r.from.getTime()) / 86400000) + 1;
  return {
    from: new Date(r.from.getFullYear(), r.from.getMonth(), r.from.getDate() - days * n),
    to: new Date(r.to.getFullYear(), r.to.getMonth(), r.to.getDate() - days * n),
  };
};

/** The period and the ones it's compared with, newest first. */
export function compareRanges(range: DateRange, compare: { mode: string; count: number }): DateRange[] {
  const list = [range];
  if (compare.mode === 'None') return list;
  for (let i = 1; i <= compare.count; i += 1) list.push(compare.mode === 'Previous Year(s)' ? shiftYears(range, i) : shiftPeriod(range, i));
  return list;
}

const yearToDate = (r: DateRange): DateRange => {
  const y = r.to.getMonth() >= FISCAL_START_MONTH ? r.to.getFullYear() : r.to.getFullYear() - 1;
  return { from: new Date(y, FISCAL_START_MONTH, 1), to: r.to };
};

const statementRows = (def: ReportDef, r: DateRange, basis: Basis): FinRow[] => (
  def.kind === 'pnl' ? profitAndLoss(r, basis) : def.kind === 'balance' ? balanceSheet(r, basis) : cashFlow(r, basis)
);

const endAligned = /Amount|Total|Balance|Sales|Debit|Credit|Value|Days|Current|Count|Price|Quantity|Hours|Tax|Cost|Profit|Revenue|%/;

export interface SheetOptions {
  ranges: DateRange[];
  basis: Basis;
  accounts: AccountFilter;
  /** Column ids, in order. */
  columns: string[];
}

export interface Sheet {
  columns: SheetColumn[];
  rows: SheetRow[];
  total?: string[];
}

export function buildSheet(def: ReportDef, { ranges, basis, accounts, columns: picked }: SheetOptions): Sheet {
  const known = columnOptions(def).map((c) => c.id);
  const ids = picked.filter((id) => known.includes(id));

  if (!isStatement(def)) {
    const all = def.columns ?? [];
    const idx = ids.map((id) => all.indexOf(id));
    const data = tableData(def.id, ranges[0], basis);
    return {
      columns: idx.map((i) => ({ label: all[i], align: (i > 0 && endAligned.test(all[i]) ? 'end' : 'start') as 'start' | 'end' })),
      rows: data.rows.map((cells) => ({
        kind: 'plain' as const,
        cells: idx.map((i) => cells[i] ?? ''),
        links: data.links?.map((l) => idx.indexOf(l)).filter((l) => l >= 0),
      })),
      total: data.total ? idx.map((i) => data.total?.[i] ?? '') : undefined,
    };
  }

  const main = statementRows(def, ranges[0], basis);
  const others = ranges.slice(1).map((r) => statementRows(def, r, basis));
  const ytd = ids.includes('ytd') ? statementRows(def, yearToDate(ranges[0]), basis) : [];
  const valueOf = (list: FinRow[], label: string) => {
    const f = list.find((x) => x.kind !== 'section' && x.label === label);
    return f && f.kind !== 'section' ? f.value : 0;
  };

  const columns: SheetColumn[] = ids.flatMap((id): SheetColumn[] => {
    if (id === 'account') return [{ label: 'Account' }];
    if (id === 'code') return [{ label: 'Account Code', align: 'center' }];
    if (id === 'ytd') return [{ label: 'Year To Date', align: 'end' }];
    return ranges.length > 1
      ? ranges.map((r) => ({ label: def.asOf ? `As of ${fmtDate(r.to)}` : `${fmtDate(r.from)} - ${fmtDate(r.to)}`, align: 'end' as const }))
      : [{ label: 'Total', align: 'end' }];
  });

  const rows: SheetRow[] = main
    .filter((x) => !(accounts !== 'all' && x.kind === 'account' && x.value === 0))
    .map((x): SheetRow => {
      if (x.kind === 'section') return { kind: 'section', label: x.label, depth: x.depth };
      const cells = ids.flatMap((id) => {
        if (id === 'account') return [x.label];
        if (id === 'code') return [x.kind === 'account' ? x.code ?? '' : ''];
        if (id === 'ytd') return [money(valueOf(ytd, x.label))];
        return [money(x.value), ...others.map((o) => money(valueOf(o, x.label)))];
      });
      if (x.kind === 'grand') return { kind: 'grand', cells };
      if (x.kind === 'line') return { kind: 'line', cells };
      return { kind: x.kind, cells, depth: x.depth };
    });
  return { columns, rows };
}

/** The sheet as an export file's table: the heading lines, the columns, the rows (sections and totals bold). */
export function toExportTable(title: string, heading: string[], sheet: Sheet): ExportTable {
  return {
    title,
    heading,
    columns: sheet.columns.map((c) => c.label),
    rows: [
      ...sheet.rows.map((r) => (r.kind === 'section'
        ? { cells: [r.label], bold: true }
        : { cells: r.cells, bold: r.kind === 'total' || r.kind === 'grand' || r.kind === 'line' })),
      ...(sheet.total && sheet.rows.length ? [{ cells: sheet.total, bold: true }] : []),
    ],
  };
}

/** What a report runs with — the filters and Customize Report's choices. */
export interface ReportCriteria {
  preset: DatePreset;
  custom?: DateRange;
  basis: Basis;
  accounts: AccountFilter;
  compare: { mode: string; count: number };
  /** Column ids, in order. */
  columns: string[];
}

export const defaultCriteria = (def: ReportDef): ReportCriteria => ({
  preset: 'This Year', basis: 'Accrual', accounts: 'non_zero', compare: { mode: 'None', count: 1 }, columns: defaultColumns(def),
});

/** A saved custom report (Books' Report Preferences step): its base report, its name, folder and criteria. */
export interface CustomReport {
  id: string;
  baseId: string;
  name: string;
  /** Books' "Name in Export" — the export file's name. */
  exportName: string;
  folder: string;
  description: string;
  criteria: ReportCriteria;
  layout: LayoutPrefs;
  createdBy: string;
}
