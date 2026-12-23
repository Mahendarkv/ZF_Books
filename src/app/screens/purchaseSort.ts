import type { TableSort } from '@canon';

/** Sort rows on their VALUE, never on what the cell renders. Dates are dd/MM/yyyy. */
export function sortRows<Row>(rows: Row[], sort: TableSort, key: (row: Row, columnId: string) => string | number): Row[] {
  return [...rows].sort((a, b) => {
    const x = key(a, sort.columnId);
    const y = key(b, sort.columnId);
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });
}

/** dd/MM/yyyy → yyyyMMdd, so a date sorts as a date. */
export const dateKey = (d: string) => d.split('/').reverse().join('');
