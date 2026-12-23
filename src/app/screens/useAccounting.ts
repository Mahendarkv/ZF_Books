import { useMemo, useSyncExternalStore } from 'react';
import { ACCOUNTS } from '../data/accounts';
import type { Account } from '../data/accounts';
import { JOURNALS } from '../data/journals';
import type { Journal } from '../data/journals';
import { BUDGETS } from '../data/budgets';
import type { Budget } from '../data/budgets';
import type { FilingSettings } from '../data/gstfiling';
import { EXPENSES } from '../data/expenses';
import { CUSTOMERS, ORG_STATE } from '../data/customers';
import { lineTotal } from '../data/sales-txn';
import { invoiceTotals, useSales } from './useSales';
import type { SalesState } from './useSales';
import { billTotals, usePayables, vendorName } from './usePayables';
import type { PayablesState } from './usePayables';

/**
 * The Accountant module's store — accounts, manual journals, budgets and the
 * GST direct-filing settings — and the posted ledger every Accountant screen
 * reads: invoices, customer payments and credit notes (useSales), bills and
 * vendor payments (usePayables), the org's expenses and published journals.
 *
 * Derived, never stored: a bill created in Purchases shows up in the Chart of
 * Accounts and in the GST summaries without either screen knowing about it.
 */

export interface AccountingState {
  accounts: Account[];
  journals: Journal[];
  budgets: Budget[];
  /** null until "Enable Now" is saved — Books' not-enabled dashboard. */
  filing: FilingSettings | null;
}

let state: AccountingState = { accounts: ACCOUNTS, journals: JOURNALS, budgets: BUDGETS, filing: null };
const listeners = new Set<() => void>();

export function updateAccounting(fn: (s: AccountingState) => Partial<AccountingState>) {
  state = { ...state, ...fn(state) };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAccounting(): AccountingState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/* ── the ledger ────────────────────────────────────────────────────────────── */

export interface Posting {
  account: string;
  debit: number;
  credit: number;
  date: string;     // dd/MM/yyyy
  type: string;     // Books' transaction type label
  number: string;
  party: string;
  txnId: string;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
/** dd/MM/yyyy → yyyymmdd, for sorting and month matching. */
export const stamp = (d: string) => d.split('/').reverse().join('');
const taxAccount = (label: string, side: 'Input' | 'Output') =>
  `${side} ${label.startsWith('CGST') ? 'CGST' : label.startsWith('SGST') ? 'SGST' : 'IGST'}`;
const rateOf = (tax: string) => Number((tax.match(/(\d+)$/) ?? [])[1] ?? 0);
const customerOf = (id: string) => CUSTOMERS.find((c) => c.id === id);

export function postings(sales: SalesState, payables: PayablesState, journals: Journal[]): Posting[] {
  const out: Posting[] = [];
  const post = (p: Omit<Posting, 'debit' | 'credit'>, amount: number, side: 'dr' | 'cr') => {
    const a = round2(amount);
    if (!a) return;
    const flip = a < 0 ? (side === 'dr' ? 'cr' : 'dr') : side;
    out.push({ ...p, debit: flip === 'dr' ? Math.abs(a) : 0, credit: flip === 'cr' ? Math.abs(a) : 0 });
  };

  sales.invoices.filter((i) => i.state === 'sent').forEach((inv) => {
    const t = invoiceTotals(inv);
    const meta = { date: inv.date, type: 'Invoice', number: inv.number, party: customerOf(inv.customerId)?.displayName ?? '', txnId: inv.id };
    post({ ...meta, account: 'Accounts Receivable' }, t.total, 'dr');
    post({ ...meta, account: 'Sales' }, t.subTotal, 'cr');
    post({ ...meta, account: 'Discount' }, t.discount, 'dr');
    t.taxes.forEach((x) => post({ ...meta, account: taxAccount(x.label, 'Output') }, x.amount, 'cr'));
    post({ ...meta, account: 'Other Charges' }, t.adjustment, 'cr');
    if (t.withholding) {
      const w = t.withholding.amount;
      if (w < 0) post({ ...meta, account: 'TDS Receivable' }, -w, 'dr');
      else post({ ...meta, account: 'TCS Payable' }, w, 'cr');
    }
  });

  sales.payments.filter((p) => p.state === 'paid').forEach((p) => {
    const meta = { date: p.date, type: 'Customer Payment', number: p.number, party: customerOf(p.customerId)?.displayName ?? '', txnId: p.id };
    const tds = p.tds.deducted ? p.tds.amount : 0;
    post({ ...meta, account: p.depositTo }, p.amount - p.bankCharges, 'dr');
    post({ ...meta, account: 'Bank Fees and Charges' }, p.bankCharges, 'dr');
    post({ ...meta, account: 'TDS Receivable' }, tds, 'dr');
    post({ ...meta, account: 'Accounts Receivable' }, p.amount + tds, 'cr');
  });

  sales.creditNotes.filter((c) => c.state === 'open').forEach((cn) => {
    const t = invoiceTotals({ ...cn, withholding: { kind: 'TDS', tax: '' } });
    const meta = { date: cn.date, type: 'Credit Note', number: cn.number, party: customerOf(cn.customerId)?.displayName ?? '', txnId: cn.id };
    post({ ...meta, account: 'Sales' }, t.subTotal, 'dr');
    post({ ...meta, account: 'Discount' }, t.discount, 'cr');
    t.taxes.forEach((x) => post({ ...meta, account: taxAccount(x.label, 'Output') }, x.amount, 'dr'));
    post({ ...meta, account: 'Other Charges' }, t.adjustment, 'dr');
    post({ ...meta, account: 'Accounts Receivable' }, t.total, 'cr');
  });

  payables.bills.filter((b) => b.state === 'open').forEach((b) => {
    const t = billTotals(b);
    const meta = { date: b.date, type: 'Bill', number: b.number, party: vendorName(b.vendorId), txnId: b.id };
    const net = round2(t.subTotal - t.discount);
    const factor = t.subTotal ? net / t.subTotal : 1;
    const parts = b.lines.map((l) => ({ account: l.account || 'Cost of Goods Sold', amount: round2(lineTotal(l) * factor) }));
    const residue = round2(net - parts.reduce((s, x) => s + x.amount, 0));
    if (parts.length) parts[0].amount = round2(parts[0].amount + residue);
    parts.forEach((x) => post({ ...meta, account: x.account }, x.amount, 'dr'));
    t.taxes.forEach((x) => post({ ...meta, account: taxAccount(x.label, 'Input') }, x.amount, 'dr'));
    post({ ...meta, account: 'Other Expenses' }, t.adjustment, 'dr');
    if (t.withholding) {
      const w = t.withholding.amount;
      if (w < 0) post({ ...meta, account: 'TDS Payable' }, -w, 'cr');
      else post({ ...meta, account: 'TCS Receivable' }, w, 'dr');
    }
    post({ ...meta, account: 'Accounts Payable' }, t.total, 'cr');
  });

  payables.payments.filter((p) => p.state === 'paid').forEach((p) => {
    const meta = { date: p.date, type: 'Bill Payment', number: p.number, party: vendorName(p.vendorId), txnId: p.id };
    post({ ...meta, account: 'Accounts Payable' }, p.amount, 'dr');
    post({ ...meta, account: 'Bank Fees and Charges' }, p.bankCharges, 'dr');
    post({ ...meta, account: p.paidThrough }, p.amount + p.bankCharges, 'cr');
  });

  EXPENSES.forEach((e) => {
    const amt = Number(e.amount) || 0;
    const r = rateOf(e.tax);
    const tax = r ? round2(e.amountIs === 'inclusive' ? amt - amt / (1 + r / 100) : (amt * r) / 100) : 0;
    const total = round2(amt + (e.amountIs === 'exclusive' ? tax : 0));
    const meta = { date: e.date, type: 'Expense', number: e.reference, party: e.vendorId ? vendorName(e.vendorId) : '', txnId: e.id };
    post({ ...meta, account: e.account }, total - tax, 'dr');
    if (tax) {
      if (e.sourceOfSupply === ORG_STATE) {
        post({ ...meta, account: 'Input CGST' }, tax / 2, 'dr');
        post({ ...meta, account: 'Input SGST' }, tax - round2(tax / 2), 'dr');
      } else post({ ...meta, account: 'Input IGST' }, tax, 'dr');
    }
    post({ ...meta, account: e.paidThrough }, total, 'cr');
  });

  journals.filter((j) => j.status === 'published').forEach((j) => {
    const meta = { date: j.date, type: 'Journal', number: j.number, party: '', txnId: j.id };
    j.lines.forEach((l) => {
      post({ ...meta, account: l.account }, Number(l.debit) || 0, 'dr');
      post({ ...meta, account: l.account }, Number(l.credit) || 0, 'cr');
    });
  });

  return out;
}

/** The posted ledger, live. */
export function useLedger(): Posting[] {
  const sales = useSales();
  const payables = usePayables();
  const { journals } = useAccounting();
  return useMemo(() => postings(sales, payables, journals), [sales, payables, journals]);
}

/** Dr − Cr per account. */
export function balances(ledger: Posting[]): Map<string, number> {
  const m = new Map<string, number>();
  ledger.forEach((p) => m.set(p.account, round2((m.get(p.account) ?? 0) + p.debit - p.credit)));
  return m;
}

/** One row per transaction that touched the account, newest first. */
export function accountTransactions(ledger: Posting[], account: string) {
  const rows = new Map<string, Posting>();
  ledger.filter((p) => p.account === account).forEach((p) => {
    const k = `${p.txnId}`;
    const cur = rows.get(k);
    rows.set(k, cur ? { ...cur, debit: round2(cur.debit + p.debit), credit: round2(cur.credit + p.credit) } : { ...p });
  });
  return [...rows.values()].sort((a, b) => stamp(b.date).localeCompare(stamp(a.date)));
}

/* ── GST ───────────────────────────────────────────────────────────────────── */

export interface GstDoc {
  id: string;
  number: string;
  date: string;
  party: string;
  gstin: string;
  placeOfSupply: string;
  taxable: number;
  igst: number;
  cgst: number;
  sgst: number;
}

const taxSplit = (taxes: { label: string; amount: number }[]) => ({
  igst: round2(taxes.filter((x) => x.label.startsWith('IGST')).reduce((s, x) => s + x.amount, 0)),
  cgst: round2(taxes.filter((x) => x.label.startsWith('CGST')).reduce((s, x) => s + x.amount, 0)),
  sgst: round2(taxes.filter((x) => x.label.startsWith('SGST')).reduce((s, x) => s + x.amount, 0)),
});
/** yyyy-MM of a dd/MM/yyyy date. */
const monthOf = (d: string) => { const [, mm, yy] = d.split('/'); return `${yy}-${mm}`; };

/** The figures a return period's GSTR-1 and GSTR-3B are built from. */
export function gstFigures(sales: SalesState, payables: PayablesState, ym: string) {
  const outward: (GstDoc & { section: 'b2b' | 'b2cl' | 'b2cs' })[] = [];
  sales.invoices.filter((i) => i.state === 'sent' && monthOf(i.date) === ym).forEach((inv) => {
    const t = invoiceTotals(inv);
    const c = customerOf(inv.customerId);
    const split = taxSplit(t.taxes);
    const taxable = round2(t.subTotal - t.discount);
    const inter = inv.placeOfSupply !== ORG_STATE;
    const section = c?.gstin ? 'b2b' : inter && t.total > 250000 ? 'b2cl' : 'b2cs';
    outward.push({ id: inv.id, number: inv.number, date: inv.date, party: c?.displayName ?? '', gstin: c?.gstin ?? '', placeOfSupply: inv.placeOfSupply, taxable, ...split, section });
  });
  const notes: (GstDoc & { section: 'cdnr' | 'cdnur' })[] = [];
  sales.creditNotes.filter((cn) => cn.state === 'open' && monthOf(cn.date) === ym).forEach((cn) => {
    const t = invoiceTotals({ ...cn, withholding: { kind: 'TDS', tax: '' } });
    const c = customerOf(cn.customerId);
    notes.push({ id: cn.id, number: cn.number, date: cn.date, party: c?.displayName ?? '', gstin: c?.gstin ?? '', placeOfSupply: c?.placeOfSupply ?? '',
      taxable: round2(t.subTotal - t.discount), ...taxSplit(t.taxes), section: c?.gstin ? 'cdnr' : 'cdnur' });
  });
  const inward: GstDoc[] = [];
  payables.bills.filter((b) => b.state === 'open' && monthOf(b.date) === ym).forEach((b) => {
    const t = billTotals(b);
    inward.push({ id: b.id, number: b.number, date: b.date, party: vendorName(b.vendorId), gstin: '', placeOfSupply: b.sourceOfSupply,
      taxable: round2(t.subTotal - t.discount), ...taxSplit(t.taxes) });
  });
  EXPENSES.filter((e) => monthOf(e.date) === ym && rateOf(e.tax)).forEach((e) => {
    const amt = Number(e.amount) || 0;
    const r = rateOf(e.tax);
    const tax = round2(e.amountIs === 'inclusive' ? amt - amt / (1 + r / 100) : (amt * r) / 100);
    const intra = e.sourceOfSupply === ORG_STATE;
    inward.push({ id: e.id, number: e.reference, date: e.date, party: e.vendorId ? vendorName(e.vendorId) : '', gstin: '', placeOfSupply: e.sourceOfSupply,
      taxable: round2((e.amountIs === 'inclusive' ? amt - tax : amt)), igst: intra ? 0 : tax, cgst: intra ? round2(tax / 2) : 0, sgst: intra ? round2(tax - round2(tax / 2)) : 0 });
  });
  return { outward, notes, inward };
}

export function useGstFigures(ym: string) {
  const sales = useSales();
  const payables = usePayables();
  return useMemo(() => gstFigures(sales, payables, ym), [sales, payables, ym]);
}

export const sumDocs = (docs: GstDoc[]) => docs.reduce((s, d) => ({
  taxable: round2(s.taxable + d.taxable), igst: round2(s.igst + d.igst), cgst: round2(s.cgst + d.cgst), sgst: round2(s.sgst + d.sgst),
}), { taxable: 0, igst: 0, cgst: 0, sgst: 0 });
