/**
 * CHART OF ACCOUNTS — Books' Accountant → Chart of Accounts for an India org
 * (zohobooks_web templates/accountant/chartofaccounts/list.hbs, list/details.hbs;
 * the default accounts and their types/parents from mirage/fixtures/
 * accounts-list.js, Books' test accounts left out; the descriptions are the
 * ones Books seeds the default accounts with).
 *
 * Balances are NOT stored here: screens/useAccounting.ts derives them from the
 * org's posted transactions (INV-000001, EXP-00001, the two paid bills and
 * their payments, plus any journal published in the app).
 */

export type AccountGroup = 'Asset' | 'Liability' | 'Equity' | 'Income' | 'Expense';

export interface Account {
  id: string;
  name: string;
  code: string;
  type: string;
  /** The parent account's name — Books' "Parent Account Name" column. */
  parent: string;
  description: string;
  /** Books' system accounts carry the lock: editable, never deletable. */
  system: boolean;
  active: boolean;
  watchlist: boolean;
}

/** Books' account types, grouped as the Account Type dropdown groups them. */
export const ACCOUNT_TYPES: { value: string; group: AccountGroup; help: string; examples?: string[]; canParent: boolean }[] = [
  { value: 'Other Asset', group: 'Asset', help: 'Track special assets like goodwill and other intangible assets', canParent: true },
  { value: 'Other Current Asset', group: 'Asset', help: 'Any short term asset that can be converted into cash or cash equivalents easily', examples: ['Prepaid expenses', 'Stocks and Mutual Funds'], canParent: true },
  { value: 'Cash', group: 'Asset', help: 'To keep track of cash and other cash equivalents like petty cash, undeposited funds, etc.', canParent: true },
  { value: 'Bank', group: 'Asset', help: 'To keep track of bank accounts like Savings, Checking, and Money Market accounts', canParent: false },
  { value: 'Fixed Asset', group: 'Asset', help: 'Any long term investment or an asset that cannot be converted into cash easily like:', examples: ['Land and Buildings', 'Plant, Machinery and Equipment', 'Computers', 'Furniture'], canParent: true },
  { value: 'Accounts Receivable', group: 'Asset', help: 'Reflects money owed to you by your customers.', canParent: false },
  { value: 'Stock', group: 'Asset', help: 'To keep track of your inventory assets.', canParent: true },
  { value: 'Payment Clearing Account', group: 'Asset', help: 'To keep track of funds moving in and out via payment processors like Stripe, PayPal, etc.', canParent: true },
  { value: 'Other Current Liability', group: 'Liability', help: 'Any short term liability like:', examples: ['Customer Deposits', 'Tax Payable'], canParent: true },
  { value: 'Credit Card', group: 'Liability', help: 'Create a trail of all your credit card transactions by creating a credit card account', canParent: false },
  { value: 'Long Term Liability', group: 'Liability', help: 'Liabilities that mature after a minimum period of one year like Notes Payable, Debentures, and Long Term Loans', canParent: true },
  { value: 'Other Liability', group: 'Liability', help: 'Obligation of an entity arising from past transactions or events which would require repayment.', canParent: true },
  { value: 'Accounts Payable', group: 'Liability', help: 'Reflects money you owe to your vendors.', canParent: false },
  { value: 'Equity', group: 'Equity', help: 'Owners or stakeholders interest on the assets of the business after deducting all the liabilities', canParent: true },
  { value: 'Income', group: 'Income', help: 'Income or Revenue earned from normal business activities like sale of goods and services to customers', canParent: true },
  { value: 'Other Income', group: 'Income', help: 'Income or revenue earned from activties not directly related to your business like :', examples: ['Interest Earned', 'Dividend Earned'], canParent: true },
  { value: 'Expense', group: 'Expense', help: 'Reflects expenses incurred for running normal business operations, such as :', examples: ['Advertisements and Marketing', 'Business Travel Expenses', 'License Fees', 'Utility Expenses'], canParent: true },
  { value: 'Cost Of Goods Sold', group: 'Expense', help: 'This indicates the direct costs attributable to the production of the goods sold by a company such as:', examples: ['Material and Labor costs', 'Cost of obtaining raw materials'], canParent: true },
  { value: 'Other Expense', group: 'Expense', help: 'Track miscellaneous expenses incurred for activities other than primary business operations or create additional accounts to track default expenses like insurance or contribution towards charity.', canParent: true },
];

export const groupOf = (type: string): AccountGroup => ACCOUNT_TYPES.find((t) => t.value === type)?.group ?? 'Asset';

type Seed = [name: string, type: string, description: string, opts?: { parent?: string; system?: boolean }];

const SEED: Seed[] = [
  // Asset
  ['Accounts Receivable', 'Accounts Receivable', 'The money that customers owe you becomes the accounts receivable. A good example of this is a payment expected from an invoice sent to your customer.', { system: true }],
  ['Advance Tax', 'Other Current Asset', 'Any tax which is paid in advance is recorded into the advance tax account. This advance tax payment could be a quarterly, half yearly or yearly payment.', { system: true }],
  ['Employee Advance', 'Other Current Asset', 'Money paid out to an employee in advance can be tracked here till it\'s repaid or shown to be spent for company purposes.', { system: true }],
  ['Furniture and Equipment', 'Fixed Asset', 'Purchases of furniture and equipment for your office that can be used for a long period of time usually exceeding one year can be tracked with this account.'],
  ['Goods In Transit', 'Other Current Asset', 'Goods that have been sent from one location but are yet to reach the other are tracked in this account.', { system: true }],
  ['Input Tax Credits', 'Other Current Asset', 'The tax credits you can claim on the GST you paid on your purchases.', { system: true }],
  ['Input CGST', 'Other Current Asset', '', { parent: 'Input Tax Credits', system: true }],
  ['Input IGST', 'Other Current Asset', '', { parent: 'Input Tax Credits', system: true }],
  ['Input SGST', 'Other Current Asset', '', { parent: 'Input Tax Credits', system: true }],
  ['Inventory Asset', 'Stock', 'An account which tracks the value of goods in your inventory.', { system: true }],
  ['Finished Goods', 'Stock', 'An account which tracks the value of finished goods ready to be sold.'],
  ['Work In Progress', 'Stock', 'An account which tracks the value of goods that are still being produced.'],
  ['Petty Cash', 'Cash', 'It is a small amount of cash that is used to pay your minor or casual expenses rather than writing a check.'],
  ['Undeposited Funds', 'Cash', 'Record funds received by your company yet to be deposited in a bank as undeposited funds and group them as a current asset in your balance sheet.', { system: true }],
  ['Prepaid Expenses', 'Other Current Asset', 'An asset account that reports amounts paid in advance while purchasing goods or services from a vendor.'],
  ['Reverse Charge Tax Input but not due', 'Other Current Asset', 'The amount of tax payable for your reverse charge purchases can be tracked here.', { system: true }],
  ['Sales to Customers (Cash)', 'Other Current Asset', '', { system: true }],
  ['TCS Receivable', 'Other Current Asset', '', { system: true }],
  ['TDS Receivable', 'Other Current Asset', '', { system: true }],
  // Liability
  ['Accounts Payable', 'Accounts Payable', 'This is an account of all the money which you owe to others like a pending bill payment to a vendor,etc.', { system: true }],
  ['Construction Loans', 'Long Term Liability', 'An expense account that tracks the amount you repay for construction loans.'],
  ['Mortgages', 'Long Term Liability', 'An expense account that tracks the amounts you pay for the mortgage loan.'],
  ['Employee Reimbursements', 'Other Current Liability', 'This account can be used to track the reimbursements that are due to be paid out to employees.', { system: true }],
  ['GST Payable', 'Other Current Liability', '', { system: true }],
  ['Output CGST', 'Other Current Liability', '', { parent: 'GST Payable', system: true }],
  ['Output IGST', 'Other Current Liability', '', { parent: 'GST Payable', system: true }],
  ['Output SGST', 'Other Current Liability', '', { parent: 'GST Payable', system: true }],
  ['Opening Balance Adjustments', 'Other Current Liability', 'This account will hold the difference in the debits and credits entered during the opening balance.', { system: true }],
  ['Tax Payable', 'Other Current Liability', 'The amount of money which you owe to your tax authority is recorded under the tax payable account. This amount is a sum of your outstanding in taxes and the tax charged on sales.', { system: true }],
  ['TDS Payable', 'Other Current Liability', '', { system: true }],
  ['TCS Payable', 'Other Current Liability', '', { system: true }],
  ['Unearned Revenue', 'Other Current Liability', 'A liability account that reports amounts received in advance of providing goods or services. When the goods or services are provided, this account balance is decreased and a revenue account is increased.', { system: true }],
  ['Payroll Tax Payable', 'Other Current Liability', ''],
  ['Statutory Deductions Payable', 'Other Current Liability', ''],
  ['Deferred Revenue', 'Other Current Liability', ''],
  // Equity
  ['Capital Stock', 'Equity', 'An equity account that tracks the capital introduced when a business is operated through a company or corporation.'],
  ['Distributions', 'Equity', 'An equity account that tracks the payment of stock, cash or physical products to its shareholders.'],
  ['Dividends Paid', 'Equity', 'An equity account to track the dividends paid when a corporation declares dividend on its common stock.'],
  ['Drawings', 'Equity', 'The money withdrawn from a business by its owner can be tracked with this account.'],
  ['Investments', 'Equity', 'An equity account used to track the amount that you invest.'],
  ['Opening Balance Offset', 'Equity', 'This is an account where you can record the balance from your previous years earning or the amount set aside for some activities. It is like a buffer account for your funds.', { system: true }],
  ['Owner\'s Equity', 'Equity', 'The owners rights to the assets of a company can be quantified in the owner\'s equity account.'],
  ['Retained Earnings', 'Equity', 'The earnings of your company which are not distributed among the share holders is accounted as retained earnings.', { system: true }],
  // Income
  ['Discount', 'Income', 'Any reduction on your selling price as a discount can be recorded into the discount account.', { system: true }],
  ['General Income', 'Income', 'A general category of account where you can record any income which cannot be recorded into any other category.'],
  ['Interest Income', 'Income', 'A percentage of your balances and deposits are given as interest to you by your banks and financial institutions. This interest is recorded into the interest income account.'],
  ['Late Fee Income', 'Income', 'Any late fee income is recorded into the late fee income account. The late fee is levied when the payment for an invoice is not received by the due date.', { system: true }],
  ['Other Charges', 'Income', 'Miscellaneous charges like adjustments made to the invoice can be recorded in this account.', { system: true }],
  ['Sales', 'Income', 'The income from the sales in your business is recorded under the sales account.', { system: true }],
  ['Shipping Charge', 'Income', 'Shipping charges made to the invoice will be recorded in this account.', { system: true }],
  // Expense
  ['Advertising And Marketing', 'Expense', 'Your expenses on promotional, marketing and advertising activities like banners, web-adds, trade shows, etc. are recorded in advertising and marketing account.'],
  ['Automobile Expense', 'Expense', 'Transportation related expenses like fuel charges and maintenance charges for automobiles, are included to the automobile expense account.'],
  ['Bad Debt', 'Expense', 'Any amount which is lost and is unrecoverable is recorded into the bad debt account.', { system: true }],
  ['Bank Fees and Charges', 'Expense', 'Any bank fees levied is recorded into the bank fees and charges account. A bank account maintenance fee, transaction charges, a late payment fee are some examples.', { system: true }],
  ['Consultant Expense', 'Expense', 'Charges for availing the services of a consultant is recorded as a consultant expenses. The fees paid to a soft skills consultant to impart personality development training for your employees is a good example.'],
  ['Credit Card Charges', 'Expense', 'Service fees for transactions , balance transfer fees, annual credit fees and other charges levied on a credit card are recorded into the credit card account.'],
  ['Depreciation Expense', 'Expense', 'Any depreciation in value of your assets can be captured as a depreciation expense.'],
  ['Fuel/Mileage Expenses', 'Expense', 'Fuel and mileage expenses incurred by your employees are recorded in this account.', { system: true }],
  ['IT and Internet Expenses', 'Expense', 'Money spent on your IT infrastructure and usage like internet connection, purchasing computer equipment etc is recorded as an IT and Computer Expense.'],
  ['Janitorial Expense', 'Expense', 'All your janitorial and cleaning expenses are recorded into the janitorial expenses account.'],
  ['Lodging', 'Expense', 'Any expense related to putting up at motels etc while on business travel can be entered here.', { system: true }],
  ['Meals and Entertainment', 'Expense', 'Expenses on food and entertainment are recorded into this account.'],
  ['Merchandise', 'Expense', 'An expense account to track the amount spent on purchasing merchandise.'],
  ['Office Supplies', 'Expense', 'All expenses on purchasing office supplies like stationery are recorded into the office supplies account.'],
  ['Other Expenses', 'Expense', 'Any minor expense on activities unrelated to primary business operations is recorded under the other expense account.'],
  ['Parking', 'Expense', 'The parking fares you pay while on business trips can be recorded under this expense category.', { system: true }],
  ['Postage', 'Expense', 'Your expenses on ground mails, shipping and air mails can be recorded under the postage account.'],
  ['Printing and Stationery', 'Expense', 'Expenses incurred by the organization towards printing and stationery.'],
  ['Purchase Discounts', 'Expense', 'Tracks any reduction that your vendor offers on your purchases. Some vendors also provide them to encourage quick payment settlement.', { system: true }],
  ['Raw Materials And Consumables', 'Expense', 'An expense account to track the amount spent on purchasing raw materials and consumables.'],
  ['Rent Expense', 'Expense', 'The rent paid for your office or any space related to your business can be recorded as a rental expense.'],
  ['Repairs and Maintenance', 'Expense', 'The costs involved in maintenance and repair of assets is recorded under this account.'],
  ['Salaries and Employee Wages', 'Expense', 'Salaries for your employees and the wages paid to workers are recorded under the salaries and wages account.'],
  ['Telephone Expense', 'Expense', 'The expenses on your telephone, mobile and fax usage are accounted as telephone expenses.'],
  ['Travel Expense', 'Expense', 'Expenses on business travels like hotel bookings, flight charges, etc. are recorded as travel expenses.'],
  ['Uncategorized', 'Expense', 'This account can be used to temporarily track expenses that are yet to be identified and classified into a particular category.', { system: true }],
  // Cost Of Goods Sold
  ['Cost of Goods Sold', 'Cost Of Goods Sold', 'An expense account which tracks the value of the goods sold.', { system: true }],
  ['Job Costing', 'Cost Of Goods Sold', 'An expense account to track the costs that you incur in performing a job or a task.'],
  ['Labor', 'Cost Of Goods Sold', 'An expense account that tracks the amount that you pay as labor.'],
  ['Materials', 'Cost Of Goods Sold', 'An expense account that tracks the amount you use in purchasing materials.'],
  ['Subcontractor', 'Cost Of Goods Sold', 'An expense account to track the amount that you pay subcontractors who provide service to you.'],
  // Other Expense
  ['Exchange Gain or Loss', 'Other Expense', 'Changing the conversion rate can result in a gain or a loss. You can record this into the exchange gain or loss account.', { system: true }],
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const ACCOUNTS: Account[] = SEED.map(([name, type, description, opts]) => ({
  id: `acc-${slug(name)}`, name, code: '', type, parent: opts?.parent ?? '', description, system: Boolean(opts?.system), active: true, watchlist: false,
}));

/** Books' list views (zb.coa.filter.*). Books opens on Active Accounts. */
export const COA_VIEWS = [
  { id: 'all', label: 'All Accounts' },
  { id: 'active', label: 'Active Accounts' },
  { id: 'inactive', label: 'Inactive Accounts' },
  { id: 'Asset', label: 'Asset Accounts' },
  { id: 'Liability', label: 'Liability Accounts' },
  { id: 'Equity', label: 'Equity Accounts' },
  { id: 'Income', label: 'Income Accounts' },
  { id: 'Expense', label: 'Expense Accounts' },
];

export const COA_COPY = {
  title: 'Chart of Accounts',
  accountName: 'Account Name',
  accountCode: 'Account Code',
  accountType: 'Account Type',
  parentAccount: 'Parent Account',
  parentAccountName: 'Parent Account Name',
  description: 'Description',
  descriptionHelp: 'Max. 500 characters',
  subAccount: 'Make this a sub-account',
  watchlist: 'Add to the watchlist on my dashboard',
  createAccount: 'Create Account',
  editAccount: 'Edit Account',
  closingBalance: 'Closing Balance',
  recentTransactions: 'Recent Transactions',
  noTransactions: 'There are no transactions available',
  showMore: 'Show more details',
  showLess: 'Show less details',
  goToRegisters: 'Go to Registers',
  lockHelp: 'You cannot delete this account. However, you will be able to edit the account details.',
  deleteConfirm: 'Are you sure about deleting this account?',
  hasTransactions: 'You cannot delete this account as you have associated it with the following transactions:',
  parentError: 'This account cannot have sub-accounts. Select another account or create a new account.',
  nameEmpty: 'Please enter the account name.',
  nameTaken: 'An account with this name already exists.',
  parentEmpty: 'Please select the parent account.',
  created: 'The account has been created.',
  updated: 'The account has been updated.',
  deleted: 'The account has been deleted.',
  markedActive: 'The account has been marked as active.',
  markedInactive: 'The account has been marked as inactive.',
  empty: 'There are no accounts.',
};
