/**
 * Books' Banking — this org's bank, card and cash accounts, their transactions
 * and Books' strings (zohobooks_web templates/banking/overview.hbs,
 * components/banking/bank-accounts-card.*, templates/banking/banking-profile.hbs,
 * templates/components/banking/new-bank.hbs, utils/banking-constants.ts,
 * utils/banking-revamp-constants.ts; app/i18n/en/banking.properties).
 *
 * ── WHAT THE ORG HOLDS ──────────────────────────────────────────────────────
 * No bank and no credit card yet (Home's "Yet to add Bank and Credit Card
 * details", data/home.ts BANKS) — only Books' two default cash accounts:
 *
 *  · Petty Cash — carries the cash position Home's Cash Flow opens with,
 *    ₹-1,326,201.79 as on 01/04/2026, then pays out the ₹10,000.00 expense on
 *    10/04/2026 (data/expenses.ts exp-1) and the two June bill payments,
 *    ₹19,000.95 on 19/06/2026 and ₹1,797.60 on 26/06/2026 (data/paymentsmade.ts,
 *    together Home's ₹20,798.55 June outgoing). Balance ₹-1,357,000.34.
 *  · Undeposited Funds — no customer payment has been received
 *    (data/payments.ts is empty), so ₹0.00.
 *
 * ── WHERE THE FIGURES CANNOT ALL AGREE ──────────────────────────────────────
 *  · Home's Cash Flow closes at ₹-1,347,000.34 (opening less the June
 *    ₹20,798.55); it leaves out the April expense, which Petty Cash did pay, so
 *    the account here is ₹10,000.00 lower than Home's closing figure.
 *  · The Balance Sheet (data/reports.ts) builds Petty Cash from the expense
 *    alone, ₹-10,000.00, without the opening balance or the bill payments.
 *  The register below is the one that follows every posted transaction.
 *
 * The carried-in position is shown as one "Opening Balance" line — the prior
 * year's history is not part of this preview.
 */

export type AccountType = 'bank' | 'credit_card' | 'cash' | 'payment_clearing';

export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  code: string;
  number: string;
  bankName: string;
  ifsc: string;
  currency: string;
  description: string;
  primary: boolean;
  active: boolean;
  /** "Amount in Bank" — the statement balance from feeds; cash accounts have none. */
  bankBalance: number;
}

export interface BankTxn {
  id: string;
  accountId: string;
  /** dd/MM/yyyy */
  date: string;
  /** Books' transaction type label. */
  type: string;
  reference: string;
  /** Payee or counter account. */
  details: string;
  /** Signed: money in is positive, money out negative. */
  amount: number;
  status: string;
}

export const BANK_ACCOUNTS: BankAccount[] = [
  {
    id: 'acc-petty', name: 'Petty Cash', type: 'cash', code: '', number: '', bankName: '', ifsc: '', currency: 'INR',
    description: 'It is a small amount of cash that is used to pay your minor or casual expenses rather than writing a check.',
    primary: false, active: true, bankBalance: 0,
  },
  {
    id: 'acc-undeposited', name: 'Undeposited Funds', type: 'cash', code: '', number: '', bankName: '', ifsc: '', currency: 'INR',
    description: 'Record funds received by your company yet to be deposited in a bank as undeposited funds and group them as a current asset in your balance sheet.',
    primary: false, active: true, bankBalance: 0,
  },
];

export const BANK_TXNS: BankTxn[] = [
  { id: 'bt-open', accountId: 'acc-petty', date: '01/04/2026', type: 'Opening Balance', reference: '', details: '', amount: -1326201.79, status: 'Categorized' },
  { id: 'bt-exp-1', accountId: 'acc-petty', date: '10/04/2026', type: 'Expense', reference: '', details: 'Other Expenses', amount: -10000, status: 'Categorized' },
  { id: 'bt-vp-1', accountId: 'acc-petty', date: '19/06/2026', type: 'Vendor Payment', reference: '1', details: 'Kavery Packaging', amount: -19000.95, status: 'Categorized' },
  { id: 'bt-vp-2', accountId: 'acc-petty', date: '26/06/2026', type: 'Vendor Payment', reference: '2', details: 'Sundar Metalworks', amount: -1797.6, status: 'Categorized' },
];

/** The overview's sections, in Books' order (overview.ts accountSections). */
export const ACCOUNT_SECTIONS: { type: AccountType; title: string }[] = [
  { type: 'bank', title: 'Bank Account' },
  { type: 'credit_card', title: 'Credit Card' },
  { type: 'cash', title: 'Cash Accounts' },
  { type: 'payment_clearing', title: 'Payment Clearing' },
];

/** banking-constants accountFilters, with each filter's empty message. */
export const ACCOUNT_FILTERS = [
  { id: 'all', label: 'All Accounts', empty: 'There are no accounts' },
  { id: 'active', label: 'Active Accounts', empty: 'There are no active accounts.' },
  { id: 'inactive', label: 'Inactive Accounts', empty: 'There are no inactive accounts.' },
];

/** The account-type tile (bank-accounts-card.ts svgName). */
export const ACCOUNT_ICON: Record<AccountType, string> = {
  bank: '/illustrations/books/banking/bankaccount.svg',
  credit_card: '/illustrations/books/banking/cardaccount.svg',
  cash: '/illustrations/books/banking/cashaccount.svg',
  payment_clearing: '/illustrations/books/banking/cashaccount.svg',
};

/** "Add Transaction ▾" — Books' money-out and money-in types for a cash account. */
export const MONEY_OUT_TYPES = [
  'Expense', 'Vendor Advance', 'Vendor Payment', 'Transfer To Another Account', 'Card Payment', 'Owner Drawings',
  'Deposit To Other Accounts', 'Employee Reimbursement',
];
export const MONEY_IN_TYPES = [
  'Customer Advance', 'Customer Payment', 'Transfer From Another Account', 'Interest Income', 'Other Income',
  'Expense Refund', "Owner's Contribution", 'Sales Without Invoices', 'Vendor Payment Refund',
];

/** The counter-account options the add-transaction form offers by type. */
export const OWNER_ACCOUNTS = [
  { value: 'Drawings', label: 'Drawings', group: 'Equity' },
  { value: "Owner's Equity", label: "Owner's Equity", group: 'Equity' },
  { value: 'Capital Stock', label: 'Capital Stock', group: 'Equity' },
];
export const INCOME_ACCOUNTS = [
  { value: 'Interest Income', label: 'Interest Income', group: 'Income' },
  { value: 'Other Charges', label: 'Other Charges', group: 'Income' },
  { value: 'Sales', label: 'Sales', group: 'Income' },
  { value: 'General Income', label: 'General Income', group: 'Income' },
];

export const BANKING_COPY = {
  addAccount: 'Add Bank or Credit Card',
  addManually: 'Add Manually',
  accountNo: 'Account Number',
  amountInBank: 'Amount in Bank',
  amountInBooks: 'Amount in Zoho Books',
  showBalance: 'Show balance',
  hideBalance: 'Hide balance',
  more: 'More',
  importStatement: 'Import Statement',
  manageConsents: 'Manage Consents',
  bankStatements: 'Bank Statements',
  autoUpload: 'Auto-upload bank statements from email',
  preferences: 'Preferences',
  switchOldUi: 'Switch to Old UI',
  editAccount: 'Edit Account',
  viewTransactions: 'View Transactions',
  markInactive: 'Mark as Inactive',
  markActive: 'Mark as Active',
  delete: 'Delete',
  addTransaction: 'Add Transaction',
  moneyIn: 'Money In',
  moneyOut: 'Money Out',
  moreDetails: 'More Details',
  accountTransactions: 'Account Transactions',
  // Add Bank or Credit Card (new-bank.hbs)
  selectAccountType: 'Select Account Type',
  bank: 'Bank',
  creditCard: 'Credit Card',
  accountName: 'Account Name',
  accountNameHelp: "Name you've given to your bank account. This will be displayed on the transaction pages. Example: 'Personal' or 'My Savings Account'.",
  accountCode: 'Account Code',
  currency: 'Currency',
  bankName: 'Bank Name',
  ifsc: 'IFSC',
  description: 'Description',
  descriptionHelp: 'Max. 500 characters',
  makePrimary: 'Make this primary',
  // Stand-ins: Books' server returns these.
  accountNameEmpty: 'Please enter the account name.',
  accountAdded: 'The account has been created.',
  accountUpdated: 'The account has been updated.',
  accountDeleted: 'The account has been deleted.',
  accountInactive: 'The account has been marked as inactive.',
  accountActive: 'The account has been marked as active.',
  txnAdded: 'The transaction has been recorded.',
  dateEmpty: 'Please enter a valid date.',
  amountEmpty: 'Please enter a valid amount.',
  counterEmpty: 'Please select an account.',
};
