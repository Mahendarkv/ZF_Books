import { useSyncExternalStore } from 'react';
import { vendorOf } from '../data/vendors';
import type { Vendor } from '../data/vendors';
import { TODAY } from '../data/invoices';
import { BILLS } from '../data/bills';
import type { Bill, BillStatus } from '../data/bills';
import { VENDOR_PAYMENTS } from '../data/paymentsmade';
import type { VendorPayment } from '../data/paymentsmade';
import { PURCHASE_CONTRACTS } from '../data/purchaseagreements';
import type { PurchaseContract } from '../data/purchaseagreements';
import { invoiceTotals } from './useSales';

/**
 * The payables ledger Bills, Payments Made and Purchase Contracts share, as
 * Books keeps it on the server — the twin of useSales: a vendor payment applied
 * to a bill lowers its balance (Partially Paid → Paid), and deleting the payment
 * gives the balance back. A module store, so recording a payment from a bill
 * shows up in Payments Made and the other way round. In memory for the session;
 * the sample data is the org's real books — two bills, both paid in June
 * (data/bills.ts, data/paymentsmade.ts), so Total Payables stays ₹0.00.
 *
 * `intent` carries a hop between the modules — "Go to Unpaid Bills", a bill
 * number clicked on a payment — for the screen that opens next.
 */

export interface PayablesState {
  bills: Bill[];
  payments: VendorPayment[];
  contracts: PurchaseContract[];
  intent: PayablesIntent | null;
}

export type PayablesIntent =
  | { kind: 'bill-view'; view: string }
  | { kind: 'open-bill'; id: string }
  | { kind: 'open-payment'; id: string }
  | { kind: 'record-payment'; billId: string };

let state: PayablesState = { bills: BILLS, payments: VENDOR_PAYMENTS, contracts: PURCHASE_CONTRACTS, intent: null };
const listeners = new Set<() => void>();

export function updatePayables(fn: (s: PayablesState) => Partial<PayablesState>) {
  state = { ...state, ...fn(state) };
  listeners.forEach((l) => l());
}

/** The pending hop, left in place (read it in a state initializer, then `takePayablesIntent` in an effect). */
export const peekPayablesIntent = (): PayablesIntent | null => state.intent;

/** Read and clear a pending hop. */
export function takePayablesIntent(): PayablesIntent | null {
  const i = state.intent;
  if (i) state = { ...state, intent: null };
  return i;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function usePayables(): PayablesState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/* ── derived figures ───────────────────────────────────────────────────────── */

export { vendorOf, VENDOR_OPTIONS } from '../data/vendors';
export const vendorName = (id: string) => vendorOf(id)?.displayName ?? '';

/** A vendor's billing address as printed lines. */
export const vendorLines = (v?: Vendor) => {
  if (!v) return [];
  const a = v.billing;
  return [a.street1, a.street2, a.city, [a.state, a.pin].filter(Boolean).join(' '), 'India'].filter(Boolean);
};

const round = (n: number) => Math.round(n * 100) / 100;

/** Sub total, discount, taxes, TDS / TCS, adjustment, total — Books computes a bill as it does an invoice. */
export const billTotals = (b: Pick<Bill, 'lines' | 'discount' | 'adjustment' | 'taxOverride' | 'withholding'>) => invoiceTotals(b);

export const paidOnBill = (s: PayablesState, billId: string) => round(s.payments
  .filter((p) => p.state === 'paid')
  .reduce((sum, p) => sum + p.applied.filter((a) => a.billId === billId).reduce((x, a) => x + a.amount, 0), 0));

export const billBalance = (s: PayablesState, b: Bill) =>
  (b.state === 'void' ? 0 : round(billTotals(b).total - paidOnBill(s, b.id)));

const toDate = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy, mm - 1, dd).getTime(); };

export function billStatus(s: PayablesState, b: Bill): BillStatus {
  if (b.state === 'void') return 'void';
  if (b.state === 'draft') return 'draft';
  const total = billTotals(b).total;
  const balance = billBalance(s, b);
  if (balance <= 0) return 'paid';
  if (balance < total) return 'partially_paid';
  return toDate(b.dueDate) < toDate(TODAY) ? 'overdue' : 'open';
}

export const vpUsed = (p: VendorPayment) => round(p.applied.reduce((x, a) => x + a.amount, 0));
/** What is left of a payment after the bills it pays. */
export const vpUnused = (p: VendorPayment) => round(p.amount - vpUsed(p));

/** A vendor's bills that can take a payment, oldest first. */
export const unpaidBills = (s: PayablesState, vendorId: string) => s.bills
  .filter((b) => b.vendorId === vendorId && b.state === 'open' && billBalance(s, b) > 0)
  .sort((a, b) => toDate(a.date) - toDate(b.date));
