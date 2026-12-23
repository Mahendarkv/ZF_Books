/**
 * Books' Sales → Credit Notes — this org's credit notes and Books' strings.
 *
 * None has been issued: INV-000001 (₹11,122.00, Kaveri Logistics) is the org's
 * only sale and carries no credit (data/home.ts, data/reports.ts), so the module
 * opens on Books' intro page.
 *
 * Strings are Books' own (app/i18n/en): the intro (zb.creditnotes.intro,
 * zb.creditnotes.intronotes, zb.cn.create.creditnote, zb.cn.import.creditnote,
 * zb.cn.workflow1–2, zb.common.lifecycle.aheader); views and columns
 * (mirage/fixtures/entity-views.js `creditnote`, approval views dropped); the
 * form (zb.cn.customernotes.help, zb.com.reason, zb.invoice.terms); What's Next
 * (zb.entity.open.desc, zb.entity.send, zb.inv.convert.open); Apply to
 * Invoices (zb.cn.applytoinv, zb.cn.amttocredit, zb.cn.creditsremaining,
 * zb.cn.error.credit, zb.payment.applied.clear); Refund (zb.refund,
 * zb.refund.date, zb.common.paid.through, zb.common.payMode,
 * zb.common.referenceno).
 */
import type { TxnLine } from './sales-txn';
import type { HistoryEntry } from './invoices';

export interface CreditApplication {
  invoiceId: string;
  amount: number;
  date: string;
}

export interface CreditRefund {
  key: string;
  date: string;
  amount: number;
  mode: string;
  from: string;
  reference: string;
}

export interface CreditNote {
  id: string;
  number: string;
  customerId: string;
  placeOfSupply: string;
  /** The invoice the credit note was raised against, if any. */
  invoiceId: string;
  date: string;
  reference: string;
  reason: string;
  salesperson: string;
  subject: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  notes: string;
  terms: string;
  state: 'draft' | 'open' | 'void';
  applied: CreditApplication[];
  refunds: CreditRefund[];
  history: HistoryEntry[];
}

export const CREDIT_NOTES: CreditNote[] = [];

/** Books India's credit note reasons (GST: zb.cn.reason.*). */
export const CN_REASONS = [
  'Sales Return', 'Post Sale Discount', 'Deficiency in services', 'Correction in Invoice', 'Change in POS',
  'Finalization of Provisional assessment', 'Others',
].map((r) => ({ value: r, label: r }));

export const CN_VIEWS = [
  { id: 'all', label: 'All Credit Notes' },
  { id: 'draft', label: 'Draft' },
  { id: 'open', label: 'Open' },
  { id: 'closed', label: 'Closed' },
  { id: 'void', label: 'Void' },
];

export type CnStatus = 'draft' | 'open' | 'closed' | 'void';
export const CN_STATUS: Record<CnStatus, string> = { draft: 'Draft', open: 'Open', closed: 'Closed', void: 'Void' };

export const CN_COPY = {
  title: 'Credit Notes',
  newTooltip: 'Create Credit Note',
  import: 'Import Credit Notes',
  export: 'Export Credit Notes',
  refresh: 'Refresh List',
  resetColumns: 'Reset Column Width',
  noData: 'No data to display',
  emptyTitle: 'Handle Returns and Adjustments With Credit Notes',
  emptyMessage: 'Create credit notes for returns, refunds, or invoice corrections without modifying the original invoice.',
  create: 'Create Credit Note',
  lifecycle: 'Life cycle of a Credit Note',
  workflowHead: 'In the Credit Notes module, you can:',
  workflow: [
    'Issue refunds and credits to your customers and apply them  to invoices',
    'Record and manage excess payments as credits.',
  ],
  // the form
  newTitle: 'New Credit Note',
  editTitle: 'Edit Credit Note',
  customerName: 'Customer Name',
  selectCustomer: 'Select or add a customer',
  number: 'Credit Note#',
  reference: 'Reference#',
  date: 'Credit Note Date',
  reason: 'Reason',
  selectReason: 'Select a reason',
  salesperson: 'Salesperson',
  selectSalesperson: 'Select or Add Salesperson',
  subject: 'Subject',
  subjectPlaceholder: 'Let your customer know what this Credit Note is for',
  invoiceNo: 'Invoice#',
  customerNotes: 'Customer Notes',
  notesHelp: 'Will be displayed on the credit note',
  termsConditions: 'Terms & Conditions',
  termsPlaceholder: 'Enter the terms and conditions of your business to be displayed in your transaction',
  saveDraft: 'Save as Draft',
  saveOpen: 'Save as Open',
  cancel: 'Cancel',
  // details
  edit: 'Edit',
  sendEmail: 'Send Email',
  pdfPrint: 'PDF/Print',
  applyToInvoices: 'Apply to Invoices',
  refund: 'Refund',
  convertOpen: 'Convert to Open',
  void: 'Void',
  clone: 'Clone',
  delete: 'Delete',
  viewJournal: 'View Journal',
  docTitle: 'CREDIT NOTE',
  creditsRemaining: 'Credits Remaining',
  invoicesCredited: 'Invoices Credited',
  refunds: 'Refunds',
  whatsNextDraft: 'Go ahead and email this credit note to your customer or simply convert it to open.',
  sendCreditNote: 'Send Credit Note',
  // Apply to Invoices
  applyTitle: (n: string) => `Apply credits from ${n}`,
  colDate: 'Date',
  colInvoice: 'Invoice#',
  colInvoiceAmount: 'Invoice Amount',
  colBalance: 'Invoice Balance',
  colCredit: 'Amount to Credit',
  clearApplied: 'Clear Applied Amount',
  amountToCredit: 'Amount to Credit:',
  remaining: 'Remaining credits:',
  noInvoices: 'There are no unpaid invoices associated with this customer.',
  save: 'Save',
  // Refund
  refundTitle: (n: string) => `Refund (${n})`,
  refundDate: 'Refund Date',
  amount: 'Amount',
  paidThrough: 'Paid Through',
  paymentMode: 'Payment Mode',
  description: 'Description',
  deleteConfirm: 'Are you sure about deleting this credit note?',
  bulkDeleteConfirm: 'Are you sure about deleting the selected credit notes?',
  voidConfirm: 'Are you sure you want to void this credit note?',
};

export const CN_ERRORS = {
  customer: 'Select a customer.',
  number: 'Enter the Credit Note#.',
  date: 'Enter a valid Credit Note Date.',
  items: 'Please select an item',
  credit: 'Please enter the credits to be applied to invoice(s).',
  overCredit: 'The amount to credit cannot exceed the credits remaining.',
  overBalance: 'The amount to credit cannot exceed the invoice balance.',
  refund: 'Please enter a valid amount.',
  overRefund: 'The refund amount cannot exceed the credits remaining.',
};

export const CN_TOASTS = {
  created: 'The credit note has been created.',
  updated: 'Credit note information has been updated.',
  deleted: 'The credit note has been deleted.',
  bulkDeleted: 'The selected credit notes have been deleted.',
  applied: 'Credits have been applied to the invoice(s).',
  refunded: 'The refund information for this credit note has been saved.',
  open: 'Credit note status has been changed to Open.',
  voided: 'Credit note status has been changed to Void.',
  emailed: 'Your credit note has been sent.',
};

export const nextCnNumber = (all: CreditNote[]) => {
  const max = all.reduce((m, c) => Math.max(m, Number(c.number.replace(/\D/g, '')) || 0), 0);
  return `CN-${String(max + 1).padStart(5, '0')}`;
};
