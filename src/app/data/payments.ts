/**
 * Books' Sales → Payments Received — this org's customer payments and Books'
 * strings.
 *
 * Nothing has been received yet: INV-000001 (₹11,122.00, Kaveri Logistics) is
 * unpaid and wholly overdue (data/home.ts RECEIVABLES), so the module opens on
 * Books' intro page until a payment is recorded here or from the invoice.
 *
 * Strings are Books' own (app/i18n/en): the intro (zb.pay.firstpayment,
 * zb.pay.intromsg, zb.pay.gotounpaidinv, zb.inv.import.payments,
 * zb.customerpayments.workflow1–4, zb.common.lifecycle.aheader +
 * zb.rep.custpayments); views and columns (mirage/fixtures/entity-views.js
 * `customer_payment`); the form (zb.payment.amountReceived,
 * zb.payment.bankCharges, zb.payment.paymentDate, zb.payment.paymentno,
 * zb.common.payMode, zb.com.depositto, zb.common.referenceno, zb.inv.unpaid,
 * zb.payment.invoiceamountdue.label, zb.payment.invoicepayment.date,
 * zb.payment.applied.clear, zb.payment.amountused, zb.refund.amtrefund,
 * zb.payment.excesspayment.label, zb.payment.noinvoices.message,
 * zb.payment.thankyou.note, zb.vendorpayment.savepaid, zb.pmt.amtpayable.error);
 * the receipt (zb.rep.paymentreceipt, zb.common.receivedfrom, zb.rep.paymentfor,
 * zb.inv.pmtamount).
 */

export interface PaymentApplication {
  invoiceId: string;
  amount: number;
}

export interface Payment {
  id: string;
  number: string;
  customerId: string;
  date: string;
  mode: string;
  depositTo: string;
  reference: string;
  amount: number;
  bankCharges: number;
  /** The customer withheld TDS (Books' "Tax deducted?" radio). */
  tds: { deducted: boolean; account: string; amount: number };
  applied: PaymentApplication[];
  /** Part of the excess refunded to the customer. */
  refunded: number;
  notes: string;
  state: 'draft' | 'paid';
  thankYou: boolean;
}

export const PAYMENTS: Payment[] = [];

export const PAYMENT_MODES = ['Cash', 'Bank Remittance', 'Bank Transfer', 'Cheque', 'Credit Card', 'UPI']
  .map((m) => ({ value: m, label: m }));
export const DEPOSIT_ACCOUNTS = [
  { value: 'Petty Cash', label: 'Petty Cash', group: 'Cash' },
  { value: 'Undeposited Funds', label: 'Undeposited Funds', group: 'Cash' },
];
export const TDS_ACCOUNTS = [
  { value: 'Advance Tax', label: 'Advance Tax', group: 'Other Current Asset' },
  { value: 'TDS Receivable', label: 'TDS Receivable', group: 'Other Current Asset' },
];

export const PAYMENT_VIEWS = [
  { id: 'all', label: 'All Received Payments' },
  { id: 'retainer', label: 'Retainer Payments' },
  { id: 'advance', label: 'Customer Advance' },
  { id: 'invoice', label: 'Invoice Payments' },
];

export const PAYMENT_COPY = {
  title: 'Payments Received',
  recordTooltip: 'Record Payment',
  import: 'Import Payments',
  export: 'Export Payments',
  refresh: 'Refresh List',
  resetColumns: 'Reset Column Width',
  noData: 'No data to display',
  emptyTitle: 'No payments received, yet',
  emptyMessage: 'Payments will be added once your customers pay for their invoices.',
  goToUnpaid: 'Go to Unpaid Invoices',
  lifecycle: 'Life cycle of a Customer Payment',
  workflowHead: 'In the Payments Received module, you can:',
  workflow: [
    "Automatically charge your customer's card for recurring invoices",
    'Configure payment gateways to receive online payments',
    'Record payments manually',
    'Send payment receipts to your customers',
  ],
  // the form
  newTitle: 'Record Payment',
  editTitle: 'Edit Payment',
  recordFor: (n: string) => `Payment for ${n}`,
  customerName: 'Customer Name',
  selectCustomer: 'Select Customer',
  amountReceived: 'Amount Received',
  bankCharges: 'Bank Charges (if any)',
  paymentDate: 'Payment Date',
  paymentNo: 'Payment #',
  paymentMode: 'Payment Mode',
  depositTo: 'Deposit To',
  reference: 'Reference#',
  taxDeducted: 'Tax deducted?',
  noTds: 'No Tax deducted',
  yesTds: 'Yes, TDS (Income Tax)',
  tdsAccount: 'TDS Tax Account',
  tdsAmount: 'Amount Withheld',
  unpaid: 'Unpaid Invoices',
  clearApplied: 'Clear Applied Amount',
  colDate: 'Date',
  colInvoice: 'Invoice Number',
  colInvoiceAmount: 'Invoice Amount',
  colDue: 'Amount Due',
  colReceivedOn: 'Payment Received On',
  colPayment: 'Payment',
  noUnpaid: 'There are no unpaid invoices associated with this customer.',
  total: 'Total',
  amountReceivedRow: 'Amount Received :',
  amountUsed: 'Amount used for Payments :',
  amountRefunded: 'Amount Refunded :',
  amountExcess: 'Amount in Excess:',
  notes: 'Notes (Internal use. Not visible to customer)',
  attach: 'Attachments',
  attachHelp: 'You can upload a maximum of 5 files, 10MB each',
  thankYou: 'Send a "Thank you" note for this payment',
  saveDraft: 'Save as Draft',
  savePaid: 'Save as Paid',
  cancel: 'Cancel',
  // details
  edit: 'Edit',
  sendEmail: 'Send Email',
  pdfPrint: 'PDF/Print',
  refund: 'Refund',
  delete: 'Delete',
  viewJournal: 'View Journal',
  receiptTitle: 'PAYMENT RECEIPT',
  receivedFrom: 'Received From',
  paymentFor: 'Payment for',
  colInvoiceDate: 'Invoice Date',
  colPaymentAmount: 'Payment Amount',
  amountInWords: 'Amount Received In Words',
  overPayment: 'Over Payment',
  deleteConfirm: 'Are you sure about deleting this payment?',
  bulkDeleteConfirm: 'Are you sure about deleting the selected payments?',
};

export const PAYMENT_ERRORS = {
  customer: 'Select a customer.',
  amount: 'Please enter a valid amount.',
  date: 'Enter a valid Payment Date.',
  number: 'Enter the Payment #.',
  deposit: 'Select an account to deposit the payment.',
  over: 'The amount applied to invoices exceeds the amount received.',
  overDue: 'The amount entered is more than the balance due for the invoice.',
};

export const PAYMENT_TOASTS = {
  created: 'The payment has been recorded.',
  updated: 'Payment details have been updated.',
  deleted: 'The payment has been deleted.',
  bulkDeleted: 'The selected payments have been deleted.',
  refunded: 'The refund has been recorded.',
  emailed: 'Your payment receipt has been sent.',
};

export const nextPaymentNumber = (all: Payment[]) =>
  String(all.reduce((m, p) => Math.max(m, Number(p.number) || 0), 0) + 1);

/** Books' "Indian Rupee …" amount in words, for the receipt. */
export function rupeesInWords(n: number) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
    'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (x: number) => (x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ''}`);
  const three = (x: number) => [Math.floor(x / 100) ? `${ones[Math.floor(x / 100)]} Hundred` : '', x % 100 ? two(x % 100) : '']
    .filter(Boolean).join(' ');
  const words = (x: number): string => {
    if (!x) return 'Zero';
    const parts: string[] = [];
    const crore = Math.floor(x / 10000000); x %= 10000000;
    const lakh = Math.floor(x / 100000); x %= 100000;
    const thousand = Math.floor(x / 1000); x %= 1000;
    if (crore) parts.push(`${words(crore)} Crore`);
    if (lakh) parts.push(`${two(lakh)} Lakh`);
    if (thousand) parts.push(`${two(thousand)} Thousand`);
    if (x) parts.push(three(x));
    return parts.join(' ');
  };
  const rupees = Math.floor(n);
  const paise = Math.round((n - rupees) * 100);
  return `Indian Rupee ${words(rupees)}${paise ? ` and ${two(paise)} Paise` : ''} Only`;
}
