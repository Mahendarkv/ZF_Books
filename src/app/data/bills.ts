/**
 * Books' Purchases → Bills — this org's bills and Books' strings.
 *
 * The org owes nothing (Home's Total Payables is ₹0.00), so every bill here is
 * paid in full — each by its Payments Made record (data/paymentsmade.ts). Both
 * are stock bought for resale, booked to Inventory Asset rather than an expense
 * account, so the P&L's only expense stays the ₹10,000.00 of Other Expenses:
 *  · KP/26-27/0412 — Kavery Packaging (Karnataka → IGST), 5 Wireless Barcode
 *    Scanners at ₹3,220.50 = ₹16,102.50 + IGST18 ₹2,898.45 = ₹19,000.95;
 *  · SM-1187 — Sundar Metalworks (Tamil Nadu → CGST + SGST), 3 boxes of Thermal
 *    Label Rolls at ₹535.00 = ₹1,605.00 + CGST6 ₹96.30 + SGST6 ₹96.30 = ₹1,797.60.
 * Both were paid from Petty Cash in June 2026 — ₹20,798.55, the June outgoing
 * on Home's Cash Flow (data/home.ts OUTGOING).
 *
 * Strings are Books' own (app/i18n/en, resolved for an India org): the views
 * (mirage/fixtures/entity-views.js `bill`, approval views dropped as approval is
 * off), columns, intro (zb.bills.introheader / intronotes / createnew,
 * zb.bills.workflow1–4, zb.common.lifecycle.aheader), the details actions
 * (controllers/bills/list/details.js), What's Next (zb.bill.open.desc,
 * zb.bill.payment.desc, zb.inv.convert.open), the form (zb.vendor.name,
 * zb.bills.no, zb.bills.billdate, zb.rep.sos / zb.rep.dos, zb.bills.save.open)
 * and validation (zb.bills.errormsg.vendor / billno / duedate,
 * zb.bill.list.bulkdelete.warning).
 */
import type { HistoryEntry } from './invoices';
import type { TxnLine } from './sales-txn';

export type BillState = 'draft' | 'open' | 'void';
/** What the list and the ribbon show — derived from the state, balance and due date. */
export type BillStatus = 'draft' | 'open' | 'overdue' | 'partially_paid' | 'paid' | 'void';

/** A bill row carries the account it is booked to (Books' ACCOUNT column). */
export interface BillLine extends TxnLine {
  account: string;
}

export interface Bill {
  id: string;
  /** The vendor's own bill number — typed, not auto-generated. */
  number: string;
  orderNumber: string;
  vendorId: string;
  sourceOfSupply: string;
  destinationOfSupply: string;
  date: string;
  paymentTerms: string;
  dueDate: string;
  subject: string;
  lines: BillLine[];
  discount: string;
  adjustment: string;
  withholding: { kind: 'TDS' | 'TCS'; tax: string };
  taxOverride?: { label: string; amount: number }[];
  notes: string;
  attachments: string[];
  state: BillState;
  createdBy: string;
  history: HistoryEntry[];
}

const ME = 'Jenner Dopeson';

export const BILLS: Bill[] = [
  {
    id: 'bill-2', number: 'SM-1187', orderNumber: '', vendorId: 'ven-sundar', sourceOfSupply: 'TN', destinationOfSupply: 'TN',
    date: '15/06/2026', paymentTerms: 'net_30', dueDate: '15/07/2026', subject: '',
    lines: [{
      key: 'b2-l1', itemId: 'item-labels', description: '100 × 150 mm, 500 labels', qty: '3.00', rate: '535.00',
      discount: '0', tax: 'GST12', account: 'Inventory Asset',
    }],
    discount: '0', adjustment: '0', withholding: { kind: 'TDS', tax: '' },
    notes: '', attachments: [], state: 'open', createdBy: ME,
    history: [
      { date: '26/06/2026', time: '04:12 PM', text: 'Payment of amount ₹1,797.60 made and applied for SM-1187.', by: ME },
      { date: '15/06/2026', time: '11:05 AM', text: 'Bill created for ₹1,797.60.', by: ME },
    ],
  },
  {
    id: 'bill-1', number: 'KP/26-27/0412', orderNumber: '', vendorId: 'ven-kavery', sourceOfSupply: 'KA', destinationOfSupply: 'TN',
    date: '08/06/2026', paymentTerms: 'net_15', dueDate: '23/06/2026', subject: 'Barcode scanners for the Chennai Warehouse',
    lines: [{
      key: 'b1-l1', itemId: 'item-scanner', description: 'Scanner, bulk carton of 10', qty: '5.00', rate: '3220.50',
      discount: '0', tax: 'IGST18', account: 'Inventory Asset',
    }],
    discount: '0', adjustment: '0', withholding: { kind: 'TDS', tax: '' },
    notes: '', attachments: [], state: 'open', createdBy: ME,
    history: [
      { date: '19/06/2026', time: '10:40 AM', text: 'Payment of amount ₹19,000.95 made and applied for KP/26-27/0412.', by: ME },
      { date: '08/06/2026', time: '03:18 PM', text: 'Bill created for ₹19,000.95.', by: ME },
    ],
  },
];

/** The accounts a bill row can be booked to (Books' grouped account picker). */
export const BILL_ACCOUNTS = [
  { value: 'Inventory Asset', label: 'Inventory Asset', group: 'Stock' },
  { value: 'Cost of Goods Sold', label: 'Cost of Goods Sold', group: 'Cost Of Goods Sold' },
  { value: 'Office Supplies', label: 'Office Supplies', group: 'Expense' },
  { value: 'Freight Expense', label: 'Freight Expense', group: 'Expense' },
  { value: 'Repairs and Maintenance', label: 'Repairs and Maintenance', group: 'Expense' },
  { value: 'Other Expenses', label: 'Other Expenses', group: 'Expense' },
];

export const BILL_VIEWS = [
  { id: 'all', label: 'All Bills' },
  { id: 'draft', label: 'Draft' },
  { id: 'open', label: 'Open' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'unpaid', label: 'Unpaid' },
  { id: 'partially_paid', label: 'Partially Paid' },
  { id: 'paid', label: 'Paid' },
  { id: 'void', label: 'Void' },
];

export const BILL_STATUS_TEXT: Record<BillStatus, string> = {
  draft: 'Draft', open: 'Open', overdue: 'Overdue', partially_paid: 'Partially Paid', paid: 'Paid', void: 'Void',
};

export const BILL_COPY = {
  title: 'Bills',
  newTooltip: 'Create Bill',
  newBill: 'New Bill',
  newRecurring: 'New Recurring Bill',
  newVendorCredit: 'New Vendor Credits',
  import: 'Import Bills',
  export: 'Export Bills',
  exportView: 'Export Current View',
  preferences: 'Preferences',
  refresh: 'Refresh List',
  resetColumns: 'Reset Column Width',
  noData: 'There are no Bills',
  emptyTitle: "Owe money? It's good to pay bills on time!",
  emptyMessage: "If you've purchased something for your business, and you don't have to repay it immediately, then you can record it as a bill.",
  createBill: 'CREATE A BILL',
  lifecycle: 'Life cycle of a Bill',
  workflowHead: 'In the Bills module, you can:',
  workflow: ['Create bills and record payments', 'Apply credits to bills', 'Make online payments', 'Allocate landed costs'],
  bulkMarkOpen: 'Mark as Open',
  bulkDelete: 'Delete',
  bulkPdf: 'Download PDF',
  // details
  edit: 'Edit',
  pdfPrint: 'PDF/Print',
  pdf: 'PDF',
  print: 'Print',
  recordPayment: 'Record Payment',
  convertOpen: 'Convert to Open',
  convertDraft: 'Convert to Draft',
  makeRecurring: 'Make Recurring',
  createVendorCredits: 'Create Vendor Credits',
  clone: 'Clone',
  void: 'Void',
  viewJournal: 'View Journal',
  delete: 'Delete',
  billPreferences: 'Bill Preferences',
  comments: 'Comments & History',
  openDesc: 'Bill has been created. Convert the bill to the open status to record payment.',
  paymentDesc: 'This bill is in the open status. You can now record payment for this bill.',
  learnMore: 'Learn More',
  paymentsMade: 'Payments Made',
  docTitle: 'BILL',
  billFrom: 'Bill From',
  balanceDue: 'Balance Due',
  paymentMade: 'Payment Made',
  // the form
  newTitle: 'New Bill',
  editTitle: 'Edit Bill',
  vendorName: 'Vendor Name',
  selectVendor: 'Select a Vendor',
  billingAddress: 'BILLING ADDRESS',
  sourceOfSupply: 'Source of Supply',
  destinationOfSupply: 'Destination of Supply',
  number: 'Bill#',
  orderNumber: 'Order Number',
  billDate: 'Bill Date',
  dueDate: 'Due Date',
  paymentTerms: 'Payment Terms',
  subject: 'Subject',
  subjectPlaceholder: 'Enter a subject within 250 characters',
  account: 'Account',
  selectAccount: 'Select an account',
  notes: 'Notes',
  notesHelp: 'It will not be shown in PDF',
  attach: 'Attach File(s) to Bill',
  attachHelp: 'You can upload a maximum of 5 files, 10MB each',
  uploadFile: 'Upload File',
  saveDraft: 'Save as Draft',
  saveOpen: 'Save as Open',
  save: 'Save',
  cancel: 'Cancel',
  selectTax: 'Select a Tax',
  deleteConfirm: 'Are you sure you want to delete this bill?',
  bulkDeleteConfirm: 'Are you sure you want to delete the selected bills?',
  markOpenConfirm: 'Are you sure about marking the selected bills as open?',
  voidTitle: 'Void Bill',
  voidConfirm: 'Are you sure you want to mark this bill as void?',
};

export const BILL_ERRORS = {
  vendor: 'Please select a vendor',
  number: 'Please enter the bill number.',
  date: 'Enter a valid Bill Date.',
  due: 'The due date should be after the bill date.',
  account: 'The Account field cannot be empty.',
  items: 'Please select an item',
  total: 'Please ensure that the total amount is greater than or equal to zero.',
  paidDelete: 'Payments or Credits or Invoices have been recorded for the bill(s). Hence, it cannot be deleted.',
};

export const BILL_TOASTS = {
  created: 'The bill has been created.',
  updated: 'Bill information has been updated.',
  deleted: 'The bill has been deleted.',
  bulkDeleted: 'The selected bills have been deleted.',
  opened: 'Bill status has been changed to Open.',
  voided: 'The bill has been voided.',
  draft: 'Status of bill changed from void to draft.',
};
