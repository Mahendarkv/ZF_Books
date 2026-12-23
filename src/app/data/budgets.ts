/**
 * BUDGETS — Books' Accountant → Budgets (zohobooks_web templates/accountant/
 * budgets/{list,new,budgetcreation,details,choose-budget-accounts,
 * fill-budget-value}.hbs, components/accountant/budget-creation-form.hbs,
 * controllers/accountant/budgets/new.js).
 *
 * A budget never posts, so the sample one below touches no report. Its
 * "Budget vs Actuals" reads the actuals from the posted ledger
 * (screens/useAccounting.ts): Sales ₹11,000.00 in Oct 2026 (INV-000001) and
 * Other Expenses ₹10,000.00 in Apr 2026 (EXP-00001).
 */

export type BudgetPeriod = 'monthly' | 'quarterly' | 'half_yearly' | 'yearly';

export interface Budget {
  id: string;
  name: string;
  /** The calendar year the fiscal year starts in (April → March). */
  fiscalYear: number;
  period: BudgetPeriod;
  /** Account names, in the order the grid shows them. */
  accounts: string[];
  includeBalanceSheet: boolean;
  /** One amount per period, per account. */
  amounts: Record<string, number[]>;
}

export const BUDGET_PERIODS: { value: BudgetPeriod; label: string; count: number }[] = [
  { value: 'monthly', label: 'Monthly', count: 12 },
  { value: 'quarterly', label: 'Quarterly', count: 4 },
  { value: 'half_yearly', label: 'Half-yearly', count: 2 },
  { value: 'yearly', label: 'Yearly', count: 1 },
];

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = (fy: number, i: number) => { const m = (3 + i) % 12; return `${MON[m]} ${fy + (3 + i >= 12 ? 1 : 0)}`; };

/** The column labels for a budget's periods: "Apr 2026", or "Apr 2026 - Jun 2026". */
export function periodLabels(fy: number, period: BudgetPeriod): string[] {
  const span = { monthly: 1, quarterly: 3, half_yearly: 6, yearly: 12 }[period];
  return Array.from({ length: 12 / span }, (_, k) => (span === 1
    ? monthLabel(fy, k)
    : `${monthLabel(fy, k * span)} - ${monthLabel(fy, k * span + span - 1)}`));
}

/** The months (0-11 of the fiscal year) each period covers. */
export const periodMonths = (period: BudgetPeriod, index: number) => {
  const span = { monthly: 1, quarterly: 3, half_yearly: 6, yearly: 12 }[period];
  return Array.from({ length: span }, (_, k) => index * span + k);
};

export const fiscalYearLabel = (fy: number) => `Apr ${fy} - Mar ${fy + 1}`;
export const FISCAL_YEARS = [2025, 2026, 2027].map((fy) => ({ value: String(fy), label: fiscalYearLabel(fy) }));

export const BUDGETS: Budget[] = [
  {
    id: 'bud-1', name: 'FY 2026-27 Operating Budget', fiscalYear: 2026, period: 'monthly', includeBalanceSheet: false,
    accounts: ['Sales', 'Other Expenses', 'Office Supplies'],
    amounts: {
      Sales: Array(12).fill(12000),
      'Other Expenses': Array(12).fill(2500),
      'Office Supplies': Array(12).fill(1000),
    },
  },
];

export const BUDGET_COPY = {
  title: 'Budgets',
  newBudget: 'New Budget',
  editBudget: 'Edit Budget',
  name: 'Name',
  budgetName: 'Budget Name',
  fiscalYear: 'Fiscal Year',
  budgetPeriod: 'Budget Period',
  plAccounts: 'Income and Expense Accounts',
  bsAccounts: 'Asset, Liability, and Equity Accounts',
  incomeAccounts: 'Income Accounts',
  expenseAccounts: 'Expense Accounts',
  assetAccounts: 'Asset Accounts',
  liabilityAccounts: 'Liability Accounts',
  equityAccounts: 'Equity Accounts',
  addAccounts: 'Add or Remove Accounts',
  selectAccounts: 'Select Accounts',
  includeBs: 'Include Asset, Liability, and Equity Accounts in Budget',
  createBudget: 'Create Budget',
  account: 'Account',
  total: 'Total',
  autofill: 'Autofill',
  autofillBy: 'Autofill Amount By',
  initialAmount: 'First period\'s amount',
  adjustmentAmount: 'Adjustment Amount',
  adjustmentPercentage: 'Adjustment Percentage',
  adjustAmountHelp: 'Add the adjustment amount to',
  adjustPercentageHelp: 'Add the amount calculated from the percentage to',
  apply: 'Apply',
  prefill: 'Pre-fill from Previous Years\' Actuals',
  prefillHelp: 'Select a year whose actual amount you want to pre-fill in.',
  next: 'Next',
  goBack: 'Go Back',
  viewActuals: 'View Budget vs Actuals',
  budgetVsActuals: 'Budget vs Actuals',
  actual: 'Actual',
  budget: 'Budget',
  overBudget: 'Over Budget',
  pctOfBudget: '% of Budget',
  entireYear: 'Entire Fiscal Year',
  grossProfit: 'Gross Profit',
  netProfit: 'Net Profit/Loss',
  totalIncome: 'Total Income',
  totalExpense: 'Total Expense',
  baseCurrencyNote: 'Amount is displayed in your base currency',
  introTitle: 'Budget your business finance. Stay on top of your expenses.',
  introMessage: 'Create budgets for the various activities of your business, compare them with the actuals, and see how your business is performing.',
  empty: 'There are no budgets.',
  nameEmpty: 'Please enter the budget name.',
  accountsEmpty: 'Please select at least one account for the budget.',
  deleteConfirm: 'Are you sure about deleting this budget?',
  created: 'The budget has been created.',
  updated: 'The budget has been updated.',
  deleted: 'The budget has been deleted.',
};
