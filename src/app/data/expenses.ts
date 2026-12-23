/**
 * Books' Purchases → Expenses — this org's expenses, Books' account lists and
 * strings (zohobooks_web templates/expenses/*, templates/components/expenses/
 * expense-creation-form.hbs, app/i18n/en: zb.exp.*, zb.exps.*, zb.mileage.*).
 *
 * The org's books hold exactly one expense: ₹10,000.00 to Other Expenses paid
 * through Petty Cash on 10/04/2026, with no vendor and no customer (so it is
 * Non-Billable) — the figure Home's Top Expenses, the P&L's Other Expenses and
 * the Balance Sheet's Petty Cash all carry (data/reports.ts, exp-1). Recording
 * another one here lives in the screen's memory only, as every other module does.
 *
 * Views and list columns are Books' server-side defaults; the toasts Books
 * shows come from its server, so those below are stand-ins.
 */

export type ExpenseStatus = 'unbilled' | 'invoiced' | 'reimbursed' | 'nonbillable';

export interface Expense {
  id: string;
  /** Books keeps a mileage claim as an expense with `is_mileage`. */
  kind: 'expense' | 'mileage';
  date: string;
  account: string;
  amount: string;
  paidThrough: string;
  vendorId: string;
  customerId: string;
  billable: boolean;
  markup: string;
  /** Books labels the expense's own reference "Invoice#" on the form and "Reference#" in the list. */
  reference: string;
  notes: string;
  expenseType: 'goods' | 'services';
  sac: string;
  sourceOfSupply: string;
  destinationOfSupply: string;
  reverseCharge: boolean;
  tax: string;
  amountIs: 'exclusive' | 'inclusive';
  /** Mileage: Km travelled and the rate per Km it was claimed at. */
  distance: string;
  rate: string;
  employee: string;
  receipts: string[];
  status: ExpenseStatus;
}

export const EXPENSES: Expense[] = [
  {
    id: 'exp-1', kind: 'expense', date: '10/04/2026', account: 'Other Expenses', amount: '10000.00', paidThrough: 'Petty Cash',
    vendorId: '', customerId: '', billable: false, markup: '', reference: '', notes: '', expenseType: 'services', sac: '',
    sourceOfSupply: 'TN', destinationOfSupply: 'TN', reverseCharge: false, tax: '', amountIs: 'exclusive',
    distance: '', rate: '', employee: '', receipts: [], status: 'nonbillable',
  },
];

/** Books' India chart of accounts — the Expense Account picker, grouped as Books groups it. */
export const EXPENSE_ACCOUNTS = [
  ...['Advertising And Marketing', 'Automobile Expense', 'Bad Debt', 'Bank Fees and Charges', 'Consultant Expense',
    'Credit Card Charges', 'Depreciation Expense', 'Fuel/Mileage Expenses', 'IT and Internet Expenses', 'Janitorial Expense',
    'Lodging', 'Meals and Entertainment', 'Office Supplies', 'Other Expenses', 'Postage', 'Printing and Stationery',
    'Purchase Discounts', 'Rent Expense', 'Repairs and Maintenance', 'Salaries and Employee Wages', 'Telephone Expense',
    'Travel Expense', 'Uncategorized'].map((a) => ({ value: a, label: a, group: 'Expense' })),
  ...['Cost of Goods Sold', 'Job Costing', 'Labor', 'Materials', 'Subcontractor'].map((a) => ({ value: a, label: a, group: 'Cost Of Goods Sold' })),
];

/** The Paid Through picker: the org's cash, liability and equity accounts. */
export const PAID_THROUGH = [
  { value: 'Petty Cash', label: 'Petty Cash', group: 'Cash' },
  { value: 'Undeposited Funds', label: 'Undeposited Funds', group: 'Cash' },
  { value: 'Employee Reimbursements', label: 'Employee Reimbursements', group: 'Other Current Liability' },
  { value: 'Opening Balance Adjustments', label: 'Opening Balance Adjustments', group: 'Other Current Liability' },
  { value: 'Drawings', label: 'Drawings', group: 'Equity' },
  { value: 'Owner\'s Equity', label: 'Owner\'s Equity', group: 'Equity' },
];

export const EMPLOYEES = [{ value: 'Jenner Dopeson', label: 'Jenner Dopeson' }];

export const EXPENSE_VIEWS = [
  { id: 'all', label: 'All Expenses' },
  { id: 'unbilled', label: 'Unbilled Expenses' },
  { id: 'invoiced', label: 'Invoiced Expenses' },
  { id: 'reimbursed', label: 'Reimbursed Expenses' },
  { id: 'billable', label: 'Billable Expenses' },
  { id: 'nonbillable', label: 'Non-Billable Expenses' },
  { id: 'withreceipt', label: 'Expenses With Receipts' },
  { id: 'withoutreceipt', label: 'Expenses Without Receipts' },
];

/** What each view shows when it has no rows (zb.exp.*.norowmsg). */
export const EXPENSE_EMPTY: Record<string, string> = {
  all: 'There are no expenses',
  unbilled: 'There are no unbilled expenses',
  invoiced: 'There are no invoiced expenses',
  reimbursed: 'There are no reimbursed expenses',
  billable: 'There are no billable expenses',
  nonbillable: 'There are no non-billable expenses',
  withreceipt: 'There are no expenses with receipts',
  withoutreceipt: 'There are no expenses without receipts',
};

export const EXPENSE_STATUS: Record<ExpenseStatus, string> = {
  unbilled: 'Unbilled', invoiced: 'Invoiced', reimbursed: 'Reimbursed', nonbillable: 'Non-Billable',
};

export const EXPENSE_COPY = {
  expense: 'Expense',
  expenses: 'Expenses',
  newExpense: 'New Expense',
  recordExpense: 'Record Expense',
  recordMileage: 'Record Mileage',
  bulkAdd: 'Bulk Add Expenses',
  more: 'Add More Expenses',
  bulkError: 'You\'ve missed to fill a few input fields. Please fill in the information and save again.',
  editExpense: 'Edit Expense',
  editMileage: 'Edit Mileage',
  importExpenses: 'Import Expenses',
  exportExpenses: 'Export Expenses',
  receiptsInbox: 'Receipts Inbox',
  date: 'Date',
  expenseAccount: 'Expense Account',
  itemize: 'Itemize',
  amount: 'Amount',
  amountIs: 'Amount Is',
  taxExclusive: 'Tax Exclusive',
  taxInclusive: 'Tax Inclusive',
  paidThrough: 'Paid Through',
  expenseType: 'Expense Type',
  goods: 'Goods',
  services: 'Services',
  sac: 'SAC',
  hsn: 'HSN Code',
  vendor: 'Vendor',
  selectVendor: 'Select Vendor',
  gstTreatment: 'GST Treatment',
  sourceOfSupply: 'Source of Supply',
  destinationOfSupply: 'Destination of Supply',
  reverseCharge: 'This transaction is applicable for reverse charge',
  tax: 'Tax',
  invoiceNumber: 'Invoice#',
  reference: 'Reference#',
  notes: 'Notes',
  notesHelp: 'Max. 500 characters',
  customerName: 'Customer Name',
  selectCustomer: 'Select or add a customer',
  billable: 'Billable',
  markup: 'Mark up by',
  uploadFiles: 'Upload your Files',
  uploadHelp: 'Maximum file size allowed is 10MB',
  dragReceipts: 'Drag or Drop your Receipts',
  employee: 'Employee',
  calculateUsing: 'Calculate mileage using',
  distanceTravelled: 'Distance travelled',
  odometer: 'Odometer reading',
  startReading: 'Start reading',
  endReading: 'End reading',
  distance: 'Distance',
  km: 'Km',
  rateHelp: (rate: string) => `Rate per Km = ₹${rate}`,
  editRate: 'Edit Mileage Rate',
  rateIn: 'Mileage rate (in INR)',
  change: 'Change',
  vendorName: 'Vendor Name',
  status: 'Status',
  emptyTitle: 'Time To Manage Your Expenses!',
  emptyMessage: 'Record expenses across different categories, set mileage rates for business trips, and get paid for billable expenses.',
  emptyAction: 'Record Expense',
  expenseAmount: 'Expense Amount',
  associatedExpense: 'Associated Expense',
  noComments: 'No comments yet.',
  // Books' client-side validation (zb.exp.empty*)
  dateEmpty: 'Please select a date',
  accountEmpty: 'Please select an expense account.',
  paidThroughEmpty: 'Please select a Paid Through account.',
  distanceEmpty: 'Please enter a valid distance',
  // stand-ins — Books' server messages are not in the source
  amountEmpty: 'Please enter a valid amount.',
  added: 'The expense has been recorded.',
  updated: 'The expense has been updated.',
  deleted: 'The expense has been deleted.',
  bulkDeleted: 'The selected expenses have been deleted.',
  deleteConfirm: 'The selected expense(s) will be deleted and cannot be retrieved later. Are you sure about deleting them?',
};
