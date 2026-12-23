/**
 * Books' Sales → Invoices — this org's invoices and Books' strings.
 *
 * The org has made one sale: INV-000001 to Kaveri Logistics on 15/10/2026,
 * Consulting Services for ₹11,000.00 plus ₹122.00 IGST = ₹11,122.00, sent and
 * unpaid (data/reports.ts:289, data/home.ts RECEIVABLES — all ₹11,122.00 overdue,
 * "Above 45 days"). Kaveri's terms are Due on Receipt, so it fell due on
 * 15/10/2026 and is "Overdue by 53 days" on 07/12/2026. The ₹122.00 is the tax
 * the ledger holds; no GST rate yields it on ₹11,000.00, so the invoice keeps it
 * as a recorded tax line ("IGST") rather than a rate.
 *
 * Strings are Books' own (app/i18n/en, resolved for an India org): the views
 * (mirage/fixtures/entity-views.js `invoice`, approval views dropped as approval
 * is off), columns, intro (zb.invoice.firstinvoice / intronotes,
 * zb.common.lifecycle.anheader), the details actions
 * (controllers/invoices/list/details.js menuActionsList), What's Next
 * (zb.inv.send.desc, zb.inv.rec.payment.desc, zb.entity.send,
 * zb.quote.markAsSent), the form (zb.invoice.purchaseOrderNo,
 * zb.invoice.paymentTerms, zb.common.duedate, zb.quote.salesPerson,
 * zb.common.subject, zb.inv.customernotes.help, zb.inv.terms.sample,
 * zb.document.attachfiles.toentity, zb.inv.totalfiles.max,
 * zb.common.saveasdraft / saveandsend), validation (zb.cust.errmsg.name,
 * zb.inv.err.total) and Books' API messages for the toasts.
 */
import type { TxnLine } from './sales-txn';

export type InvoiceState = 'draft' | 'sent' | 'void';
/** What the list and the ribbon show — derived from the state, balance and due date. */
export type InvoiceStatus = 'draft' | 'sent' | 'overdue' | 'partially_paid' | 'paid' | 'void';

export interface HistoryEntry {
  date: string;
  time: string;
  text: string;
  by: string;
}

export interface Invoice {
  id: string;
  number: string;
  orderNumber: string;
  customerId: string;
  placeOfSupply: string;
  date: string;
  paymentTerms: string;
  dueDate: string;
  salesperson: string;
  subject: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  /** TDS (deducted by the customer) or TCS (collected), as Books' totals radio. */
  withholding: { kind: 'TDS' | 'TCS'; tax: string };
  /** A tax recorded as an amount rather than a rate (INV-000001's ₹122.00). */
  taxOverride?: { label: string; amount: number }[];
  notes: string;
  terms: string;
  attachments: string[];
  state: InvoiceState;
  createdBy: string;
  history: HistoryEntry[];
}

export const TODAY = '07/12/2026';
export const ME = 'Jenner Dopeson';

export const INVOICES: Invoice[] = [
  {
    id: 'inv-1', number: 'INV-000001', orderNumber: '', customerId: 'cus-kaveri', placeOfSupply: 'KA',
    date: '15/10/2026', paymentTerms: 'due_on_receipt', dueDate: '15/10/2026', salesperson: '', subject: '',
    lines: [{
      key: 'l1', itemId: 'item-consulting', description: 'Supply chain and logistics consulting',
      qty: '1.00', rate: '11000.00', discount: '0', tax: '',
    }],
    discount: '0', adjustment: '0', withholding: { kind: 'TDS', tax: '' },
    taxOverride: [{ label: 'IGST', amount: 122 }],
    notes: 'Thanks for your business.', terms: '', attachments: [], state: 'sent', createdBy: ME,
    history: [
      { date: '15/10/2026', time: '10:24 AM', text: 'Invoice emailed to karthik@kaverilogistics.in.', by: ME },
      { date: '15/10/2026', time: '10:21 AM', text: 'Invoice created for ₹11,122.00.', by: ME },
    ],
  },
];

/** Books' TDS / TCS rates for an India org (server data — the defaults Books seeds). */
export const TDS_OPTIONS = [
  { value: 'tds-commission', label: 'Commission or Brokerage [5%]', rate: 5 },
  { value: 'tds-contractors', label: 'Payment to Contractors (Others) [2%]', rate: 2 },
  { value: 'tds-professional', label: 'Professional Fees [10%]', rate: 10 },
  { value: 'tds-rent', label: 'Rent on land or furniture etc [10%]', rate: 10 },
  { value: 'tds-technical', label: 'Technical Fees (2%) [2%]', rate: 2 },
];
export const TCS_OPTIONS = [
  { value: 'tcs-scrap', label: 'Scrap [1%]', rate: 1 },
  { value: 'tcs-goods', label: 'Sale of Goods [0.1%]', rate: 0.1 },
  { value: 'tcs-vehicle', label: 'Motor vehicle [1%]', rate: 1 },
];

export const INVOICE_VIEWS = [
  { id: 'all', label: 'All Invoices' },
  { id: 'draft', label: 'Draft' },
  { id: 'viewed', label: 'Customer Viewed' },
  { id: 'partially_paid', label: 'Partially Paid' },
  { id: 'unpaid', label: 'Unpaid' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'paid', label: 'Paid' },
  { id: 'void', label: 'Void' },
];

export const STATUS_TEXT: Record<InvoiceStatus, string> = {
  draft: 'Draft', sent: 'Sent', overdue: 'Overdue', partially_paid: 'Partially Paid', paid: 'Paid', void: 'Void',
};

export const INVOICE_COPY = {
  title: 'Invoices',
  newTooltip: 'Create Invoice',
  newInvoice: 'New Invoice',
  newRecurring: 'New Recurring Invoice',
  newCreditNote: 'New Credit Note',
  import: 'Import Invoices',
  export: 'Export Invoices',
  exportView: 'Export Current View',
  preferences: 'Preferences',
  refresh: 'Refresh List',
  resetColumns: 'Reset Column Width',
  sortBy: 'Sort by',
  noData: 'No data to display',
  emptyTitle: "It's time to get paid!",
  emptyMessage: "We don't want to boast too much, but sending amazing invoices and getting paid is easier than ever. Go ahead! Try it yourself.",
  lifecycle: 'Life cycle of an Invoice',
  bulkMarkSent: 'Mark As Sent',
  bulkDelete: 'Delete',
  bulkPdf: 'Download PDF',
  // details
  edit: 'Edit',
  send: 'Send',
  sendEmail: 'Send Email',
  scheduleEmail: 'Schedule Email',
  share: 'Share',
  shareLink: 'Share Invoice Link',
  reminders: 'Reminders',
  stopReminders: 'Stop Reminders',
  pdfPrint: 'PDF/Print',
  pdf: 'PDF',
  print: 'Print',
  recordPayment: 'Record Payment',
  writeOff: 'Write Off',
  markSent: 'Mark As Sent',
  makeRecurring: 'Make Recurring',
  createCreditNote: 'Create Credit Note',
  clone: 'Clone',
  convertDraft: 'Convert to Draft',
  void: 'Void',
  viewJournal: 'View Journal',
  delete: 'Delete',
  invoicePreferences: 'Invoice Preferences',
  whatsNext: "WHAT'S NEXT?",
  sendDesc: 'Send this invoice to your customer or mark it as Sent.',
  sendInvoice: 'Send Invoice',
  recordDesc: 'Invoice has been sent. Record payment for it as soon as you receive payment.',
  learnMore: 'Learn More',
  creditsAvailable: 'Credits Available',
  applyNow: 'Apply Now',
  paymentsReceived: 'Payments Received',
  creditsApplied: 'Credits Applied',
  comments: 'Comments & History',
  showPdf: 'Show PDF View',
  docTitle: 'TAX INVOICE',
  balanceDue: 'Balance Due',
  paymentMade: 'Payment Made',
  creditsAppliedRow: 'Credits Applied',
  // the form
  newTitle: 'New Invoice',
  editTitle: 'Edit Invoice',
  customerName: 'Customer Name',
  selectCustomer: 'Select or add a customer',
  billingAddress: 'BILLING ADDRESS',
  shippingAddress: 'SHIPPING ADDRESS',
  gstTreatment: 'GST Treatment',
  placeOfSupply: 'Place of Supply',
  number: 'Invoice#',
  orderNumber: 'Order Number',
  invoiceDate: 'Invoice Date',
  terms: 'Terms',
  dueDate: 'Due Date',
  salesperson: 'Salesperson',
  selectSalesperson: 'Select or Add Salesperson',
  subject: 'Subject',
  subjectPlaceholder: 'Let your customer know what this Invoice is for',
  customerNotes: 'Customer Notes',
  notesHelp: 'Will be displayed on the invoice',
  termsConditions: 'Terms & Conditions',
  termsPlaceholder: 'Enter the terms and conditions of your business to be displayed in your transaction',
  attach: 'Attach File(s) to Invoice',
  attachHelp: 'You can upload a maximum of 10 files, 10MB each',
  uploadFile: 'Upload File',
  saveDraft: 'Save as Draft',
  saveSend: 'Save and Send',
  saveSendLater: 'Save and Send Later',
  save: 'Save',
  cancel: 'Cancel',
  selectTax: 'Select a Tax',
  autoNumber: 'Your invoice numbers are set on auto-generate mode to save your time.',
  deleteConfirm: 'Are you sure about deleting this invoice?',
  bulkDeleteConfirm: 'Are you sure about deleting the selected invoices?',
  voidTitle: 'Void Invoice',
  voidConfirm: 'Are you sure you want to mark this invoice as void?',
};

export const INVOICE_ERRORS = {
  customer: 'Select a customer.',
  number: 'Enter the Invoice#.',
  date: 'Enter a valid Invoice Date.',
  due: 'The due date cannot be earlier than the invoice date.',
  items: 'Please select an item',
  total: 'Please ensure that the total amount is greater than or equal to zero.',
  paidDelete: 'Invoices that have payments recorded against them cannot be deleted. Delete the payments first.',
};

export const INVOICE_TOASTS = {
  created: 'The invoice has been created.',
  updated: 'Invoice information has been updated.',
  deleted: 'The invoice has been deleted.',
  bulkDeleted: 'The selected invoices have been deleted.',
  sent: 'Invoice status has been changed to Sent.',
  emailed: 'Your invoice has been sent.',
  voided: 'Invoice status has been changed to Void.',
  draft: 'Status of invoice changed from void to draft.',
  linkCopied: 'Invoice link copied to clipboard.',
};

const toDate = (d: string) => {
  const [dd, mm, yyyy] = d.split('/').map(Number);
  return new Date(yyyy, (mm || 1) - 1, dd || 1);
};
export const isDate = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d) && !Number.isNaN(toDate(d).getTime());
export const daysBetween = (from: string, to: string) => Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86400000);
export const ddmmyyyy = (dt: Date) =>
  `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;

/** Books' due date for a payment term (customers.ts PAYMENT_TERMS values). */
export function dueFor(date: string, term: string) {
  if (!isDate(date)) return date;
  const d = toDate(date);
  const net = /^net_(\d+)$/.exec(term);
  if (net) d.setDate(d.getDate() + Number(net[1]));
  else if (term === 'due_end_of_month') d.setMonth(d.getMonth() + 1, 0);
  else if (term === 'due_end_of_next_month') d.setMonth(d.getMonth() + 2, 0);
  return ddmmyyyy(d);
}

/** Books' list status text (`due_days` for sent / overdue invoices). */
export function statusText(status: InvoiceStatus, dueDate: string) {
  if (status === 'overdue') {
    const n = daysBetween(dueDate, TODAY);
    return `Overdue by ${n} ${n === 1 ? 'day' : 'days'}`;
  }
  if (status === 'sent') {
    const n = daysBetween(TODAY, dueDate);
    return n === 0 ? 'Due Today' : `Due in ${n} ${n === 1 ? 'day' : 'days'}`;
  }
  return STATUS_TEXT[status];
}

export const nextInvoiceNumber = (all: Invoice[]) => {
  const max = all.reduce((m, i) => Math.max(m, Number(i.number.replace(/\D/g, '')) || 0), 0);
  return `INV-${String(max + 1).padStart(6, '0')}`;
};
