/**
 * What a quote or sales order prints — the rows, totals and Bill To block its
 * PDF view (DocumentPreview) shows, from the shared transaction shape.
 */
import { ITEMS } from './items';
import { CUSTOMERS, placeLabel } from './customers';
import type { Address } from './customers';
import { computeTotals, fmt2, lineTotal } from './sales-txn';
import type { TxnLine } from './sales-txn';
import { formatINR } from './home';

export const addressLines = (a: Address) => [
  a.attention, a.street1, a.street2, [a.city, a.state, a.pin].filter(Boolean).join(' '), a.city || a.state ? a.country : '',
].filter(Boolean);

export const docLines = (lines: TxnLine[]) => lines.filter((l) => l.itemId).map((l) => ({
  key: l.key,
  name: ITEMS.find((i) => i.id === l.itemId)?.name ?? '',
  description: l.description,
  qty: (Number(l.qty) || 0).toFixed(2),
  rate: fmt2(Number(l.rate) || 0),
  amount: fmt2(lineTotal(l)),
}));

export const docTotals = (lines: TxnLine[], discount: string, adjustment: string) => {
  const t = computeTotals(lines, discount, adjustment);
  return [
    { label: 'Sub Total', value: fmt2(t.subTotal) },
    ...(t.discount ? [{ label: `Discount(${Number(discount)}%)`, value: `(-) ${fmt2(t.discount)}` }] : []),
    ...t.taxes.map((x) => ({ label: x.label, value: fmt2(x.amount) })),
    ...(t.adjustment ? [{ label: 'Adjustment', value: fmt2(t.adjustment) }] : []),
    { label: 'Total', value: formatINR(t.total), strong: true },
  ];
};

export const txnTotal = (lines: TxnLine[], discount: string, adjustment: string) => computeTotals(lines, discount, adjustment).total;

export const customerOf = (id: string) => CUSTOMERS.find((c) => c.id === id);

export const billTo = (customerId: string) => {
  const c = customerOf(customerId);
  return c ? { name: c.displayName, lines: [...addressLines(c.billing), ...(c.gstin ? [`GSTIN ${c.gstin}`] : [])] } : undefined;
};

/** "Place Of Supply: Karnataka (29)" — Books prints the state name and GST code. */
export const placeOfSupplyLine = (customerId: string) => {
  const c = customerOf(customerId);
  return c?.placeOfSupply ? placeLabel(c.placeOfSupply).replace(/^\[(\w+)\] - (.*)$/, '$2') : '';
};
