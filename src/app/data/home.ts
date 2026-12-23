/**
 * HOME → DASHBOARD, as Books renders it for the "Meedium" org — the Figma
 * capture "Dashboard | Zoho Books" (cannon-2.0, node 1:4957): one unpaid
 * invoice of ₹11,122.00, all of it overdue; nothing payable; cash opening the
 * year at ₹-1,326,201.79, ₹20,798.55 going out in June, closing at
 * ₹-1,347,000.34; ₹11,000.00 of income in October against a ₹10,000.00
 * expense in April; no projects and no bank accounts, so those panels show
 * Books' own empty states. Labels, periods and menus are Books' strings.
 */

export const HOME_HEADER = {
  greeting: 'Hello, Jenner',
  org: 'Meedium',
  locations: ['All Locations', 'Head Office', 'Chennai Warehouse'],
  helpline: { label: 'Zoho Books India Helpline:', number: '18005726671' },
  hours: 'Mon - Fri • 9:00 AM - 7:00 PM • Toll Free',
  languages: 'English, हिन्दी, தமிழ், తెలుగు, മലയാളം, ಕನ್ನಡ, मराठी, ગુજરાતી, বাংলা',
};

export const HOME_TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'recent-updates', label: 'Recent Updates' },
  { id: 'zia-summary', label: "Zia's Summary", icon: 'sparkle' as const },
];

/** Books' server-side amount format for this org: ₹, a leading minus after it, western grouping. */
export const formatINR = (n: number) =>
  `₹${n < 0 ? '-' : ''}${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ── Total Receivables / Total Payables ─────────────────────────────────── */

export interface AgingPanel {
  title: string;
  description: string;
  totalLabel: string;
  current: number;
  overdue: number;
  /** Books' ▾ popover on Overdue. */
  buckets: { label: string; value: number }[];
  /** The "+ New" menu: label → canon nav id it lands on, and whether it opens a create page. */
  create: { id: string; label: string; section: string; create: boolean }[];
}

export const RECEIVABLES: AgingPanel = {
  title: 'Total Receivables',
  description: "Current and overdue amount that you're yet to receive from customers",
  totalLabel: 'Total Unpaid Invoices',
  current: 0,
  overdue: 11122,
  buckets: [
    { label: '1-15 Days', value: 0 },
    { label: '16-30 Days', value: 0 },
    { label: '31-45 Days', value: 0 },
    { label: 'Above 45 days', value: 11122 },
  ],
  create: [
    { id: 'invoice', label: 'New Invoice', section: 'invoices', create: true },
    { id: 'recurring', label: 'New Recurring Invoice', section: 'scheduled-invoices', create: false },
    { id: 'payment', label: 'New Customer Payment', section: 'payments-received', create: true },
  ],
};

export const PAYABLES: AgingPanel = {
  title: 'Total Payables',
  description: "Current and overdue amount that you're yet to pay your vendors",
  totalLabel: 'Total Unpaid Bills',
  current: 0,
  overdue: 0,
  buckets: [
    { label: '1-15 Days', value: 0 },
    { label: '16-30 Days', value: 0 },
    { label: '31-45 Days', value: 0 },
    { label: 'Above 45 days', value: 0 },
  ],
  create: [
    { id: 'bill', label: 'New Bill', section: 'bills', create: true },
    { id: 'vendor-payment', label: 'New Vendor Payment', section: 'payments-made', create: false },
    { id: 'recurring-bill', label: 'New Recurring Bill', section: 'bills', create: false },
    { id: 'fund-transfer', label: 'New Fund Transfer', section: 'banking', create: false },
  ],
};

/* ── periods ─────────────────────────────────────────────────────────────── */

export const PERIODS = {
  cashFlow: [
    { value: 'this-fy', label: 'This Fiscal Year' },
    { value: 'prev-fy', label: 'Previous Fiscal Year' },
    { value: 'last-12', label: 'Last 12 Months' },
  ],
  incomeExpense: [
    { value: 'this-fy', label: 'This Fiscal Year' },
    { value: 'prev-fy', label: 'Previous Fiscal Year' },
    { value: 'last-12', label: 'Last 12 Months' },
    { value: 'last-6', label: 'Last 6 Months' },
  ],
  topExpenses: [
    { value: 'this-fy', label: 'This Fiscal Year' },
    { value: 'this-q', label: 'This Quarter' },
    { value: 'this-m', label: 'This Month' },
    { value: 'prev-fy', label: 'Previous Fiscal Year' },
    { value: 'prev-q', label: 'Previous Quarter' },
    { value: 'prev-m', label: 'Previous Month' },
    { value: 'last-6', label: 'Last 6 Months' },
    { value: 'last-12', label: 'Last 12 Months' },
  ],
};

/* ── Cash Flow ───────────────────────────────────────────────────────────── */

const FY_THIS = ['Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027'];
const FY_PREV = FY_THIS.map((m) => m.replace(/(\d{4})$/, (y) => String(Number(y) - 1)));
const LAST_12 = [...FY_PREV.slice(8), ...FY_THIS.slice(0, 8)];
const OPENING = -1326201.79;
const OUTGOING = 20798.55;
const CLOSING = OPENING - OUTGOING;   // -1,347,000.34

export interface CashFlowData {
  months: { label: string; value: number }[];
  opening: { date: string; value: number };
  incoming: number;
  outgoing: number;
  closing: { date: string; value: number };
}

/** The running balance: flat at the opening figure until June's outgoing, then flat again. */
const stepped = (labels: string[], dropAt: number) => labels.map((label, i) => ({ label, value: i >= dropAt ? CLOSING : OPENING }));
const flat = (labels: string[], v: number) => labels.map((label) => ({ label, value: v }));

export const CASH_FLOW: Record<string, CashFlowData> = {
  'this-fy': { months: stepped(FY_THIS, 2), opening: { date: '01/04/2026', value: OPENING }, incoming: 0, outgoing: OUTGOING, closing: { date: '31/03/2027', value: CLOSING } },
  'prev-fy': { months: flat(FY_PREV, OPENING), opening: { date: '01/04/2025', value: OPENING }, incoming: 0, outgoing: 0, closing: { date: '31/03/2026', value: OPENING } },
  'last-12': { months: stepped(LAST_12, 6), opening: { date: '01/12/2025', value: OPENING }, incoming: 0, outgoing: OUTGOING, closing: { date: '30/11/2026', value: CLOSING } },
};

/* ── Income and Expense ──────────────────────────────────────────────────── */

const MONTHS_SHORT = ['Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027'];
const zeros = (n: number) => Array.from({ length: n }, () => 0);
/** ₹11,000.00 of income in October (the invoice, net of tax) and a ₹10,000.00 expense in April. */
const at = (n: number, i: number, v: number) => zeros(n).map((z, k) => (k === i ? v : z));
const INCOME = at(12, 6, 11000);
const EXPENSE = at(12, 0, 10000);

export const INCOME_EXPENSE: Record<string, { categories: string[]; accrual: { income: number[]; expense: number[] }; cash: { income: number[]; expense: number[] } }> = {
  //  The invoice is unpaid, so on a CASH basis there is no income; the expense was paid.
  'this-fy': { categories: MONTHS_SHORT, accrual: { income: INCOME, expense: EXPENSE }, cash: { income: zeros(12), expense: EXPENSE } },
  'prev-fy': { categories: FY_PREV, accrual: { income: zeros(12), expense: zeros(12) }, cash: { income: zeros(12), expense: zeros(12) } },
  'last-12': { categories: LAST_12, accrual: { income: at(12, 10, 11000), expense: at(12, 4, 10000) }, cash: { income: zeros(12), expense: at(12, 4, 10000) } },
  'last-6': { categories: MONTHS_SHORT.slice(2, 8), accrual: { income: at(6, 4, 11000), expense: zeros(6) }, cash: { income: zeros(6), expense: zeros(6) } },
};

/* ── Top Expenses ────────────────────────────────────────────────────────── */

/** The April expense, booked to Other Expenses. */
export const TOP_EXPENSES: { id: string; label: string; value: number }[] = [
  { id: 'other', label: 'Other Expenses', value: 10000 },
];

/* ── Projects ────────────────────────────────────────────────────────────── */

/** None on the watchlist — Books shows "Add Project(s) to this watchlist". */
export const PROJECTS: { id: string; name: string; customer: string; billed: number; unbilled: number; budget: number; unbilledExpense: number }[] = [];

/* ── Bank and Credit Cards ───────────────────────────────────────────────── */

/** No bank or card added yet — Books shows "Yet to add Bank and Credit Card details". */
export const BANKS: { uncategorized: number; accounts: { id: string; name: string; type: string; amount: number }[] } = {
  uncategorized: 0,
  accounts: [],
};

/* ── Account Watchlist ───────────────────────────────────────────────────── */

export const WATCHLIST = [
  { id: 'sales', name: 'Sales', accrual: 11000, cash: 0 },
  { id: 'other', name: 'Other Expenses', accrual: 10000, cash: 10000 },
];

/* ── the MCP banner's ideas — the "See What You Can Do" popup ────────────── */

/**
 * Books' "See What You Can Do" ideas, in Books' order, each with the animated
 * Claude demo it plays (public/demos/claude/?scene=<id>) and that demo's
 * accessible description. zohobooks_web components/home/mcp-ideas-modal.ts and
 * i18n en home.properties `zb.home.mcp.ideas.*`, serviceName = Zoho Books.
 */
export const MCP_IDEAS = [
  { id: 'dashboard', label: 'Build a Custom Dashboard', title: 'Build a Dashboard Around Your Priorities', description: 'Tell Claude what you want to track, and it builds a dashboard in Claude using your Zoho Books data. Ask for a live dashboard, and your team sees the latest numbers each time they open it.', animation: "Animation: a request for a live dashboard is typed into Claude; Claude reads Zoho Books and builds a shareable dashboard with this week's sales, invoices unpaid for over 30 days and cash on hand." },
  { id: 'ask', label: 'Ask About Your Finances', title: 'Ask Questions About Your Finances', description: "Get quick answers to questions about your revenue, expenses, outstanding invoices, and other financial metrics. Use these insights to understand your organization's financial position and make informed business decisions, without manually running reports.", animation: "Animation: a question about last quarter's expenses is typed into Claude; Claude reads Zoho Books and answers in the chat with the top expense categories, then the Rent bar is hovered to compare it with the quarter before." },
  { id: 'transaction', label: 'Create Transactions', title: 'Create Transactions by Describing Them', description: 'Describe an invoice, bill, or expense, and Claude prepares it for your review. Once you approve it, Claude saves it in Zoho Books as a draft, ready for you to send.', animation: 'Animation: a request to invoice Acme Traders for 20 units of printer paper at $25 each is typed into Claude; Claude checks the customer and item in Zoho Books and prepares a $500.00 invoice in the chat for review, and once Approve & save is clicked it is saved in Zoho Books as a draft, INV-00514.' },
  { id: 'overdue', label: 'Track Overdue Invoices', title: 'Track Overdue Invoices and Draft Reminders', description: 'Identify customers with overdue invoices and see how long each payment has been pending. Claude drafts a personalized reminder for each one, which you can copy into Zoho Books and send.', animation: 'Animation: Claude finds the three customers who have owed money for more than 30 days in Zoho Books and drafts a polite reminder for each, ready to copy into Zoho Books and send.' },
  { id: 'cashflow', label: 'Understand Your Cash Flow', title: "Track Your Business's Cash Inflows and Outflows", description: "Ask Claude how your cash flow looks for the weeks ahead. It estimates what's coming in and going out based on your invoices, bills, and recurring transactions in Zoho Books, and points out the weeks to watch.", animation: 'Animation: Claude reads bank balances, invoices, bills and recurring transactions from Zoho Books and answers in the chat with a 30-day cash flow forecast; the balance line draws itself and the dip on 20 December is hovered.' },
  { id: 'quote', label: 'Turn Customer Emails into Quotes', title: 'Go from Customer Email to Quote in Seconds', description: "Paste a customer's email or message, and Claude reads what they need and prepares a quote in Zoho Books for your review.", animation: 'Animation: a request to quote Northwind Foods for 50 office chairs and 10 desks is typed into Claude with their email attached; Claude checks the customer and items in Zoho Books and prepares draft quote QT-00128 for $9,500.00, and each line is hovered to show the part of the email it came from.' },
  { id: 'expenses', label: 'Spot Unusual Expenses', title: 'Catch Unusual Expenses Early', description: "Claude compares this month's expenses with your usual pattern and points out anything unusual, so you can review it before month-end.", animation: "Animation: Claude compares this month's expenses in Zoho Books with the usual monthly spend and answers in the chat: travel is 2× usual and software subscriptions are 3× usual; hovering software shows 3 new subscriptions." },
] as const;

/** The dialog's own strings (zb.home.mcp.ideas.*). */
export const MCP_IDEAS_COPY = {
  title: "Discover What's Possible with",
  titleAccent: 'Claude',
  subtitle: 'Connect Zoho Books to Claude and explore what you can do with simple, natural-language prompts.',
  listLabel: 'What You Can Do',
  note: "You control Claude's permissions. Get started with Claude's free plan.",
  learnMore: 'Learn More',
  connect: 'Connect Now',
};
