/**
 * BOOKS' REPORTS — the catalogue and the data behind every report.
 *
 * The catalogue: zohobooks_web serves the folder list from the server
 * (`reportsMeta.report_folders`), so the client code has no fixed list. This is
 * the one a Books India org with inventory sees, rebuilt from Books' own fixture
 * (mirage/fixtures/report-folders.js, every name verbatim) filtered to what
 * the user's org shows — "All Reports 123", the folders in the user's
 * screenshot order (Business Overview, Sales, Inventory, Advanced Inventory,
 * Inventory Valuation, Location, Receivables, Retention, Payments Received…).
 *
 * The data: the reference org "Meedium" (the user's Books screenshots) has two
 * transactions — an expense of 10,000.00 to Other Expenses paid through Petty
 * Cash, and invoice INV-000001 for 11,000.00 of Sales plus 122.00 of tax, still
 * unpaid. Every financial report is COMPUTED from these two, under the chosen
 * date range and basis, so the filters really change the numbers: on Cash
 * basis the unpaid invoice drops out of Profit and Loss, exactly as in Books.
 */

export interface ReportFolder {
  id: string;
  name: string;
}

export type ReportKind = 'pnl' | 'balance' | 'cashflow' | 'table';

export interface ReportDef {
  id: string;
  name: string;
  folder: string;
  kind: ReportKind;
  /** Balance-sheet-like reports read "As of" a single date. */
  asOf?: boolean;
  /** Shows the Report Basis (Accrual / Cash) filter. */
  basis?: boolean;
  /** Has a Chart View tab. */
  chart?: boolean;
  /** Table reports: the column headers, verbatim. */
  columns?: string[];
}

export const REPORT_FOLDERS: ReportFolder[] = [
  { id: 'business_overview', name: 'Business Overview' },
  { id: 'sales', name: 'Sales' },
  { id: 'inventory', name: 'Inventory' },
  { id: 'advanced_inventory', name: 'Advanced Inventory' },
  { id: 'inventory_valuation', name: 'Inventory Valuation' },
  { id: 'location', name: 'Location' },
  { id: 'receivables', name: 'Receivables' },
  { id: 'retention', name: 'Retention' },
  { id: 'payments_received', name: 'Payments Received' },
  { id: 'recurring_invoices', name: 'Recurring Invoices' },
  { id: 'payables', name: 'Payables' },
  { id: 'purchases_and_expenses', name: 'Purchases and Expenses' },
  { id: 'taxes', name: 'Taxes' },
  { id: 'banking', name: 'Banking' },
  { id: 'projects_and_timesheet', name: 'Projects and Timesheet' },
  { id: 'fixed_asset', name: 'Fixed Asset' },
  { id: 'accountant', name: 'Accountant' },
  { id: 'budgets', name: 'Budgets' },
  { id: 'currency', name: 'Currency' },
  { id: 'activity', name: 'Activity' },
  { id: 'automation', name: 'Automation' },
];

/*  Column sets Books uses, by report family.  */
const C = {
  salesBy: ['Name', 'Invoice Count', 'Sales', 'Sales With Tax'],
  itemSales: ['Item Name', 'SKU', 'Quantity Sold', 'Amount', 'Average Price'],
  aging: ['Customer Name', 'Current', '1-15 Days', '16-30 Days', '31-45 Days', '> 45 Days', 'Total', 'Total (FCY)'],
  agingDetails: ['Date', 'Transaction#', 'Type', 'Status', 'Customer Name', 'Age', 'Amount', 'Balance Due'],
  apAging: ['Vendor Name', 'Current', '1-15 Days', '16-30 Days', '31-45 Days', '> 45 Days', 'Total', 'Total (FCY)'],
  invoiceDetails: ['Status', 'Invoice Date', 'Due Date', 'Invoice#', 'Order Number', 'Customer Name', 'Total', 'Balance'],
  inventory: ['Item Name', 'SKU', 'Quantity Ordered', 'Quantity In', 'Quantity Out', 'Stock On Hand', 'Committed Stock', 'Available for Sale'],
  valuation: ['Item Name', 'SKU', 'Stock On Hand', 'Inventory Asset Value'],
  expenses: ['Date', 'Expense Account', 'Reference#', 'Vendor Name', 'Paid Through', 'Customer Name', 'Status', 'Amount'],
  byCategory: ['Category Name', 'Expense Count', 'Amount', 'Amount with Tax'],
  payments: ['Payment Number', 'Date', 'Reference Number', 'Customer Name', 'Payment Mode', 'Notes', 'Invoice#', 'Deposit To', 'Amount', 'Unused Amount'],
  paymentsMade: ['Payment Number', 'Date', 'Reference Number', 'Vendor Name', 'Payment Mode', 'Notes', 'Bill#', 'Paid Through', 'Amount', 'Unused Amount'],
  tax: ['Tax Name', 'Tax Percentage', 'Taxable Amount', 'Tax Amount'],
  ledger: ['Account', 'Account Code', 'Debit', 'Credit', 'Balance'],
  accountTxns: ['Date', 'Account', 'Transaction Details', 'Transaction Type', 'Transaction#', 'Reference#', 'Debit', 'Credit', 'Amount'],
  trial: ['Account', 'Account Code', 'Net Debit', 'Net Credit'],
  projects: ['Project Name', 'Customer Name', 'Status', 'Logged Hours', 'Billed Hours', 'Unbilled Hours'],
  activity: ['Date', 'Activity', 'Description', 'User'],
  workflow: ['Rule Name', 'Module', 'Scheduled Time', 'Status'],
  summary: ['Name', 'Count', 'Amount'],
};

const pnl = (id: string, name: string): ReportDef => ({ id, name, folder: 'business_overview', kind: 'pnl', basis: true, chart: true });
const t = (id: string, name: string, folder: string, columns: string[], extra: Partial<ReportDef> = {}): ReportDef => ({ id, name, folder, kind: 'table', columns, ...extra });

export const REPORTS: ReportDef[] = [
  /* Business Overview (11) */
  pnl('profit_and_loss', 'Profit and Loss'),
  pnl('schedule_profit_and_loss', 'Profit and Loss (Schedule III)'),
  pnl('horizontal_profit_and_loss', 'Horizontal Profit and Loss'),
  { id: 'cash_flow', name: 'Cash Flow Statement', folder: 'business_overview', kind: 'cashflow', basis: true, chart: true },
  { id: 'balance_sheet', name: 'Balance Sheet', folder: 'business_overview', kind: 'balance', asOf: true, basis: true, chart: true },
  { id: 'horizontal_balance_sheet', name: 'Horizontal Balance Sheet', folder: 'business_overview', kind: 'balance', asOf: true, basis: true },
  { id: 'schedule_balance_sheet', name: 'Balance Sheet (Schedule III)', folder: 'business_overview', kind: 'balance', asOf: true, basis: true },
  t('ratio_analysis', 'Business Performance Ratios', 'business_overview', ['Ratio', 'Formula', 'Value']),
  t('cash_book_summary', 'Cash Book Summary', 'business_overview', ['Date', 'Account', 'Opening Balance', 'Receipts', 'Payments', 'Closing Balance']),
  t('cash_flow_forecast', 'Cash Flow Forecasting', 'business_overview', ['Month', 'Opening Balance', 'Incoming', 'Outgoing', 'Closing Balance']),
  t('movement_of_equity', 'Movement of Equity', 'business_overview', ['Account', 'Opening Balance', 'Additions', 'Deductions', 'Closing Balance']),

  /* Sales (6) */
  t('sales_by_customer', 'Sales by Customer', 'sales', C.salesBy, { chart: true }),
  t('sales_by_item', 'Sales by Item', 'sales', C.itemSales, { chart: true }),
  t('order_fulfillment_by_item', 'Order Fulfillment By Item', 'sales', ['Item Name', 'Quantity Ordered', 'Quantity Packed', 'Quantity Shipped', 'Quantity Delivered']),
  t('sales_return_history', 'Sales Return History', 'sales', ['Date', 'RMA#', 'Sales Order#', 'Customer Name', 'Item Name', 'Quantity Returned', 'Status']),
  t('sales_by_sales_person', 'Sales by Sales Person', 'sales', ['Name', 'Invoice Count', 'Invoice Sales', 'Credit Note Count', 'Credit Note Sales', 'Total Sales', 'Total Sales With Tax']),
  t('sales_summary', 'Sales Summary', 'sales', ['Date', 'Invoice Count', 'Total Sales', 'Total Sales With Tax', 'Total Tax Amount']),

  /* Inventory (9) */
  t('inventory_summary', 'Inventory Summary', 'inventory', C.inventory),
  t('committed_stock_details', 'Committed Stock Details', 'inventory', ['Item Name', 'Sales Order#', 'Date', 'Customer Name', 'Quantity Ordered', 'Quantity Committed']),
  t('stock_summary_report', 'Stock Summary Report', 'inventory', ['Item Name', 'SKU', 'Opening Stock', 'Quantity In', 'Quantity Out', 'Closing Stock']),
  t('inventory_aging_summary', 'Inventory Aging Summary', 'inventory', ['Item Name', 'SKU', '1-90 Days', '91-180 Days', '181-365 Days', '> 365 Days', 'Total']),
  t('abc_classification', 'ABC classification', 'inventory', ['Item Name', 'SKU', 'Sales Value', 'Cumulative %', 'Class']),
  t('inventory_adjustment_summary', 'Inventory Adjustment Summary', 'inventory', ['Item Name', 'SKU', 'Quantity Adjusted', 'Value Adjusted']),
  t('adjustment_details', 'Adjustment Details', 'inventory', ['Date', 'Reference#', 'Reason', 'Item Name', 'Quantity Adjusted', 'Value Adjusted']),
  t('stock_counts', 'Stock Counts', 'inventory', ['Count#', 'Date', 'Warehouse', 'Status', 'Items Counted']),
  t('items_to_replenish', 'Items to Replenish', 'inventory', ['Item Name', 'SKU', 'Stock On Hand', 'Reorder Level', 'Quantity to Order']),

  /* Advanced Inventory (4) */
  t('batch_details', 'Batch Details Report', 'advanced_inventory', ['Item Name', 'Batch#', 'Manufactured Date', 'Expiry Date', 'Quantity In', 'Quantity Out', 'Quantity Available']),
  t('serial_number_details', 'Serial Number Details', 'advanced_inventory', ['Item Name', 'Serial Number', 'Status', 'Warehouse', 'Transaction#']),
  t('bin_location_details', 'Bin Location Details Report', 'advanced_inventory', ['Bin Location', 'Item Name', 'Quantity In', 'Quantity Out', 'Stock On Hand']),
  t('missing_tracking_details', 'Missing Advanced Inventory Tracking Details', 'advanced_inventory', ['Date', 'Transaction#', 'Item Name', 'Quantity', 'Missing Details']),

  /* Inventory Valuation (4) */
  t('inventory_valuation_summary', 'Inventory Valuation Summary', 'inventory_valuation', C.valuation),
  t('fifo_cost_lot_tracking', 'FIFO Cost Lot Tracking', 'inventory_valuation', ['Date', 'Transaction#', 'Item Name', 'Quantity', 'Unit Cost', 'Lot Value']),
  t('weighted_average_cost', 'Weighted Average Cost (Moving Average) Summary', 'inventory_valuation', ['Item Name', 'SKU', 'Stock On Hand', 'Average Cost', 'Inventory Asset Value']),
  t('landed_cost_summary', 'Landed Cost Summary', 'inventory_valuation', ['Bill#', 'Date', 'Vendor Name', 'Landed Cost', 'Allocated To']),

  /* Location (3) */
  t('location_report', 'Location Report', 'location', ['Location Name', 'Stock On Hand', 'Committed Stock', 'Available for Sale']),
  t('warehouse_report', 'Warehouse Report', 'location', ['Warehouse Name', 'Item Name', 'Stock On Hand', 'Committed Stock', 'Available for Sale']),
  t('transfer_order_report', 'Transfer Order Report', 'location', ['Date', 'Transfer Order#', 'Source', 'Destination', 'Status', 'Quantity Transferred']),

  /* Receivables (14) */
  t('ar_aging_summary', 'AR Aging Summary', 'receivables', C.aging, { asOf: true, chart: true }),
  t('ar_aging_details', 'AR Aging Details', 'receivables', C.agingDetails, { asOf: true }),
  t('invoice_details', 'Invoice Details', 'receivables', C.invoiceDetails),
  t('retainer_invoice_details', 'Retainer Invoice Details', 'receivables', ['Status', 'Date', 'Retainer Invoice#', 'Customer Name', 'Total', 'Balance']),
  t('sales_order_details', 'Sales Order Details', 'receivables', ['Status', 'Sales Order Date', 'Sales Order#', 'Customer Name', 'Total']),
  t('delivery_challan_details', 'Delivery Challan Details', 'receivables', ['Status', 'Date', 'Delivery Challan#', 'Customer Name', 'Challan Type', 'Total']),
  t('estimate_details', 'Estimate Details', 'receivables', ['Status', 'Estimate Date', 'Estimate#', 'Customer Name', 'Total']),
  t('bad_debts', 'Bad Debts', 'receivables', ['Date', 'Invoice#', 'Customer Name', 'Amount Written Off']),
  t('bank_charges', 'Bank Charges', 'receivables', ['Date', 'Payment#', 'Customer Name', 'Bank Charges']),
  t('customer_balance_summary', 'Customer Balance Summary', 'receivables', ['Customer Name', 'Invoiced Amount', 'Amount Received', 'Closing Balance'], { asOf: true }),
  t('receivable_summary', 'Receivable Summary', 'receivables', ['Customer Name', 'Date', 'Transaction#', 'Reference#', 'Status', 'Transaction Type', 'Total (BCY)', 'Balance (BCY)']),
  t('receivable_details', 'Receivable Details', 'receivables', ['Customer Name', 'Date', 'Transaction#', 'Type', 'Status', 'Item Name', 'Quantity', 'Item Price (BCY)', 'Total (BCY)']),
  t('progress_invoice_summary', 'Progress Invoice Summary', 'receivables', ['Project Name', 'Customer Name', 'Contract Value', 'Invoiced Amount', 'Balance']),
  t('sales_orders_by_item', 'Sales Orders by Item', 'receivables', ['Item Name', 'Quantity Ordered', 'Amount']),

  /* Retention (3) */
  t('customer_retention', 'Subscription Retention Cohort', 'retention', ['Cohort', 'Customers', 'Month 1', 'Month 2', 'Month 3']),
  t('revenue_retention_cohort', 'Revenue Retention Cohort', 'retention', ['Cohort', 'Revenue', 'Month 1', 'Month 2', 'Month 3']),
  t('net_revenue_retention_rate', 'Net Revenue Retention Rate', 'retention', ['Month', 'Starting Revenue', 'Expansion', 'Contraction', 'Churn', 'Net Revenue Retention']),

  /* Payments Received (5) */
  t('payments_received', 'Payments Received', 'payments_received', C.payments),
  t('time_to_get_paid', 'Time to Get Paid', 'payments_received', ['Customer Name', '0 - 15 Days', '16 - 30 Days', '31 - 45 Days', '> 45 Days']),
  t('credit_note_details', 'Credit Note Details', 'payments_received', ['Status', 'Credit Date', 'Credit Note#', 'Customer Name', 'Credit Note Amount', 'Balance Amount']),
  t('refund_history', 'Refund History', 'payments_received', ['Date', 'Refund#', 'Customer Name', 'Payment Mode', 'Amount']),
  t('payment_method_summary', 'Payment Method Summary', 'payments_received', ['Payment Mode', 'Payment Count', 'Amount']),

  /* Recurring Invoices (1) */
  t('recurring_invoice_details', 'Recurring Invoice Details', 'recurring_invoices', ['Profile Name', 'Customer Name', 'Frequency', 'Last Invoice Date', 'Next Invoice Date', 'Status', 'Amount']),

  /* Payables (11) */
  t('vendor_balance_summary', 'Vendor Balance Summary', 'payables', ['Vendor Name', 'Billed Amount', 'Amount Paid', 'Closing Balance'], { asOf: true }),
  t('ap_aging_summary', 'AP Aging Summary', 'payables', C.apAging, { asOf: true }),
  t('ap_aging_details', 'AP Aging Details', 'payables', ['Date', 'Transaction#', 'Type', 'Status', 'Vendor Name', 'Age', 'Amount', 'Balance Due'], { asOf: true }),
  t('bill_details', 'Bill Details', 'payables', ['Status', 'Bill Date', 'Due Date', 'Bill#', 'Vendor Name', 'Total', 'Balance']),
  t('vendor_credit_details', 'Vendor Credit Details', 'payables', ['Status', 'Date', 'Vendor Credit#', 'Vendor Name', 'Amount', 'Balance']),
  t('payments_made', 'Payments Made', 'payables', C.paymentsMade),
  t('payables_refund_history', 'Refund History', 'payables', ['Date', 'Refund#', 'Vendor Name', 'Payment Mode', 'Amount']),
  t('purchase_order_details', 'Purchase Order Details', 'payables', ['Status', 'Date', 'Purchase Order#', 'Vendor Name', 'Total']),
  t('purchase_orders_by_vendor', 'Purchase Orders by Vendor', 'payables', ['Vendor Name', 'Purchase Order Count', 'Amount']),
  t('payable_summary', 'Payable Summary', 'payables', ['Vendor Name', 'Date', 'Transaction#', 'Reference#', 'Status', 'Transaction Type', 'Total (BCY)', 'Balance (BCY)']),
  t('payable_details', 'Payable Details', 'payables', ['Vendor Name', 'Date', 'Transaction#', 'Type', 'Status', 'Item Name', 'Quantity', 'Item Price (BCY)', 'Total (BCY)']),

  /* Purchases and Expenses (11) */
  t('purchases_by_vendor', 'Purchases by Vendor', 'purchases_and_expenses', ['Vendor Name', 'Bill Count', 'Amount', 'Amount with Tax']),
  t('purchases_by_item', 'Purchases by Item', 'purchases_and_expenses', ['Item Name', 'Quantity Purchased', 'Amount', 'Average Price']),
  t('receive_history', 'Receive History', 'purchases_and_expenses', ['Date', 'Receive#', 'Purchase Order#', 'Vendor Name', 'Quantity Received']),
  t('receive_history_by_item', 'Receive History By Item', 'purchases_and_expenses', ['Item Name', 'Quantity Ordered', 'Quantity Received']),
  t('expense_details', 'Expense Details', 'purchases_and_expenses', C.expenses),
  t('expenses_by_category', 'Expenses by Category', 'purchases_and_expenses', C.byCategory, { chart: true }),
  t('expenses_by_customer', 'Expenses by Customer', 'purchases_and_expenses', ['Customer Name', 'Expense Count', 'Amount', 'Amount with Tax']),
  t('expenses_by_project', 'Expenses by Project', 'purchases_and_expenses', ['Project Name', 'Expense Count', 'Amount', 'Amount with Tax']),
  t('expenses_by_employee', 'Expenses by Employee', 'purchases_and_expenses', ['Employee Name', 'Expense Count', 'Amount', 'Amount with Tax']),
  t('billable_expense_details', 'Billable Expense Details', 'purchases_and_expenses', C.expenses),
  t('purchase_request_details', 'Purchase Request Details', 'purchases_and_expenses', ['Date', 'Purchase Request#', 'Requested By', 'Status', 'Total']),

  /* Taxes (10) */
  t('tax_summary', 'Tax Summary', 'taxes', C.tax),
  t('gstr_3b_summary', 'GSTR-3B Summary', 'taxes', ['Description', 'Taxable Value', 'Integrated Tax', 'Central Tax', 'State/UT Tax', 'Cess']),
  t('outward_supplies', 'Summary of Outward Supplies', 'taxes', ['Section', 'Description', 'Taxable Amount', 'Tax Amount', 'Total']),
  t('inward_supplies', 'Summary of Inward Supplies', 'taxes', ['Section', 'Description', 'Taxable Amount', 'Tax Amount', 'Total']),
  t('gstr_9', 'Annual Summary (GSTR-9)', 'taxes', ['Pt.', 'Details', 'Taxable Value', 'Central Tax', 'State Tax/UT Tax', 'Integrated Tax', 'Cess']),
  t('tds_summary', 'TDS Summary', 'taxes', ['TDS Section', 'Tax Name', 'Payable Amount', 'TDS Deducted']),
  t('tds_receivable_summary', 'TDS Receivable Summary', 'taxes', ['Customer Name', 'Invoice Amount', 'TDS Amount']),
  t('tcs_payable_summary', 'TCS Payable Summary (Form No. 27EQ)', 'taxes', ['Nature of Collection', 'Tax Name', 'Amount', 'TCS Collected']),
  t('reverse_charge_summary', 'Reverse Charge Summary', 'taxes', ['Vendor Name', 'Bill#', 'Taxable Amount', 'Tax Amount']),
  t('self_invoice_summary', 'Self Invoice Summary', 'taxes', ['Date', 'Self Invoice#', 'Vendor Name', 'Taxable Amount', 'Tax Amount']),

  /* Banking (1) */
  t('reconciliation_status', 'Reconciliation Status', 'banking', ['Account Name', 'Last Reconciled On', 'Closing Balance', 'Status']),

  /* Projects and Timesheet (8) */
  t('timesheet_details', 'Timesheet Details', 'projects_and_timesheet', ['Date', 'Project Name', 'Task Name', 'Staff', 'Logged Hours', 'Billing Status']),
  t('timesheet_profitability', 'Timesheet Profitability Summary', 'projects_and_timesheet', ['Project Name', 'Logged Hours', 'Billable Amount', 'Cost', 'Profit']),
  t('project_summary', 'Project Summary', 'projects_and_timesheet', C.projects),
  t('project_details', 'Project Details', 'projects_and_timesheet', ['Project Name', 'Task Name', 'Staff', 'Logged Hours', 'Billed Hours']),
  t('projects_cost_summary', 'Projects Cost Summary', 'projects_and_timesheet', ['Project Name', 'Customer Name', 'Labour Cost', 'Expense Cost', 'Total Cost']),
  t('projects_revenue_summary', 'Projects Revenue Summary', 'projects_and_timesheet', ['Project Name', 'Customer Name', 'Invoiced Amount', 'Unbilled Amount', 'Total Revenue']),
  t('projects_performance_summary', 'Projects Performance Summary', 'projects_and_timesheet', ['Project Name', 'Budgeted Hours', 'Logged Hours', 'Budgeted Cost', 'Actual Cost']),
  t('project_profitability_summary', 'Project Profitability Summary', 'projects_and_timesheet', ['Project Name', 'Revenue', 'Cost', 'Profit', 'Profit Margin']),

  /* Fixed Asset (1) */
  t('fixed_asset_register', 'Fixed Asset Register', 'fixed_asset', ['Asset Name', 'Asset Number', 'Purchase Date', 'Purchase Value', 'Accumulated Depreciation', 'Net Book Value']),

  /* Accountant (8) */
  t('account_transactions', 'Account Transactions', 'accountant', C.accountTxns),
  t('account_type_summary', 'Account Type Summary', 'accountant', ['Account Type', 'Debit', 'Credit']),
  t('account_type_transactions', 'Account Type Transactions', 'accountant', C.accountTxns),
  t('day_book', 'Day Book', 'accountant', ['Date', 'Account', 'Transaction Details', 'Transaction Type', 'Transaction#', 'Debit', 'Credit']),
  t('general_ledger', 'General Ledger', 'accountant', C.ledger),
  t('detailed_general_ledger', 'Detailed General Ledger', 'accountant', C.accountTxns),
  t('journal_report', 'Journal Report', 'accountant', ['Date', 'Transaction Type', 'Transaction#', 'Account', 'Debit', 'Credit']),
  t('trial_balance', 'Trial Balance', 'accountant', C.trial, { asOf: true, basis: true }),

  /* Budgets (1) */
  t('budget_vs_actuals', 'Budget Vs Actuals', 'budgets', ['Account', 'Actual', 'Budget', 'Over Budget', '% of Budget']),

  /* Currency (2) */
  t('realized_gain_loss', 'Realized Gain or Loss', 'currency', ['Date', 'Transaction#', 'Customer/Vendor', 'Currency', 'Gain/Loss']),
  t('unrealized_gain_loss', 'Unrealized Gain or Loss', 'currency', ['Date', 'Transaction#', 'Customer/Vendor', 'Currency', 'Gain/Loss'], { asOf: true }),

  /* Activity (7) */
  t('system_mails', 'System Mails', 'activity', ['Date', 'To', 'Subject', 'Type', 'Status']),
  t('sms_notifications', 'SMS Notifications', 'activity', ['Date', 'Mobile Number', 'Message', 'Status']),
  t('whatsapp_notifications', 'WhatsApp Notifications', 'activity', ['Date', 'Mobile Number', 'Template', 'Status']),
  t('activity_logs', 'Activity Logs', 'activity', C.activity),
  t('exception_report', 'Exception Report', 'activity', ['Date', 'Exception', 'Transaction#', 'User']),
  t('portal_activities', 'Portal Activities', 'activity', ['Date', 'Contact Name', 'Activity', 'Description']),
  t('api_usage', 'API Usage', 'activity', ['Date', 'API Calls', 'Limit', 'Usage %']),

  /* Automation (3) */
  t('scheduled_date_rules', 'Scheduled Date Based Workflow Rules', 'automation', C.workflow),
  t('scheduled_time_actions', 'Scheduled Time Based Workflow Actions', 'automation', C.workflow),
  t('workflow_logs', 'Workflow Execution Logs', 'automation', ['Date', 'Rule Name', 'Module', 'Action', 'Status']),
];

/** When the user last opened a report — Books' "Last Visited" (the screenshot's one value). */
export const INITIAL_VISITS: Record<string, string> = {
  profit_and_loss: '07/08/2025 11:39 AM',
};

/* ── the org's data ──────────────────────────────────────────────────────── */

export const REPORT_ORG = 'Meedium';
/** "Today" for the date presets, and the fiscal year's first month (April). */
export const TODAY = new Date(2026, 11, 7);
export const FISCAL_START_MONTH = 3;

export interface Txn {
  id: string;
  date: string;          // ISO
  kind: 'invoice' | 'expense';
  number: string;
  party: string;
  account: string;       // the income / expense account
  amount: number;        // before tax
  tax: number;
  paid: boolean;
  due?: string;
  through?: string;      // the cash account for an expense
  item?: string;
}

export const TXNS: Txn[] = [
  { id: 'exp-1', date: '2026-04-10', kind: 'expense', number: 'EXP-00001', party: '', account: 'Other Expenses', amount: 10000, tax: 0, paid: true, through: 'Petty Cash' },
  { id: 'inv-1', date: '2026-10-15', kind: 'invoice', number: 'INV-000001', party: 'Kaveri Logistics', account: 'Sales', amount: 11000, tax: 122, paid: false, due: '2026-10-14', item: 'Consulting Services' },
];

/* ── dates ───────────────────────────────────────────────────────────────── */

export interface DateRange { from: Date; to: Date }

export const DATE_PRESETS = [
  'Today', 'This Week', 'This Month', 'This Quarter', 'This Year',
  'Yesterday', 'Previous Week', 'Previous Month', 'Previous Quarter', 'Previous Year', 'Custom',
] as const;
export type DatePreset = typeof DATE_PRESETS[number];

const d = (y: number, m: number, day: number) => new Date(y, m, day);
const endOfMonth = (y: number, m: number) => new Date(y, m + 1, 0);

/** Books' presets against TODAY, with an April fiscal year and Sunday weeks. */
export function presetRange(p: DatePreset, custom?: DateRange): DateRange {
  const y = TODAY.getFullYear();
  const m = TODAY.getMonth();
  const day = TODAY.getDate();
  const fyStart = m >= FISCAL_START_MONTH ? y : y - 1;
  const qIndex = Math.floor(((m - FISCAL_START_MONTH + 12) % 12) / 3);
  const qStartMonth = FISCAL_START_MONTH + qIndex * 3;
  const qStart = d(fyStart + Math.floor(qStartMonth / 12), qStartMonth % 12, 1);
  const weekStart = d(y, m, day - TODAY.getDay());
  switch (p) {
    case 'Today': return { from: TODAY, to: TODAY };
    case 'Yesterday': return { from: d(y, m, day - 1), to: d(y, m, day - 1) };
    case 'This Week': return { from: weekStart, to: d(y, m, day - TODAY.getDay() + 6) };
    case 'Previous Week': return { from: d(y, m, day - TODAY.getDay() - 7), to: d(y, m, day - TODAY.getDay() - 1) };
    case 'This Month': return { from: d(y, m, 1), to: endOfMonth(y, m) };
    case 'Previous Month': return { from: d(y, m - 1, 1), to: endOfMonth(y, m - 1) };
    case 'This Quarter': return { from: qStart, to: endOfMonth(qStart.getFullYear(), qStart.getMonth() + 2) };
    case 'Previous Quarter': {
      const s = d(qStart.getFullYear(), qStart.getMonth() - 3, 1);
      return { from: s, to: endOfMonth(s.getFullYear(), s.getMonth() + 2) };
    }
    case 'This Year': return { from: d(fyStart, FISCAL_START_MONTH, 1), to: endOfMonth(fyStart + 1, FISCAL_START_MONTH - 1) };
    case 'Previous Year': return { from: d(fyStart - 1, FISCAL_START_MONTH, 1), to: endOfMonth(fyStart, FISCAL_START_MONTH - 1) };
    case 'Custom': return custom ?? { from: d(fyStart, FISCAL_START_MONTH, 1), to: TODAY };
    default: return { from: TODAY, to: TODAY };
  }
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Books' dd/MM/yyyy. */
export const fmtDate = (x: Date) => `${pad(x.getDate())}/${pad(x.getMonth() + 1)}/${x.getFullYear()}`;
export const fmtISO = (iso: string) => fmtDate(new Date(`${iso}T00:00:00`));
const inRange = (iso: string, r: DateRange) => {
  const x = new Date(`${iso}T00:00:00`);
  return x >= r.from && x <= r.to;
};
const upTo = (iso: string, r: DateRange) => new Date(`${iso}T00:00:00`) <= r.to;

/** Books' report money: 11,000.00 (Indian grouping), negatives with a minus. */
export const money = (n: number) => {
  const s = Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `-${s}` : s;
};

/* ── the financial statements ────────────────────────────────────────────── */

export type Basis = 'Accrual' | 'Cash';

export type FinRow =
  | { kind: 'section'; label: string; depth?: number }
  | { kind: 'account'; label: string; code?: string; value: number; depth?: number }
  | { kind: 'total'; label: string; value: number; depth?: number }
  | { kind: 'grand'; label: string; value: number }
  | { kind: 'line'; label: string; value: number; depth?: number };

/*  On Cash basis an unpaid invoice is not income yet; an expense paid in cash is.  */
const counts = (x: Txn, basis: Basis) => basis === 'Accrual' || x.paid;

export function profitAndLoss(r: DateRange, basis: Basis): FinRow[] {
  const txns = TXNS.filter((x) => inRange(x.date, r) && counts(x, basis));
  const income = txns.filter((x) => x.kind === 'invoice').reduce((s, x) => s + x.amount, 0);
  const opex = txns.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0);
  const gross = income;
  const operating = gross - opex;
  const rows: FinRow[] = [{ kind: 'section', label: 'Operating Income' }];
  if (income) rows.push({ kind: 'account', label: 'Sales', value: income, depth: 1 });
  rows.push({ kind: 'total', label: 'Total for Operating Income', value: income });
  rows.push({ kind: 'section', label: 'Cost of Goods Sold' });
  rows.push({ kind: 'total', label: 'Total for Cost of Goods Sold', value: 0 });
  rows.push({ kind: 'grand', label: 'Gross Profit', value: gross });
  rows.push({ kind: 'section', label: 'Operating Expense' });
  if (opex) rows.push({ kind: 'account', label: 'Other Expenses', value: opex, depth: 1 });
  rows.push({ kind: 'total', label: 'Total for Operating Expense', value: opex });
  rows.push({ kind: 'grand', label: 'Operating Profit', value: operating });
  rows.push({ kind: 'section', label: 'Non Operating Income' });
  rows.push({ kind: 'total', label: 'Total for Non Operating Income', value: 0 });
  rows.push({ kind: 'section', label: 'Non Operating Expense' });
  rows.push({ kind: 'total', label: 'Total for Non Operating Expense', value: 0 });
  rows.push({ kind: 'grand', label: 'Net Profit/Loss', value: operating });
  return rows;
}

export function balanceSheet(r: DateRange, basis: Basis): FinRow[] {
  const txns = TXNS.filter((x) => upTo(x.date, r) && counts(x, basis));
  const receivable = txns.filter((x) => x.kind === 'invoice' && !x.paid).reduce((s, x) => s + x.amount + x.tax, 0);
  const pettyCash = -txns.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0);
  const tax = txns.filter((x) => x.kind === 'invoice').reduce((s, x) => s + x.tax, 0);
  const earnings = txns.filter((x) => x.kind === 'invoice').reduce((s, x) => s + x.amount, 0)
    - txns.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0);
  const current = receivable + pettyCash;
  return [
    { kind: 'section', label: 'Assets' },
    { kind: 'section', label: 'Current Assets', depth: 1 },
    { kind: 'section', label: 'Cash', depth: 2 },
    { kind: 'account', label: 'Petty Cash', value: pettyCash, depth: 3 },
    { kind: 'total', label: 'Total for Cash', value: pettyCash, depth: 2 },
    { kind: 'section', label: 'Accounts Receivable', depth: 2 },
    { kind: 'account', label: 'Accounts Receivable', value: receivable, depth: 3 },
    { kind: 'total', label: 'Total for Accounts Receivable', value: receivable, depth: 2 },
    { kind: 'total', label: 'Total for Current Assets', value: current, depth: 1 },
    { kind: 'grand', label: 'Total for Assets', value: current },
    { kind: 'section', label: 'Liabilities & Equities' },
    { kind: 'section', label: 'Liabilities', depth: 1 },
    { kind: 'section', label: 'Current Liabilities', depth: 2 },
    { kind: 'account', label: 'Output IGST', value: tax, depth: 3 },
    { kind: 'total', label: 'Total for Current Liabilities', value: tax, depth: 2 },
    { kind: 'total', label: 'Total for Liabilities', value: tax, depth: 1 },
    { kind: 'section', label: 'Equities', depth: 1 },
    { kind: 'account', label: 'Current Year Earnings', value: earnings, depth: 2 },
    { kind: 'total', label: 'Total for Equities', value: earnings, depth: 1 },
    { kind: 'grand', label: 'Total for Liabilities & Equities', value: tax + earnings },
  ];
}

export function cashFlow(r: DateRange, basis: Basis): FinRow[] {
  const txns = TXNS.filter((x) => inRange(x.date, r) && counts(x, basis));
  const income = txns.filter((x) => x.kind === 'invoice').reduce((s, x) => s + x.amount, 0);
  const expense = txns.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0);
  const receivable = -txns.filter((x) => x.kind === 'invoice' && !x.paid).reduce((s, x) => s + x.amount + x.tax, 0);
  const tax = txns.filter((x) => x.kind === 'invoice').reduce((s, x) => s + x.tax, 0);
  const net = income - expense;
  const operating = net + receivable + tax;
  const opening = -TXNS.filter((x) => x.kind === 'expense' && new Date(`${x.date}T00:00:00`) < r.from)
    .reduce((s, x) => s + x.amount, 0);
  return [
    { kind: 'line', label: 'Beginning Cash Balance', value: opening },
    { kind: 'section', label: 'Cash Flow from Operating Activities' },
    { kind: 'account', label: 'Net Income', value: net, depth: 1 },
    ...(receivable ? [{ kind: 'account' as const, label: 'Accounts Receivable', value: receivable, depth: 1 }] : []),
    ...(tax ? [{ kind: 'account' as const, label: 'Output IGST', value: tax, depth: 1 }] : []),
    { kind: 'total', label: 'Net cash provided by Operating Activities', value: operating },
    { kind: 'section', label: 'Cash Flow from Investing Activities' },
    { kind: 'total', label: 'Net cash provided by Investing Activities', value: 0 },
    { kind: 'section', label: 'Cash Flow from Financing Activities' },
    { kind: 'total', label: 'Net cash provided by Financing Activities', value: 0 },
    { kind: 'grand', label: 'Net Change in cash', value: operating },
    { kind: 'grand', label: 'Ending Cash Balance', value: opening + operating },
  ];
}

/* ── the table reports ───────────────────────────────────────────────────── */

export interface TableData {
  rows: string[][];
  total?: string[];
  /** Cells to render as links (column indexes). */
  links?: number[];
}

/** The rows a table report shows for this org under the range. Empty = Books' empty state. */
export function tableData(id: string, r: DateRange, basis: Basis): TableData {
  const inv = TXNS.filter((x) => x.kind === 'invoice' && inRange(x.date, r) && counts(x, basis));
  const exp = TXNS.filter((x) => x.kind === 'expense' && inRange(x.date, r));
  const invAsOf = TXNS.filter((x) => x.kind === 'invoice' && upTo(x.date, r) && !x.paid);
  const sales = inv.reduce((s, x) => s + x.amount, 0);
  const withTax = inv.reduce((s, x) => s + x.amount + x.tax, 0);
  const expAmt = exp.reduce((s, x) => s + x.amount, 0);
  const due = invAsOf.reduce((s, x) => s + x.amount + x.tax, 0);
  const age = (x: Txn) => Math.max(0, Math.round((r.to.getTime() - new Date(`${x.due}T00:00:00`).getTime()) / 86400000));
  const bucket = (days: number) => (days <= 0 ? 0 : days <= 15 ? 1 : days <= 30 ? 2 : days <= 45 ? 3 : 4);
  switch (id) {
    case 'sales_by_customer':
      return inv.length ? { rows: inv.map((x) => [x.party, '1', money(x.amount), money(x.amount + x.tax)]), total: ['Total', String(inv.length), money(sales), money(withTax)], links: [0] } : { rows: [] };
    case 'sales_summary':
      return inv.length ? { rows: inv.map((x) => [fmtISO(x.date), '1', money(x.amount), money(x.amount + x.tax), money(x.tax)]), total: ['Total', String(inv.length), money(sales), money(withTax), money(withTax - sales)] } : { rows: [] };
    case 'sales_by_item':
      return inv.length ? { rows: inv.map((x) => [x.item ?? '', '', '1.00', money(x.amount), money(x.amount)]), total: ['Total', '', '1.00', money(sales), ''], links: [0] } : { rows: [] };
    case 'ar_aging_summary': {
      if (!invAsOf.length) return { rows: [] };
      const cells = [0, 0, 0, 0, 0];
      invAsOf.forEach((x) => { cells[bucket(age(x))] += x.amount + x.tax; });
      const row = [invAsOf[0].party, ...cells.map(money), money(due), `₹${money(due)}`];
      return { rows: [row], total: ['Total', ...cells.map(money), money(due), `₹${money(due)}`], links: [0] };
    }
    case 'ar_aging_details':
      return invAsOf.length ? { rows: invAsOf.map((x) => [fmtISO(x.date), x.number, 'Invoice', 'Overdue', x.party, `${age(x)} Days`, money(x.amount + x.tax), money(x.amount + x.tax)]), links: [1] } : { rows: [] };
    case 'invoice_details':
      return inv.length ? { rows: inv.map((x) => ['Overdue', fmtISO(x.date), fmtISO(x.due ?? x.date), x.number, '', x.party, money(x.amount + x.tax), money(x.paid ? 0 : x.amount + x.tax)]), total: ['Total', '', '', '', '', '', money(withTax), money(withTax)], links: [3] } : { rows: [] };
    case 'customer_balance_summary':
      return invAsOf.length ? { rows: invAsOf.map((x) => [x.party, money(x.amount + x.tax), money(0), money(x.amount + x.tax)]), total: ['Total', money(due), money(0), money(due)], links: [0] } : { rows: [] };
    case 'receivable_summary':
      return invAsOf.length ? { rows: invAsOf.map((x) => [x.party, fmtISO(x.date), x.number, '', 'Overdue', 'Invoice', money(x.amount + x.tax), money(x.amount + x.tax)]), links: [2] } : { rows: [] };
    case 'receivable_details':
      return invAsOf.length ? { rows: invAsOf.map((x) => [x.party, fmtISO(x.date), x.number, 'Invoice', 'Overdue', x.item ?? '', '1.00', money(x.amount), money(x.amount + x.tax)]), links: [2] } : { rows: [] };
    case 'time_to_get_paid':
      return { rows: [] };
    case 'expense_details':
      return exp.length ? { rows: exp.map((x) => [fmtISO(x.date), x.account, '', '', x.through ?? '', '', 'Non-Billable', money(x.amount)]), total: ['Total', '', '', '', '', '', '', money(expAmt)], links: [1] } : { rows: [] };
    case 'expenses_by_category':
      return exp.length ? { rows: [['Other Expenses', String(exp.length), money(expAmt), money(expAmt)]], total: ['Total', String(exp.length), money(expAmt), money(expAmt)], links: [0] } : { rows: [] };
    case 'tax_summary':
      return inv.length ? { rows: [['IGST', '1.11', money(sales), money(withTax - sales)]], total: ['Total', '', money(sales), money(withTax - sales)] } : { rows: [] };
    case 'trial_balance': {
      const all = TXNS.filter((x) => upTo(x.date, r) && counts(x, basis));
      const s = all.filter((x) => x.kind === 'invoice').reduce((a, x) => a + x.amount, 0);
      const tx = all.filter((x) => x.kind === 'invoice').reduce((a, x) => a + x.tax, 0);
      const ex = all.filter((x) => x.kind === 'expense').reduce((a, x) => a + x.amount, 0);
      if (!s && !ex) return { rows: [] };
      const rows = [
        ...(s ? [['Accounts Receivable', '', money(s + tx), '']] : []),
        ...(ex ? [['Petty Cash', '', '', money(ex)]] : []),
        ...(tx ? [['Output IGST', '', '', money(tx)]] : []),
        ...(s ? [['Sales', '', '', money(s)]] : []),
        ...(ex ? [['Other Expenses', '', money(ex), '']] : []),
      ];
      return { rows, total: ['Total', '', money(s + tx + ex), money(ex + tx + s)], links: [0] };
    }
    case 'general_ledger': {
      const all = TXNS.filter((x) => inRange(x.date, r) && counts(x, basis));
      if (!all.length) return { rows: [] };
      const rows: string[][] = [];
      all.forEach((x) => {
        if (x.kind === 'invoice') {
          rows.push(['Accounts Receivable', '', money(x.amount + x.tax), money(0), money(x.amount + x.tax)]);
          rows.push(['Output IGST', '', money(0), money(x.tax), money(-x.tax)]);
          rows.push(['Sales', '', money(0), money(x.amount), money(-x.amount)]);
        } else {
          rows.push(['Other Expenses', '', money(x.amount), money(0), money(x.amount)]);
          rows.push([x.through ?? 'Petty Cash', '', money(0), money(x.amount), money(-x.amount)]);
        }
      });
      return { rows, links: [0] };
    }
    case 'account_transactions':
    case 'detailed_general_ledger':
    case 'account_type_transactions': {
      const all = TXNS.filter((x) => inRange(x.date, r) && counts(x, basis));
      if (!all.length) return { rows: [] };
      const rows: string[][] = [];
      all.forEach((x) => {
        if (x.kind === 'invoice') {
          rows.push([fmtISO(x.date), 'Accounts Receivable', x.party, 'Invoice', x.number, '', money(x.amount + x.tax), '', money(x.amount + x.tax)]);
          rows.push([fmtISO(x.date), 'Sales', x.party, 'Invoice', x.number, '', '', money(x.amount), money(-x.amount)]);
        } else {
          rows.push([fmtISO(x.date), 'Other Expenses', '', 'Expense', '', '', money(x.amount), '', money(x.amount)]);
          rows.push([fmtISO(x.date), x.through ?? '', '', 'Expense', '', '', '', money(x.amount), money(-x.amount)]);
        }
      });
      return { rows, links: [4] };
    }
    case 'day_book':
    case 'journal_report': {
      const all = TXNS.filter((x) => inRange(x.date, r) && counts(x, basis));
      if (!all.length) return { rows: [] };
      const rows: string[][] = [];
      all.forEach((x) => {
        if (id === 'day_book') {
          rows.push([fmtISO(x.date), x.kind === 'invoice' ? 'Accounts Receivable' : 'Other Expenses', x.party, x.kind === 'invoice' ? 'Invoice' : 'Expense', x.number, money(x.amount + x.tax), '']);
        } else {
          rows.push([fmtISO(x.date), x.kind === 'invoice' ? 'Invoice' : 'Expense', x.number, x.kind === 'invoice' ? 'Accounts Receivable' : 'Other Expenses', money(x.amount + x.tax), '']);
          rows.push(['', '', '', x.kind === 'invoice' ? 'Sales' : (x.through ?? ''), '', money(x.amount + x.tax)]);
        }
      });
      return { rows, links: [2] };
    }
    case 'account_type_summary': {
      const all = TXNS.filter((x) => inRange(x.date, r) && counts(x, basis));
      if (!all.length) return { rows: [] };
      const s = all.filter((x) => x.kind === 'invoice').reduce((a, x) => a + x.amount, 0);
      const tx = all.filter((x) => x.kind === 'invoice').reduce((a, x) => a + x.tax, 0);
      const ex = all.filter((x) => x.kind === 'expense').reduce((a, x) => a + x.amount, 0);
      return { rows: [
        ['Accounts Receivable', money(s + tx), ''], ['Cash', '', money(ex)], ['Other Current Liability', '', money(tx)],
        ['Income', '', money(s)], ['Expense', money(ex), ''],
      ].filter((row) => row[1] || row[2]) };
    }
    case 'activity_logs':
      return { rows: [
        ['07/12/2026 11:39 AM', 'Invoice', 'Invoice INV-000001 viewed', 'Jenner'],
        ['15/10/2026 10:12 AM', 'Invoice', 'Invoice INV-000001 created for ₹11,122.00', 'Jenner'],
        ['10/04/2026 04:05 PM', 'Expense', 'Expense created for ₹10,000.00', 'Jenner'],
      ] };
    default:
      return { rows: [] };
  }
}

/** Chart View's choices for a report: the axes Books offers and the default pair. */
export const PNL_CHART = {
  x: ['Project', 'Month', 'Quarter', 'Location'],
  y: ['Operating Income', 'Cost of Goods Sold', 'Gross Profit', 'Operating Expense', 'Operating Profit', 'Net Profit/Loss'],
  defaultX: 'Project',
  defaultY: 'Cost of Goods Sold',
};

/** One bar per x bucket for the chosen measure, from the org's transactions. */
export function pnlSeries(x: string, y: string, r: DateRange, basis: Basis): { label: string; value: number }[] {
  const txns = TXNS.filter((t0) => inRange(t0.date, r) && counts(t0, basis));
  const measure = (list: Txn[]) => {
    const inc = list.filter((t0) => t0.kind === 'invoice').reduce((s, t0) => s + t0.amount, 0);
    const exp = list.filter((t0) => t0.kind === 'expense').reduce((s, t0) => s + t0.amount, 0);
    switch (y) {
      case 'Operating Income':
      case 'Gross Profit': return inc;  // no cost of goods sold, so gross profit is the income
      case 'Cost of Goods Sold': return 0;
      case 'Operating Expense': return exp;
      default: return inc - exp;
    }
  };
  if (x === 'Project' || x === 'Location') return [];  // this org tags nothing to a project or location
  const buckets: { label: string; list: Txn[] }[] = [];
  const cur = new Date(r.from.getFullYear(), r.from.getMonth(), 1);
  const step = x === 'Quarter' ? 3 : 1;
  while (cur <= r.to) {
    const s = new Date(cur);
    const e = new Date(cur.getFullYear(), cur.getMonth() + step, 0);
    const mon = s.toLocaleString('en-US', { month: 'short' });
    buckets.push({
      label: x === 'Quarter' ? `${mon} - ${e.toLocaleString('en-US', { month: 'short' })} ${e.getFullYear()}` : `${mon} ${s.getFullYear()}`,
      list: txns.filter((t0) => { const dd = new Date(`${t0.date}T00:00:00`); return dd >= s && dd <= e; }),
    });
    cur.setMonth(cur.getMonth() + step);
  }
  const out = buckets.map((b) => ({ label: b.label, value: measure(b.list) }));
  return out.every((p) => p.value === 0) ? [] : out;
}
