import { useSyncExternalStore } from 'react';
import { CUSTOMERS } from '../data/customers';
import { INVOICES, TCS_OPTIONS, TDS_OPTIONS, TODAY } from '../data/invoices';
import type { Invoice, InvoiceStatus } from '../data/invoices';
import { PAYMENTS } from '../data/payments';
import type { Payment } from '../data/payments';
import { CREDIT_NOTES } from '../data/creditnotes';
import type { CnStatus, CreditNote } from '../data/creditnotes';
import { computeTotals } from '../data/sales-txn';

/**
 * The receivables ledger Invoices, Payments Received and Credit Notes share, as
 * Books keeps it on the server: a payment applied to an invoice lowers its
 * balance (Partially Paid → Paid), a credit note applied to one does the same,
 * and deleting either gives the balance back. A module store, so recording a
 * payment from an invoice shows up in Payments Received and the other way round.
 * In memory for the session; the sample data is the org's real books (one
 * invoice, INV-000001, ₹11,122.00 — data/invoices.ts).
 *
 * `intent` carries a hop between the three modules — "Go to Unpaid Invoices",
 * an invoice number clicked on a receipt — for the screen that opens next.
 */

export interface SalesState {
  invoices: Invoice[];
  payments: Payment[];
  creditNotes: CreditNote[];
  intent: SalesIntent | null;
}

export type SalesIntent =
  | { kind: 'invoice-view'; view: string }
  | { kind: 'open-invoice'; id: string }
  | { kind: 'open-payment'; id: string }
  | { kind: 'open-credit-note'; id: string }
  | { kind: 'record-payment'; invoiceId: string }
  | { kind: 'new-credit-note'; invoiceId: string };

let state: SalesState = { invoices: INVOICES, payments: PAYMENTS, creditNotes: CREDIT_NOTES, intent: null };
const listeners = new Set<() => void>();

export function updateSales(fn: (s: SalesState) => Partial<SalesState>) {
  state = { ...state, ...fn(state) };
  listeners.forEach((l) => l());
}

/** The pending hop, left in place (read it in a state initializer, then `takeIntent` in an effect). */
export const peekIntent = (): SalesIntent | null => state.intent;

/** Read and clear a pending hop. */
export function takeIntent(): SalesIntent | null {
  const i = state.intent;
  if (i) state = { ...state, intent: null };
  return i;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSales(): SalesState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/* ── derived figures ───────────────────────────────────────────────────────── */

export const customerOf = (id: string) => CUSTOMERS.find((c) => c.id === id);
export const customerName = (id: string) => customerOf(id)?.displayName ?? '';
export const CUSTOMER_OPTIONS = CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.id, label: c.displayName }));

const round = (n: number) => Math.round(n * 100) / 100;

/** Sub total, discount, taxes (or the recorded tax), TDS / TCS, adjustment, total. */
export function invoiceTotals(inv: Pick<Invoice, 'lines' | 'discount' | 'adjustment' | 'taxOverride' | 'withholding'>) {
  const t = computeTotals(inv.lines, inv.discount, inv.adjustment);
  const taxes = inv.taxOverride ?? t.taxes;
  const taxSum = taxes.reduce((s, x) => s + x.amount, 0);
  const base = t.subTotal - t.discount;
  const opt = (inv.withholding.kind === 'TDS' ? TDS_OPTIONS : TCS_OPTIONS).find((o) => o.value === inv.withholding.tax);
  //  TDS is withheld from the sub total (after discount); TCS is collected on
  //  the taxed total — Books' India totals.
  const withheld = opt ? round(((inv.withholding.kind === 'TDS' ? base : base + taxSum) * opt.rate) / 100) : 0;
  const signed = inv.withholding.kind === 'TDS' ? -withheld : withheld;
  return {
    subTotal: t.subTotal, discount: t.discount, taxes, adjustment: t.adjustment,
    withholding: opt ? { label: opt.label, amount: signed } : null,
    total: round(base + taxSum + signed + t.adjustment),
  };
}

export const paidOn = (s: SalesState, invoiceId: string) => s.payments
  .filter((p) => p.state === 'paid')
  .reduce((sum, p) => sum + p.applied.filter((a) => a.invoiceId === invoiceId).reduce((x, a) => x + a.amount, 0), 0);

export const creditedOn = (s: SalesState, invoiceId: string) => s.creditNotes
  .filter((c) => c.state === 'open')
  .reduce((sum, c) => sum + c.applied.filter((a) => a.invoiceId === invoiceId).reduce((x, a) => x + a.amount, 0), 0);

export const invoiceBalance = (s: SalesState, inv: Invoice) =>
  (inv.state === 'void' ? 0 : round(invoiceTotals(inv).total - paidOn(s, inv.id) - creditedOn(s, inv.id)));

const toDate = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy, mm - 1, dd).getTime(); };

export function invoiceStatus(s: SalesState, inv: Invoice): InvoiceStatus {
  if (inv.state === 'void') return 'void';
  if (inv.state === 'draft') return 'draft';
  const total = invoiceTotals(inv).total;
  const balance = invoiceBalance(s, inv);
  if (balance <= 0) return 'paid';
  if (balance < total) return 'partially_paid';
  return toDate(inv.dueDate) < toDate(TODAY) ? 'overdue' : 'sent';
}

export const cnTotal = (cn: CreditNote) => invoiceTotals({ ...cn, withholding: { kind: 'TDS', tax: '' } }).total;
export const cnBalance = (cn: CreditNote) => (cn.state === 'void' ? 0 : round(cnTotal(cn)
  - cn.applied.reduce((x, a) => x + a.amount, 0) - cn.refunds.reduce((x, r) => x + r.amount, 0)));
export function cnStatus(cn: CreditNote): CnStatus {
  if (cn.state !== 'open') return cn.state;
  return cnBalance(cn) <= 0 ? 'closed' : 'open';
}

export const paymentUsed = (p: Payment) => round(p.applied.reduce((x, a) => x + a.amount, 0));
/** What is left of a payment (plus any TDS the customer withheld) after invoices and refunds. */
export const paymentUnused = (p: Payment) => round(p.amount + (p.tds.deducted ? p.tds.amount : 0) - paymentUsed(p) - p.refunded);

/** Open credit notes a customer can apply ("Credits Available"). */
export const customerCredits = (s: SalesState, customerId: string) => round(s.creditNotes
  .filter((c) => c.customerId === customerId && cnStatus(c) === 'open')
  .reduce((x, c) => x + cnBalance(c), 0));

/** A customer's invoices that can take a payment or a credit, oldest first. */
export const unpaidInvoices = (s: SalesState, customerId: string) => s.invoices
  .filter((i) => i.customerId === customerId && i.state === 'sent' && invoiceBalance(s, i) > 0)
  .sort((a, b) => toDate(a.date) - toDate(b.date));
