/**
 * Shared by Quotes and Sales Orders: Books' India tax list and the totals maths
 * (zohobooks_web models/estimate.js / salesorder.js computed totals): the
 * transaction discount comes off the sub total before tax; an intra-state sale
 * (the customer's place of supply is Tamil Nadu, the org's state) splits its GST
 * into CGST + SGST halves, any other sale carries IGST; the adjustment is added
 * last. Tax labels are Books' — "CGST9 (9%)", "IGST18 (18%)".
 */
import { ORG_STATE } from './customers';

export interface TxnLine {
  key: string;
  itemId: string;
  description: string;
  qty: string;
  rate: string;
  discount: string;
  tax: string;
}

const RATES = [0, 5, 12, 18, 28];
export const TAX_OPTIONS = [
  ...RATES.map((r) => ({ value: `GST${r}`, label: `GST${r} [${r}%]`, group: 'Tax Group' })),
  ...RATES.map((r) => ({ value: `IGST${r}`, label: `IGST${r} [${r}%]`, group: 'Taxes' })),
  { value: 'exempt', label: 'Exempt', group: 'Exemption' },
  { value: 'nontaxable', label: 'Non-Taxable', group: 'Exemption' },
  { value: 'outofscope', label: 'Out of Scope', group: 'Exemption' },
];
const rateOf = (tax: string) => Number((tax.match(/(\d+)$/) ?? [])[1] ?? 0);

/** The tax an item carries for this place of supply. */
export const taxFor = (placeOfSupply: string, intraTax: string, interTax: string) =>
  (placeOfSupply === ORG_STATE ? intraTax : interTax);

export const lineTotal = (l: Pick<TxnLine, 'qty' | 'rate' | 'discount'>) => {
  const gross = (Number(l.qty) || 0) * (Number(l.rate) || 0);
  return gross - (gross * (Number(l.discount) || 0)) / 100;
};

export interface Totals {
  subTotal: number;
  discount: number;
  taxes: { label: string; amount: number }[];
  adjustment: number;
  total: number;
}

export function computeTotals(lines: TxnLine[], discountPct: string, adjustment: string): Totals {
  const subTotal = lines.reduce((s, l) => s + lineTotal(l), 0);
  const pct = Number(discountPct) || 0;
  const discount = (subTotal * pct) / 100;
  const factor = subTotal ? (subTotal - discount) / subTotal : 1;
  const buckets = new Map<string, number>();
  lines.forEach((l) => {
    if (!/^I?GST/.test(l.tax)) return;
    const r = rateOf(l.tax);
    if (!r) return;
    const base = lineTotal(l) * factor;
    if (l.tax.startsWith('IGST')) {
      const k = `IGST${r} (${r}%)`;
      buckets.set(k, (buckets.get(k) ?? 0) + (base * r) / 100);
    } else {
      const h = r / 2;
      const label = `${Number.isInteger(h) ? h : h.toFixed(1)}`;
      [`CGST${label} (${label}%)`, `SGST${label} (${label}%)`].forEach((k) => {
        buckets.set(k, (buckets.get(k) ?? 0) + (base * h) / 100);
      });
    }
  });
  const taxes = [...buckets.entries()].map(([label, amount]) => ({ label, amount: Math.round(amount * 100) / 100 }));
  const adj = Number(adjustment) || 0;
  const total = subTotal - discount + taxes.reduce((s, t) => s + t.amount, 0) + adj;
  return { subTotal, discount, taxes, adjustment: adj, total: Math.round(total * 100) / 100 };
}

/** Books' 2-decimal figure without a symbol, for the item table and the sheet. */
export const fmt2 = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const SALESPEOPLE = ['Jenner Dopeson', 'Priya Raman', 'Arjun Mehta'].map((s) => ({ value: s, label: s }));

export const DEFAULT_NOTES = 'Looking forward for your business.';
export const TERMS_PLACEHOLDER = 'Enter the terms and conditions of your business to be displayed in your transaction';

export const ORG_BLOCK = { name: 'Meedium', lines: ['Tamil Nadu', 'India', 'GSTIN 33AAJCM7781K1ZQ'] };

/** "15/10/2026" → "15 Oct 2026" (Books' list date format for this org is dd/MM/yyyy). */
export const todayDdMmYyyy = () => '07/12/2026';

/** A quote's or sales order's editable fields — `second` is the Expiry / Expected Shipment Date. */
export interface TxnValues {
  customerId: string;
  placeOfSupply: string;
  number: string;
  reference: string;
  date: string;
  second: string;
  salesperson: string;
  subject: string;
  paymentTerms: string;
  deliveryMethod: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  notes: string;
  terms: string;
}

export const emptyTxn = (number: string, date: string): TxnValues => ({
  customerId: '', placeOfSupply: 'TN', number, reference: '', date, second: '', salesperson: '', subject: '',
  paymentTerms: 'due_on_receipt', deliveryMethod: '', lines: [], discount: '0', adjustment: '0', notes: DEFAULT_NOTES, terms: '',
});
