import type { ProductColumn, ProductRow, TotalRow } from '@canon';
import { TAX_OPTIONS, fmt2, lineTotal } from '../data/sales-txn';
import type { Totals, TxnLine } from '../data/sales-txn';
import { newLine } from './salesKit';

/**
 * The Purchases menu's item table — CLAUDE.md's "Every line-item table is the
 * same table": a bill's, a purchase order's and an expense's lines are authored
 * in canon `ProductTable`, with the totals in its own card. This file only maps
 * the module's `TxnLine`s onto `ProductRow`s and back, and the module's
 * `Totals` onto `TotalRow`s.
 */

/** A purchase line — a `TxnLine`, and on a bill the account it books to. */
export type PurchaseLine = TxnLine & { account?: string };

interface Option { value: string; label: string }

export function lineColumns({ items, accounts, discount }: { items: Option[]; accounts?: Option[]; discount?: boolean }): ProductColumn[] {
  return [
    { id: 'item', label: 'Item Details', kind: 'select', options: items, placeholder: 'Type or click to select an item.', width: 240, min: 180, required: true },
    ...(accounts ? [{ id: 'account', label: 'Account', kind: 'select' as const, options: accounts, placeholder: 'Select an account', width: 190, min: 150, required: true }] : []),
    { id: 'description', label: 'Description', kind: 'input', placeholder: 'Add a description', width: 240, min: 160, flex: true },
    { id: 'qty', label: 'Quantity', kind: 'input', format: 'decimal', width: 100, min: 80, required: true },
    { id: 'rate', label: 'Rate', kind: 'input', format: 'decimal', width: 110, min: 90 },
    ...(discount ? [{ id: 'discount', label: 'Discount', kind: 'input' as const, format: 'decimal' as const, width: 100, min: 80 }] : []),
    { id: 'tax', label: 'Tax', kind: 'select', options: TAX_OPTIONS, placeholder: 'Select a Tax', width: 150, min: 120 },
    { id: 'amount', label: 'Amount', kind: 'read-only', align: 'end', width: 120, min: 100 },
  ];
}

export const toRows = (lines: PurchaseLine[]): ProductRow[] => lines.map((l) => ({
  id: l.key,
  kind: 'item',
  values: {
    item: l.itemId, account: l.account ?? '', description: l.description, qty: l.qty, rate: l.rate,
    discount: l.discount, tax: l.tax, amount: fmt2(lineTotal(l)),
  },
}));

/**
 * Rows back to lines. A row whose item just changed takes the item's own facts
 * (`pick` — its purchase rate, description, tax and account), as Books fills
 * them when an item is chosen.
 */
export function fromRows<L extends PurchaseLine>(rows: ProductRow[], prev: L[], blank: () => L, pick: (itemId: string) => Partial<L>): L[] {
  return rows.filter((r) => r.kind === 'item').map((r) => {
    const before = prev.find((p) => p.key === r.id);
    const base = before ?? blank();
    const v = r.values ?? {};
    const line: L = {
      ...base,
      key: r.id,
      itemId: v.item ?? '',
      description: v.description ?? '',
      qty: v.qty ?? '',
      rate: v.rate ?? '',
      discount: v.discount ?? '0',
      tax: v.tax ?? '',
      //  Only a bill's lines carry an account; an order's never grow one.
      ...('account' in base ? { account: v.account ?? '' } : {}),
    };
    return line.itemId && line.itemId !== before?.itemId ? { ...line, ...pick(line.itemId) } : line;
  });
}

/** Clone a row, or insert a blank one below it — the row ⋯. */
export function rowMenu<L extends PurchaseLine>(lines: L[], id: string, action: 'clone' | 'insert-row' | 'insert-header', blank: () => L): L[] {
  const i = lines.findIndex((l) => l.key === id);
  if (i < 0 || action === 'insert-header') return lines;
  const add = action === 'clone' ? { ...lines[i], key: newLine().key } : blank();
  return [...lines.slice(0, i + 1), add, ...lines.slice(i + 1)];
}

/**
 * The totals card: Sub Total, Discount (%, typed), each tax, any extra line
 * (TDS / TCS), Adjustment (typed), Total ( ₹ ). `onTotalInput` ids are
 * `discount` and `adjustment`.
 */
export function totalRows(t: Totals, discount: string, adjustment: string, extra: TotalRow[] = []): TotalRow[] {
  return [
    { id: 'sub', label: 'Sub Total', kind: 'static', amount: fmt2(t.subTotal) },
    { id: 'discount', label: 'Discount (%)', kind: 'editable', input: discount, amount: t.discount ? `- ${fmt2(t.discount)}` : '0.00' },
    ...t.taxes.map((x) => ({ id: `tax-${x.label}`, label: x.label, kind: 'static' as const, amount: fmt2(x.amount) })),
    ...extra,
    { id: 'adjustment', label: 'Adjustment', kind: 'editable', input: adjustment, amount: fmt2(t.adjustment) },
    { id: 'total', label: 'Total ( ₹ )', kind: 'emphasis', amount: fmt2(t.total) },
  ];
}
