/**
 * HOME → GETTING STARTED, RECENT UPDATES, ZIA'S SUMMARY. Strings are Books'
 * own (zohobooks_web services/gs-constants.js:886-953, templates/components/
 * intro-books-common.hbs, application-recentupdates.hbs, controllers/home/
 * zia-summary.ts, i18n en), for the India edition. Task state, the What's New
 * entries (Books' mirage fixture) and the Zia insights for receivables and
 * payables are SAMPLE data, consistent with the Meedium org on the dashboard.
 */
import type { ChecklistTask } from '@canon';

const ILL = '/illustrations/books';

/* ── Getting Started ─────────────────────────────────────────────────────── */

export const GS_INTRO = {
  title: 'Welcome to Zoho Books',
  subtitle: 'The easy-to-use accounting software that you can set up in no time!',
  video: {
    thumbnail: `${ILL}/gs-global-thumbnail.png`,
    title: 'Getting Started with Zoho Books',
    description: 'Watch this short overview video to get a head-start on everything Zoho Books has to offer to manage your business finance',
    languages: ['தமிழ்', 'हिंदी'],
  },
  webinar: {
    icon: `${ILL}/book-webinar.svg`,
    label: 'Live Webinar:',
    text: 'Need help getting started with Zoho Books? Register for one of our live webinars.',
    link: 'View Live Webinar.',
  },
  tasksTitle: "Let's get you up and running",
  markCompleted: 'Mark as Completed',
};

/** Meedium has raised its first invoice (customer and item with it), so one task in four is done. */
export const GS_TASKS: ChecklistTask[] = [
  {
    id: 'org', title: 'Add Organisation Details', done: false,
    description: 'Add your organization’s address and tax details to Zoho Books to auto-populate them when you create transactions. Also, add users to provide access to your employees and accountants.',
    action: { label: 'Add GST Details', doneLabel: "Great! You've added the tax details!" },
    subtasks: [
      { id: 'address', label: 'Add Address', doneLabel: 'Address added', done: false },
      { id: 'user', label: 'Invite User', doneLabel: 'User invited', done: false },
    ],
  },
  {
    id: 'invoice', title: 'Create your first invoice', done: true,
    description: 'Create a customer, add an item, and create an invoice. You can choose customized templates for the invoice and send them.',
    action: { label: 'Create Invoice', doneLabel: "Awesome! You've created an invoice." },
    subtasks: [
      { id: 'customer', label: 'Create Customer', doneLabel: 'Customer created', done: true },
      { id: 'item', label: 'Create Item', doneLabel: 'Item created', done: true },
    ],
  },
  {
    id: 'bill', title: 'Create your first bill and expense', done: false,
    description: "Create a bill for vendor when you've purchased the goods or service but will pay the vendor at a later date. Also, create an expense for the vendor when you've purchased the goods or service and have paid them immediately.",
    action: { label: 'Create Bill', doneLabel: "Keep going! You've created a bill." },
    subtasks: [
      { id: 'expense', label: 'Create Expense', doneLabel: 'Expense created', done: false },
      { id: 'vendor', label: 'Add Vendor', doneLabel: 'Vendor added', done: false },
    ],
  },
  {
    id: 'banking', title: 'Set up banking and journals', done: false,
    description: 'Connect your bank account to Zoho Books and fetch feeds to reconcile them with transactions.Also, you can record manual journals for unique transactions.',
    action: { label: 'Add Bank Account', doneLabel: "Amazing! You've added your bank account." },
    subtasks: [
      { id: 'feeds', label: 'Fetch Bank Feeds', doneLabel: 'Bank feeds fetched', done: false },
      { id: 'journal', label: 'Create Manual Journal', doneLabel: 'Manual Journal created', done: false },
    ],
  },
];

/** Where each task's action lands in the canon app. */
export const GS_TASK_SECTIONS: Record<string, { section: string; create: boolean }> = {
  org: { section: 'home', create: false },
  invoice: { section: 'invoices', create: true },
  bill: { section: 'bills', create: true },
  banking: { section: 'banking', create: false },
};

export const GS_EXPLORE = {
  title: 'Explore useful features and set up Zoho Books',
  subtitle: 'Your journey to effortlessly manage your accounting starts here.',
  cards: [
    { id: 'coa', icon: `${ILL}/gs-coa.svg`, title: 'Configure Chart of Accounts', cta: 'Configure', description: 'The Chart of Accounts in Zoho Books contains a list of default accounts that can be used by any type of business. If there are other accounts that your business needs, you can create them.' },
    { id: 'ob', icon: `${ILL}/gs-ob.svg`, title: 'Enter Opening Balances', cta: 'Configure', description: "If you're migrating from another software you must enter the opening balances in Zoho Books before you start creating transactions to keep your books intact." },
    { id: 'pg', icon: `${ILL}/gs-paymentgateway.svg`, title: 'Connect with Payment Gateways', cta: 'Configure', description: 'Integrate with one of the leading payment gateways and collect payments faster from your customers.' },
    { id: 'portal', icon: `${ILL}/gs-portal.svg`, title: 'Enable Customer and Vendor Portals', cta: 'Set up', description: "Customer and vendor portals allow your customers and vendors to keep track and communicate with you about all the transactions that you've created for them.", url: 'URL: https://books.zoho.in/portal/meedium' },
    { id: 'reminders', icon: `${ILL}/gs-reminders.svg`, title: 'Set up Payment Reminders', cta: 'Set up', description: 'Payment reminders enable you to remind your customers to make their due payments.Configure them to send automated emails and SMSes as reminders and collect payments on time.' },
    { id: 'roles', icon: `${ILL}/gs-roles-permission.svg`, title: 'Configure Roles and Permission', cta: 'Configure', description: 'Add your employees, timesheet staff, and accountants as users to Zoho Books by configuring different roles and permissions for them.' },
    { id: 'gst', icon: `${ILL}/gs-gst.svg`, title: 'Update Your GST Settings', cta: 'Configure', description: 'If your business is registered under GST, add your GSTIN to enable GST tax management, create transactions, and file your returns directly from Zoho Books.' },
    { id: 'einvoice', icon: `${ILL}/gs-einvoice.svg`, title: 'Enable e-Invoicing', cta: 'Set up', description: 'If your business turnover meets the e-invoicing criteria, enable e-Invoicing to create e-invoices and push them to the IRP using Zoho Books.' },
  ],
  advancedTitle: 'Other Advanced Features',
  advanced: [
    { id: 'cf', icon: `${ILL}/gs-customfield.svg`, label: 'Add a Custom Field' },
    { id: 'approval', icon: `${ILL}/approval-flow.svg`, label: 'Set Up Approval Flow' },
    { id: 'tag', icon: `${ILL}/gs-reporting-tag.svg`, label: 'Create Tag' },
    { id: 'fn', icon: `${ILL}/custom-function.svg`, label: 'Create Custom Functions' },
  ],
  videos: [
    { id: 'automation', thumbnail: `${ILL}/zb-automation-videofront.png`, title: 'Configure automated email alerts', points: ['Define the criteria in the workflow rule', 'Create an email alert', 'Receive automated email alerts'] },
    { id: 'template', thumbnail: `${ILL}/zb-template-videofront.png`, title: 'Make your transactions reflect your brand', points: ['Customize your templates', "Add your organization's logo to the templates", 'Add the bank details to the template'] },
  ],
};

export const GS_HELP = [
  { id: 'mail', icon: `${ILL}/gs-mail-new.svg`, title: 'Have a question?', description: "Write to us at support@zohobooks.com and we'll answer you.", link: 'Mail us' },
  { id: 'advisor', icon: `${ILL}/gs-accountant.svg`, title: 'Searching for an accountant?', description: 'Find Zoho Books certified financial advisors who can help you run your business efficiently using Zoho Books.', link: 'Find a Zoho Books Advisor' },
  { id: 'webinar', icon: `${ILL}/gs-webinar-new.svg`, title: 'Learn more from our webinars', description: 'Gain in-depth understanding from our collection of recorded webinars.', link: 'Watch our Webinar' },
];

/* ── Recent Updates ──────────────────────────────────────────────────────── */

export const RU_HELP = {
  banner: `${ILL}/helpdoc-banner.png`,
  label: 'Help resources',
  title: 'Want to understand how Zoho Books works?',
  text: 'Read our help resources to understand Zoho Books in-depth and how you can make the most of the features.',
  primary: 'Visit Help Doc',
  faq: 'FAQ',
  videoLabel: 'Video Tutorials',
  videoText: 'Visit our YouTube channel and watch the videos and webinars to learn everything about Zoho Books.',
  videoLink: 'Go To YouTube Channel',
};

/** Books' What's New, as the live page reads (zoho.com/in/books/whats-new.html,
 *  fetched 7 Dec 2026) — the entries the user's screenshot shows. The first
 *  entry of a month draws the filled dot. */
export const RU_UPDATES = [
  { id: 'tags-returns', date: '29 Oct 2026', emphasis: true, title: 'Reporting Tags Support for Sales Returns, and Assemblies', text: 'Sales Returns carry over transaction-level and item-level tags from the original Sales Order. Assemblies support tags at both the transaction and component levels, including those created through Quick Assemble. This feature is only available in Zoho Inventory Add-on enabled organisations.' },
  { id: 'move-orders', date: '29 Oct 2026', title: 'Approval Workflow for Move Orders', text: 'Move Orders now support an approval workflow, with Pending Approval, Approved, and Rejected statuses to track progress. You can choose from Default, Multi-level, or Custom approval types, matching the approval flow already used for other transactions. This feature is only available in Zoho Inventory Add-on enabled organisations.' },
  { id: 'line-criteria', date: '29 Oct 2026', title: 'Line Item Criteria Support for Validation Rules & Workflow Rules', text: 'Validation and Workflow Rules now support line item-level criteria for Sales, Purchase, and Custom Modules. You can use Any or All match types to define how conditions are evaluated across line items.' },
  { id: 'stock-sub', date: '28 Oct 2026', title: 'Stock Sub-Account Association', text: 'You can now associate sub-accounts under system stock accounts like Inventory Asset, Finished Goods, and Work in Progress. Create stock accounts and link them as sub-accounts of any of these three, so you can split and group account totals for more detailed reporting.' },
  { id: 'gstin-filter', date: '26 Oct 2026', title: 'Filter Reports by GSTIN Using Advanced Filters', text: 'GSTIN filtering has been added to Advanced Filters on the Tax Summary, Receivable Details, Payable Details, and Account Transactions reports, making it easier to view GST-related transactions for a specific GST registration.' },
  { id: 'journal-export', date: '26 Oct 2026', title: 'Contact Numbers in Journal Export', text: 'Manual Journal exports now include contact numbers alongside contact names for customers and vendors. This makes it easier to identify contacts and refer to their details when reviewing or working with exported journal entries.' },
  { id: 'record-lock', date: '26 Oct 2026', title: 'Record Locking for Bulk Update and Bulk Delete', text: 'Record Locking is now available for Journals, including bulk update and bulk delete operations, so locked journals stay protected from unauthorised changes.' },
];

export const RU_LINKS = {
  more: { label: 'More Updates', href: 'https://www.zoho.com/in/books/whats-new.html' },
  helpDoc: 'https://www.zoho.com/in/books/help/getting-started/welcome.html',
  faq: 'https://www.zoho.com/in/books/help/faq/',
  youtube: 'https://www.youtube.com/channel/UC12OzqYu2z-D6mVJCTjQvwg',
};

/* ── Zia's Summary ───────────────────────────────────────────────────────── */

type Run = string | { text: string; as: 'strong' | 'date' | 'positive' | 'negative' };
const S = (text: string): Run => ({ text, as: 'strong' });
const D = (text: string): Run => ({ text, as: 'date' });
const P = (text: string): Run => ({ text, as: 'positive' });
const N = (text: string): Run => ({ text, as: 'negative' });

/** Books' Zia's Summary (home.properties:70, zia-summary controller:28-129).
 *  The Profit and Loss insights are the user's Books screenshot, word for word;
 *  the other two follow Books' insight template for this org's figures. */
export const ZIA = {
  icon: `${ILL}/agent-zia-logo-icon.svg`,
  bulb: `${ILL}/home/pagetips-color.svg`,
  intro: "Hey, I'm Zia, your AI assistant. I\u2019ve analyzed your business reports and here are a few insights for you.",
  period: 'This Year',
  insightsLabel: 'Insights',
  more: 'More Insights',
  pl: {
    title: 'Profit and Loss Insights',
    description: 'I analyzed your Profit and Loss report to show how your income and expenses are shaping your overall profitability.',
    chartTitle: 'Forecasted Net Profit/Loss',
    actual: [
      { label: 'Apr 2026', value: -10000 }, { label: 'May 2026', value: 0 }, { label: 'Jun 2026', value: 0 },
      { label: 'Jul 2026', value: 0 }, { label: 'Aug 2026', value: 0 }, { label: 'Sep 2026', value: 0 },
      { label: 'Oct 2026', value: 10940 }, { label: 'Nov 2026', value: 0 }, { label: 'Dec 2026', value: 0 },
    ],
    forecast: [
      { label: 'Dec 2026', value: 0 }, { label: 'Jan 2027', value: 0 },
      { label: 'Feb 2027', value: 0 }, { label: 'Mar 2027', value: 0 },
    ],
    insights: [
      ['Total ', S('Net Profit/Loss'), ' projections for next ', S('3'), ' month are ', S('\u20b90'), ' ', S('(+0%)'), ' in ', D('January 2027'), ', ', S('\u20b90'), ' ', S('(+0%)'), ' in ', D('February 2027'), ', ', S('\u20b90'), ' ', S('(+0%)'), ' in ', D('March 2027')],
      ['Highest month-over-month increase in total ', S('Net Profit/Loss'), ' was observed in ', D('May 2026'), ' ', S('(100%)'), ' whereas month-over-month total ', S('Net Profit/Loss'), ' declined the most in ', D('November 2026'), ' by ', S('100%')],
      ['Total ', S('Net Profit/Loss'), ' experienced a ', P('100%'), ' surge in the recent period (', D('December 2026'), ', totaling ', S('\u20b90'), ') compared to the initial point (', D('April 2026'), ', totaling ', S('-\u20b910K'), ')'],
    ] as Run[][],
  },
  ar: {
    title: 'Total Receivables Insights',
    description: 'I reviewed your Total Receivables to highlight how quickly your customers are paying and where your cash inflows stand.',
    chartTitle: 'Total Receivables',
    insights: [
      ['Your total ', S('Receivables'), ' are ', S('\u20b911,122.00'), ', and ', N('100%'), ' of it is ', S('Overdue'), '.'],
      ['The overdue amount comes from ', S('1'), ' invoice raised in ', D('April 2026'), '.'],
      ['No customer payments have been recorded since ', D('April 2026'), '.'],
    ] as Run[][],
  },
  ap: {
    title: 'Total Payables Insights',
    description: 'I looked into your Total Payables to help you track what you owe and plan your upcoming cash outflows better.',
    chartTitle: 'Total Payables',
    insights: [
      ['Your total ', S('Payables'), ' are ', S('\u20b90.00'), ' \u2014 there are no unpaid bills.'],
      ['No vendor payments are due in the next ', S('30'), ' days.'],
    ] as Run[][],
  },
};
