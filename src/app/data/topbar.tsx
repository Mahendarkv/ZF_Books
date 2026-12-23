import type {
  AppsPanelApp, AppsPanelCategory, DropdownListItem, OrgSwitcherOrg, ProfileLink, QuickCreateSection,
} from '@canon';
import { TB, TB_DUO } from './topbar-marks';

/**
 * BOOKS' TOP BAR, its menus and flyouts — strings verbatim from zohobooks_web's
 * en i18n (common/home/settings.properties) and templates (recent-activities,
 * search-field, topband-quick-create, orglist-topband, referral-component,
 * user-notifications, orgprofile-topband) and @zoho/zf-products-menu. Module
 * labels are the ones a Books India org resolves its `{{entity.*}}` tokens to;
 * the records are this org's sample data ("Meedium").
 */

const TB_IMG = '/illustrations/books/topbar';

/* ── Recent Activities (recent-activities-row.hbs) ─────────────────────────── */

export const RECENT_ACTIVITIES: Omit<DropdownListItem, 'onSelect'>[] = [
  { id: 'inv-2140', label: 'INV-2140', tag: 'Invoice', icon: TB.invoice },
  { id: 'meridian', label: 'Meridian Textiles', tag: 'Customer', icon: TB.customer },
  { id: 'bill-218', label: 'BILL-00218', tag: 'Bill', icon: TB.bill },
  { id: 'inv-2139', label: 'INV-2139', tag: 'Invoice', icon: TB.invoice },
  { id: 'pay-104', label: 'Anantha Foods', tag: 'Customer Payment', icon: TB.paymentReceived },
  { id: 'qt-77', label: 'QT-000077', tag: 'Quote', icon: TB.quote },
];
export const RECENT_LABEL = 'Recent Activities';

/* ── The search scope list (search-field.hbs, statusconstants.js) ──────────── */

export const SEARCH_SCOPES = [
  //  Price Lists, Payments Received, Scheduled (recurring) Invoices and Journals are
  //  Books' `pricebooks`, `paymentsreceived`, `recurringinvoices` and `accountant`
  //  search entities (utils/statusconstants.js); a page with no entity of its own
  //  (GST Filing, Purchase Contracts, Budgets, Reports) falls back to Customers.
  'Home', 'Customers', 'Items', 'Price Lists', 'Inventory Adjustments', 'Assemblies', 'Banking', 'Quotes', 'Retainer Invoices',
  'Sales Orders', 'Sales Contracts', 'Delivery Challans', 'Invoices', 'Sales Receipts', 'Payment Links',
  'Payments Received', 'Scheduled Invoices', 'Credit Notes',
  'Vendors', 'Expenses', 'Purchase Orders', 'Bills', 'Payments Made', 'Recurring Bills',
  'Vendor Credits', 'Projects', 'Timesheet', 'Journals', 'Accounts', 'Documents', 'Tasks',
  //  Books appends the org's custom modules to the end (search.js).
  'Deliveries',
];
export const SEARCH_FOOTER = {
  advanced: { label: 'Advanced Search', hint: 'Alt + /' },
  zia: { label: 'Search across Zoho', hint: /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? '') ? 'Cmd + /' : 'Ctrl + /', art: `${TB_IMG}/ziasearch.png` },
};

/* ── Quick Create (navbar.js quickCreateElements, India) ───────────────────── */

export const QUICK_CREATE: { id: string; label: string; icon: QuickCreateSection['icon']; items: { id: string; label: string; to?: string }[] }[] = [
  {
    id: 'general', label: 'General', icon: TB.qcGeneral, items: [
      { id: 'add-user', label: 'Add User' },
      { id: 'item', label: 'Item', to: 'all-items' },
      { id: 'journal', label: 'Journal Entry', to: 'manual-journals' },
      { id: 'log-time', label: 'Log Time', to: 'timesheet' },
      { id: 'weekly-log', label: 'Weekly Log' },
      { id: 'task', label: 'Task' },
    ],
  },
  {
    id: 'inventory', label: 'Inventory', icon: TB.qcInventory, items: [
      { id: 'inventory-adjustments', label: 'Inventory Adjustments', to: 'inventory-adjustments' },
    ],
  },
  {
    id: 'sales', label: 'Sales', icon: TB.qcSales, items: [
      { id: 'customer', label: 'Customer', to: 'customers' },
      { id: 'quotes', label: 'Quotes', to: 'quotes' },
      { id: 'sales-contracts', label: 'Sales Contracts', to: 'sales-contracts' },
      { id: 'delivery-challan', label: 'Delivery Challan' },
      { id: 'invoices', label: 'Invoices', to: 'invoices' },
      { id: 'recurring-invoice', label: 'Recurring Invoice' },
      { id: 'sales-receipts', label: 'Sales Receipts' },
      { id: 'retainer-invoices', label: 'Retainer Invoices' },
      { id: 'sales-order', label: 'Sales Order', to: 'sales-orders' },
      { id: 'payment-links', label: 'Payment Links' },
      { id: 'customer-payment', label: 'Customer Payment', to: 'payments-received' },
      { id: 'credit-notes', label: 'Credit Notes', to: 'credit-notes' },
    ],
  },
  {
    id: 'purchases', label: 'Purchases', icon: TB.qcPurchases, items: [
      { id: 'vendor', label: 'Vendor', to: 'vendors' },
      { id: 'expenses', label: 'Expenses', to: 'expenses' },
      { id: 'recurring-expense', label: 'Recurring Expense' },
      { id: 'bill', label: 'Bill', to: 'bills' },
      { id: 'recurring-bill', label: 'Recurring Bill' },
      { id: 'purchase-order', label: 'Purchase Order', to: 'purchase-orders' },
      { id: 'vendor-payment', label: 'Vendor Payment' },
      { id: 'vendor-credits', label: 'Vendor Credits' },
    ],
  },
  {
    id: 'banking', label: 'Banking', icon: TB.qcBanking, items: [
      { id: 'bank-transfer', label: 'Bank Transfer' },
      { id: 'reimbursement', label: 'Employee Reimbursement' },
      { id: 'card-payment', label: 'Card Payment' },
      { id: 'owner-drawings', label: 'Owner Drawings' },
      { id: 'other-income', label: 'Other Income' },
    ],
  },
];

/* ── Organizations (orglist-topband.hbs) ───────────────────────────────────── */

export const ORGS: OrgSwitcherOrg[] = [
  { id: 'meedium', name: 'Meedium', orgId: '60034781205', plan: 'Standard', current: true },
];

/* ── Refer and Earn (referral-component.hbs, settings/common.properties) ──── */

export const REFER = {
  art: `${TB_IMG}/referral.svg`,
  heading: 'Know someone who would love Zoho Books?',
  offer: (
    <>Refer them today and earn <b>$3 for every qualified signup</b> — you also get <b>15% of their subscription payment</b> as Zoho Wallet credits.</>
  ),
  cta: 'Refer and Earn',
  howTitle: 'How does it work?',
  steps: [
    <>Share your referral link with friends, colleagues, or clients.</>,
    <>You’ll earn <b className="text-refer-accent">$3</b><b> instantly for every qualified signup.</b></>,
    <>When your referral becomes a paying customer, you’ll receive <b className="text-refer-accent">15%</b><b> of their subscription payment</b> as Zoho Wallet credits.</>,
    <>Your contact will also receive <b className="text-refer-accent">$100</b> in Zoho Wallet credits as a welcome gift for signing up through your referral.</>,
  ],
  limit: 'You can refer as many people as you like — there’s no limit!',
  terms: 'Terms and Conditions apply',
};

/* ── Notifications (user-notifications.hbs) ────────────────────────────────── */

export const NOTIFICATIONS = {
  filters: ['All', 'Unread', 'Other Notifications'],
  emptyArt: `${TB_IMG}/zfi-empty-image.svg`,
};

/* ── My Profile (orgprofile-topband.hbs) ───────────────────────────────────── */

export const PROFILE = {
  user: { name: 'Jenner Dopeson', email: 'jenner@meedium.in', userId: '60034781190', orgId: ORGS[0].orgId },
  tiles: [
    { id: 'help', label: 'Help Documents', icon: TB_DUO.helpDoc },
    { id: 'faq', label: 'FAQs', icon: TB_DUO.faq },
    { id: 'forum', label: 'Forum', icon: TB_DUO.forum },
    { id: 'videos', label: 'Video Tutorials', icon: TB_DUO.videos },
    { id: 'explore', label: 'Explore Features', icon: TB_DUO.explore },
    { id: 'migration', label: 'Migration Guide', icon: TB_DUO.migration },
  ] as ProfileLink[],
  accessibility: { id: 'a11y', label: 'Accessibility Preferences', icon: TB.accessibility } as ProfileLink,
  assistanceTitle: 'Need Assistance?',
  assistance: [
    { id: 'chat', label: 'Chat with our experts', icon: TB.chat, caption: '(Mon to Fri 9:00AM - 7:00PM)' },
    { id: 'mail', label: 'Send an email', icon: TB.mail },
    { id: 'record', label: 'Record screen & share feedback', icon: TB.play },
    { id: 'webinar', label: 'Register for webinars', icon: TB.webinar },
    { id: 'accountant', label: 'Find an accountant', icon: TB.accountant },
    { id: 'early', label: 'Early Access Features', icon: TB.earlyAccess },
    { id: 'call', label: 'Talk to us', icon: TB.call, caption: 'India - 18005726671' },
  ] as ProfileLink[],
  whatsNew: { title: 'What\'s New?', caption: 'View the latest features and enhancements', art: `${TB_IMG}/sparkles.png` },
  guides: [
    { id: 'guides', label: 'Essential guides for your business', icon: TB_DUO.guides },
    { id: 'shortcuts', label: 'Navigate faster with keyboard shortcuts', icon: TB_DUO.shortcuts },
    { id: 'tips', label: 'Tips And Tricks', icon: TB_DUO.tips },
  ] as ProfileLink[],
  mobile: {
    qr: `${TB_IMG}/books_mobile_qr.png`,
    title: 'Download the mobile app',
    caption: 'Manage your business operations on the go',
  },
};

/* ── All Zoho Apps (@zoho/zf-products-menu; finance apps from its test fixture) */

const LOGO = `${TB_IMG}/apps`;
export const FINANCE_APPS: AppsPanelApp[] = [
  { id: 'expense', name: 'Zoho Expense', description: 'Expense Reporting Software', logo: `${LOGO}/finance-expense.png`, href: 'https://www.zoho.com/in/expense/' },
  { id: 'billing', name: 'Zoho Billing', description: 'End-to-end Billing Solution', logo: `${LOGO}/finance-billing.png`, href: 'https://www.zoho.com/in/billing/' },
  { id: 'inventory', name: 'Zoho Inventory', description: 'Order & Inventory Management Software', logo: `${LOGO}/finance-inventory.png`, href: 'https://www.zoho.com/in/inventory/' },
  { id: 'checkout', name: 'Zoho Checkout', description: 'One-time and recurring payments software.', logo: `${LOGO}/finance-checkout.png`, href: 'https://www.zoho.com/in/checkout/' },
];

const app = (key: string, name: string) => ({ id: key, name, logo: `${LOGO}/${key}.png`, href: `https://${key}.zoho.in` });
export const APP_CATEGORIES: AppsPanelCategory[] = [
  { id: 'collaboration', title: 'Email and Collaboration', apps: [
    app('notebook', 'Notebook'), app('meeting', 'Meeting'), app('projects', 'Projects'), app('sign', 'Sign'),
    app('sprints', 'Sprints'), app('teaminbox', 'TeamInbox'), app('mail', 'Mail'), app('cliq', 'Cliq'),
    app('sheet', 'Sheet'), app('show', 'Show'), app('writer', 'Writer'), app('connect', 'Connect'),
    app('vault', 'Vault'), app('workdrive', 'WorkDrive'), app('learn', 'Learn'),
  ] },
  { id: 'sales', title: 'sales', apps: [
    app('crm', 'CRM'), app('salesiq', 'SalesIQ'), app('salesinbox', 'SalesInbox'), app('bigin', 'Bigin'),
    app('bookings', 'Bookings'), app('commerce', 'Commerce'),
  ] },
  { id: 'marketing', title: 'marketing', apps: [
    app('sites', 'Sites'), app('campaigns', 'Campaigns'), app('survey', 'Survey'), app('backstage', 'Backstage'),
    app('forms', 'Forms'), app('ma', 'MarketingHub'), app('pagesense', 'PageSense'), app('social', 'Social'),
  ] },
  { id: 'support', title: 'Help desk and Customer support', apps: [
    app('desk', 'Desk'), app('lens', 'Lens'), app('assist', 'Assist'),
  ] },
  { id: 'hr', title: 'Human Resources', apps: [app('people', 'People'), app('recruit', 'Recruit')] },
  { id: 'business', title: 'Business Process', apps: [
    app('analytics', 'Analytics'), app('creator', 'Creator'), app('flow', 'Flow'), app('qntrl', 'Qntrl'),
    app('dataprep', 'DataPrep'), app('rpa', 'RPA'),
  ] },
];

export const TOPBAR_MARKS = {
  close: TB.closeRed,
  signOut: TB.signOut,
  arrow: TB.rightArrow,
  chevron: TB.rightMini,
  cog: TB.cog,
  markRead: TB.markRead,
  caret: TB.downMini,
  org: TB.org,
  search: TB.search,
  appsSearch: TB.appsSearch,
  appsClose: TB.appsClose,
  appsArrow: TB.appsDownMini,
  appsCaret: TB.appsDown,
  apple: TB.apple,
  android: TB.android,
};
