/**
 * Books' Purchases → Payments Made — this org's vendor payments and Books'
 * strings.
 *
 * Two payments, one per bill (data/bills.ts), each for the bill's full total,
 * paid in cash from Petty Cash in June 2026 — ₹19,000.95 to Kavery Packaging
 * on 19/06/2026 and ₹1,797.60 to Sundar Metalworks on 26/06/2026, together the
 * ₹20,798.55 June outgoing on Home's Cash Flow. Nothing is left unused, so the
 * vendors' payables and unused credits stay 0 (data/vendors.ts).
 *
 * Strings are Books' own (app/i18n/en): the view and columns
 * (mirage/fixtures/entity-views.js `vendor_payment`), the intro
 * (zb.bills.paymentmade.introheader / intronotes, zb.bills.pay.gotounpaidbill,
 * zb.vendorpayments.workflow1–2), the form (templates/bills/vendorpayment.hbs:
 * zb.vendor.name, zb.payment.paymentno, zb.bills.paymentmade,
 * zb.payment.bankCharges, zb.common.paid.through, zb.bills.payment,
 * zb.banking.vendoradvance, zb.bills.paymentmade.on, zb.payment.amountused,
 * zb.payment.excesspayment.label, zb.vendorpayment.savepaid) and the toast
 * (zb.bills.payment.AddedSuccessfully).
 */

export interface VendorPayment {
  id: string;
  number: string;
  vendorId: string;
  date: string;
  mode: string;
  paidThrough: string;
  reference: string;
  amount: number;
  bankCharges: number;
  /** Bills this payment settles, and how much of it each takes. */
  applied: { billId: string; amount: number }[];
  notes: string;
  state: 'draft' | 'paid';
}

export const VENDOR_PAYMENTS: VendorPayment[] = [
  {
    id: 'vp-2', number: '2', vendorId: 'ven-sundar', date: '26/06/2026', mode: 'Cash', paidThrough: 'Petty Cash',
    reference: '', amount: 1797.6, bankCharges: 0, applied: [{ billId: 'bill-2', amount: 1797.6 }], notes: '', state: 'paid',
  },
  {
    id: 'vp-1', number: '1', vendorId: 'ven-kavery', date: '19/06/2026', mode: 'Cash', paidThrough: 'Petty Cash',
    reference: '', amount: 19000.95, bankCharges: 0, applied: [{ billId: 'bill-1', amount: 19000.95 }], notes: '', state: 'paid',
  },
];

/** Books' Paid Through picker for an org with no bank account yet. */
export const PAID_THROUGH = [
  { value: 'Petty Cash', label: 'Petty Cash', group: 'Cash' },
  { value: 'Undeposited Funds', label: 'Undeposited Funds', group: 'Cash' },
];

export const VP_VIEWS = [{ id: 'all', label: 'All Payments' }];

export const VP_COPY = {
  title: 'Payments Made',
  newTooltip: 'Record Payment',
  import: 'Import Payments',
  export: 'Export Payments',
  refresh: 'Refresh List',
  noData: 'There are no payments made.',
  emptyTitle: 'You haven’t made any payments yet.',
  emptyMessage: 'Receipts of your bill payments will show up here.',
  goToUnpaid: 'Go to Unpaid Bills',
  lifecycle: 'Life cycle of a Vendor Payment',
  workflowHead: 'In the Payments Made module, you can:',
  workflow: ['Record payments made to vendors', 'View receipts of paid bills'],
  // details
  edit: 'Edit',
  sendEmail: 'Send Email',
  pdfPrint: 'PDF/Print',
  delete: 'Delete',
  receiptTitle: 'PAYMENTS MADE',
  paymentDate: 'Payment Date',
  referenceNumber: 'Reference Number',
  paidTo: 'Paid To',
  paymentMode: 'Payment Mode',
  paidThrough: 'Paid Through',
  amountInWords: 'Amount Paid In Words',
  amountPaid: 'Amount Paid',
  paymentFor: 'Payment for',
  colBill: 'Bill Number',
  colBillDate: 'Bill Date',
  colBillAmount: 'Bill Amount',
  colPaymentAmount: 'Payment Amount',
  overPayment: 'Over payment',
  // the form
  newTitle: 'Record Payment',
  editTitle: 'Edit Payment',
  recordFor: (bill: string) => `Payment for ${bill}`,
  billPayment: 'Bill Payment',
  vendorAdvance: 'Vendor Advance',
  vendorName: 'Vendor Name',
  selectVendor: 'Select Vendor',
  paymentNo: 'Payment #',
  paymentMade: 'Payment Made',
  bankCharges: 'Bank Charges (if any)',
  reference: 'Reference#',
  unpaid: 'Bills',
  clearApplied: 'Clear Applied Amount',
  colDate: 'Date',
  colBillNo: 'Bill#',
  colPo: 'PO#',
  colDue: 'Amount Due',
  colMadeOn: 'Payment Made on',
  colPayment: 'Payment',
  payInFull: 'Pay in Full',
  noUnpaid: 'There are no unpaid bills for this vendor.',
  amountPaidRow: 'Amount Paid:',
  amountUsed: 'Amount used for Payments:',
  amountRefunded: 'Amount Refunded:',
  amountExcess: 'Amount in Excess:',
  notes: 'Notes (Internal use. Not visible to vendor)',
  saveDraft: 'Save as Draft',
  savePaid: 'Save as Paid',
  cancel: 'Cancel',
  deleteConfirm: 'You cannot undo this action. Are you sure you want to delete this transaction?',
  bulkDeleteConfirm: 'Are you sure you want to delete the selected payments?',
};

export const VP_ERRORS = {
  vendor: 'Please select a vendor',
  amount: 'Please enter a valid amount.',
  date: 'Enter a valid Payment Date.',
  number: 'Enter the Payment #.',
  paidThrough: 'Please select a Paid Through account.',
  overDue: 'The amount entered exceeds the actual bill amount. Please check again.',
  over: 'The amount applied to bills cannot be more than the amount paid.',
};

export const VP_TOASTS = {
  created: 'Payment Successful',
  updated: 'The payment has been updated.',
  deleted: 'The payment has been deleted.',
  bulkDeleted: 'The selected payments have been deleted.',
  emailed: 'Your payment receipt has been sent.',
};

export const nextVendorPaymentNumber = (all: VendorPayment[]) =>
  String(all.reduce((m, p) => Math.max(m, Number(p.number) || 0), 0) + 1);
