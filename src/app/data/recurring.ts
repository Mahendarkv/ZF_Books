import { ITEMS } from './items';
import { ME } from './invoices';
import type { HistoryEntry } from './invoices';
import { taxFor } from './sales-txn';
import type { TxnLine } from './sales-txn';

/**
 * Scheduled Invoices — Books' Recurring Invoices module (zohobooks_web
 * controllers/recurringinvoices/*, templates/recurringinvoices/*, utils/common.js
 * `repeat_def_freq` / `frequency_arr`, i18n invoices.properties). This org calls
 * the module "Scheduled Invoices", so Books' `recurring_invoice` label renders as
 * "Scheduled Invoice(s)" everywhere a Books string carries it.
 *
 * The three profiles all start in the future (or are stopped), so none has
 * generated a child invoice and INV-000001 stays the org's only invoice. "Create
 * Invoice" makes a real one in the receivables ledger and lists it here.
 */

export type RecurringStatus = 'active' | 'stopped' | 'expired';
export type RecurringPreference = 'save_as_draft' | 'send';

export interface RecurringProfile {
  id: string;
  name: string;
  customerId: string;
  placeOfSupply: string;
  orderNumber: string;
  /** `recurrence_option` — '1-months', '3-months', … or 'custom'. */
  frequency: string;
  customEvery: string;
  customUnit: string;
  startDate: string;
  endDate: string;
  neverExpires: boolean;
  paymentTerms: string;
  salesperson: string;
  subject: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  withholding: { kind: 'TDS' | 'TCS'; tax: string };
  notes: string;
  terms: string;
  status: RecurringStatus;
  lastInvoiceDate: string;
  preference: RecurringPreference;
  /** Child invoices (ids in the receivables ledger), and which were made by hand. */
  childIds: string[];
  manualIds: string[];
  createdBy: string;
  history: HistoryEntry[];
}

export const FREQUENCIES = [
  { value: '1-weeks', label: 'Week' }, { value: '2-weeks', label: '2 Weeks' },
  { value: '1-months', label: 'Month' }, { value: '2-months', label: '2 Months' }, { value: '3-months', label: '3 Months' },
  { value: '6-months', label: '6 Months' }, { value: '1-years', label: 'Year' }, { value: '2-years', label: '2 Years' },
  { value: '3-years', label: '3 Years' }, { value: 'custom', label: 'Custom' },
];
export const CUSTOM_UNITS = [
  { value: 'days', label: 'Day(s)' }, { value: 'weeks', label: 'Week(s)' },
  { value: 'months', label: 'Month(s)' }, { value: 'years', label: 'Year(s)' },
];

const line = (key: string, itemId: string, pos: string, description = ''): TxnLine => {
  const it = ITEMS.find((x) => x.id === itemId);
  return {
    key, itemId, description: description || it?.description || '', qty: '1.00', rate: (it?.rate ?? 0).toFixed(2), discount: '0',
    tax: it && it.taxPreference === 'taxable' ? taxFor(pos, it.intraTax, it.interTax) : '',
  };
};

export const RECURRING: RecurringProfile[] = [
  {
    id: 'ri-1', name: 'Monthly Consulting Retainer', customerId: 'cus-kaveri', placeOfSupply: 'KA', orderNumber: 'SC-00001',
    frequency: '1-months', customEvery: '1', customUnit: 'days', startDate: '01/01/2027', endDate: '', neverExpires: true,
    paymentTerms: 'due_on_receipt', salesperson: '', subject: 'Consulting retainer for the month',
    lines: [line('ri1-a', 'item-consulting', 'KA', 'Supply chain and logistics consulting')], discount: '0', adjustment: '0',
    withholding: { kind: 'TDS', tax: '' }, notes: 'Thanks for your business.', terms: '', status: 'active', lastInvoiceDate: '',
    preference: 'save_as_draft', childIds: [], manualIds: [], createdBy: ME,
    history: [{ date: '04/12/2026', time: '02:16 PM', text: 'Scheduled Invoice created.', by: ME }],
  },
  {
    id: 'ri-2', name: 'Scanner AMC — Quarterly', customerId: 'cus-meridian', placeOfSupply: 'MH', orderNumber: '',
    frequency: '3-months', customEvery: '1', customUnit: 'days', startDate: '15/12/2026', endDate: '14/12/2027', neverExpires: false,
    paymentTerms: 'net_30', salesperson: '', subject: 'Quarterly maintenance of the warehouse scanners',
    lines: [line('ri2-a', 'item-amc', 'MH', 'Quarterly maintenance visit')], discount: '0', adjustment: '0',
    withholding: { kind: 'TDS', tax: '' }, notes: 'Thanks for your business.', terms: '', status: 'active', lastInvoiceDate: '',
    preference: 'save_as_draft', childIds: [], manualIds: [], createdBy: ME,
    history: [{ date: '05/12/2026', time: '11:42 AM', text: 'Scheduled Invoice created.', by: ME }],
  },
  {
    id: 'ri-3', name: 'Label Roll Top-up', customerId: 'cus-anantha', placeOfSupply: 'TN', orderNumber: '',
    frequency: '1-months', customEvery: '1', customUnit: 'days', startDate: '01/02/2027', endDate: '', neverExpires: true,
    paymentTerms: 'net_15', salesperson: '', subject: '',
    lines: [{ ...line('ri3-a', 'item-labels', 'TN'), qty: '10.00' }], discount: '0', adjustment: '0',
    withholding: { kind: 'TDS', tax: '' }, notes: 'Thanks for your business.', terms: '', status: 'stopped', lastInvoiceDate: '',
    preference: 'save_as_draft', childIds: [], manualIds: [], createdBy: ME,
    history: [
      { date: '06/12/2026', time: '09:30 AM', text: 'Scheduled Invoice stopped.', by: ME },
      { date: '03/12/2026', time: '04:05 PM', text: 'Scheduled Invoice created.', by: ME },
    ],
  },
];

export const RI_STATUS_LABEL: Record<RecurringStatus, string> = { active: 'Active', stopped: 'Stopped', expired: 'Expired' };
/** details-item.js `labelClass`: active → text-active, expired → text-void, stopped has none. */
export const RI_TEXT: Record<RecurringStatus, string> = { active: 'text-recurring-active', stopped: 'text-text-default', expired: 'text-txn-void' };

export const RI_VIEWS = [
  { id: 'all', label: 'All Scheduled Invoices' },
  { id: 'active', label: 'Active' },
  { id: 'stopped', label: 'Stopped' },
  { id: 'expired', label: 'Expired' },
];

export const RI_COPY = {
  title: 'Scheduled Invoices',
  singular: 'Scheduled Invoice',
  newTooltip: 'Create Scheduled Invoice',
  newLabel: 'New',
  import: 'Import Scheduled Invoices',
  export: 'Export Scheduled Invoices',
  exportView: 'Export Current View',
  preferences: 'Preferences',
  refresh: 'Refresh List',
  resetColumns: 'Reset Column Width',
  emptyTitle: 'Create. Set. Repeat.',
  emptyMessage: 'Set up a profile to periodically create and send invoices to your customers.',
  emptyAction: 'CREATE NEW SCHEDULED INVOICE',
  lifecycle: 'Life cycle of a Scheduled Invoice',
  workflowHead: 'In the Scheduled Invoices module, you can:',
  workflow: [
    'Automate sending of repeat invoices based on a schedule of your choice',
    'Automatically or manually charge your customer’s card',
    'Send email notification to customers in case of payment failure',
  ],
  noData: 'No scheduled invoices created yet.',
  // list columns
  colCustomer: 'Customer Name',
  colProfile: 'Profile Name',
  colFrequency: 'Frequency',
  colLast: 'Last Invoice Date',
  colNext: 'Next Invoice Date',
  colStatus: 'Status',
  colAmount: 'Amount',
  nextOn: 'Next Invoice on',
  resume: 'Resume',
  stop: 'Stop',
  delete: 'Delete',
  // details
  edit: 'Edit',
  createInvoice: 'Create Invoice',
  more: 'More',
  clone: 'Clone',
  overview: 'Overview',
  nextInvoice: 'Next Invoice',
  recent: 'Recent Activities',
  details: 'DETAILS',
  address: 'ADDRESS',
  billing: 'Billing Address',
  shipping: 'Shipping Address',
  notesHead: 'NOTES',
  profileStatus: 'Profile Status',
  startDate: 'Start Date',
  endDate: 'End Date',
  neverExpires: 'Never Expires',
  paymentTerms: 'Payment Terms',
  salesperson: 'Salesperson',
  orderNumber: 'Order Number',
  invoiceAmount: 'Invoice Amount',
  nextInvoiceDate: 'Next Invoice Date',
  period: 'Recurring Period',
  allChild: 'All Child Invoices',
  unpaid: 'Unpaid Invoices',
  manual: 'Manually Added',
  prefDraft: 'Scheduled Invoice preference has been set to "Create Invoices as Drafts"',
  prefSend: 'Scheduled Invoice preference has been set to "Create and Send Invoices"',
  emptyChild: (date: string) => `Scheduled Invoices for this profile will begin from ${date}`,
  emptyUnpaid: 'There are no unpaid invoices',
  stoppedNote: 'This profile is stopped. Resume it to schedule the next invoice.',
  createConfirm: 'Are you sure about creating an invoice for this scheduled invoice?',
  deleteConfirm: 'Are you sure about deleting the scheduled invoice?',
  bulkDeleteConfirm: 'Are you sure about deleting the selected scheduled invoices?',
  // form
  newTitle: 'New Scheduled Invoice',
  editTitle: 'Edit Scheduled Invoice',
  profileName: 'Profile Name',
  repeatEvery: 'Repeat Every',
  startOn: 'Start On',
  endsOn: 'Ends On',
  save: 'Save',
  cancel: 'Cancel',
};

export const RI_ERRORS = {
  customer: 'Select a customer.',
  name: 'Enter the Profile Name.',
  start: 'Enter a valid Start On date.',
  end: 'The end date cannot be earlier than the start date.',
  items: 'Please select an item',
};

/** Stand-ins for Books' API messages. */
export const RI_TOASTS = {
  created: 'The scheduled invoice has been created.',
  updated: 'The scheduled invoice has been updated.',
  deleted: 'The scheduled invoice has been deleted.',
  bulkDeleted: 'The selected scheduled invoices have been deleted.',
  stopped: 'The scheduled invoice has been stopped.',
  resumed: 'The scheduled invoice has been resumed.',
  invoiced: 'The invoice has been created.',
};

/* ── dates ─────────────────────────────────────────────────────────────────── */

const parse = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy, (mm || 1) - 1, dd || 1); };
const fmt = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
export const isDdMmYyyy = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d) && !Number.isNaN(parse(d).getTime());
export const dateTime = (d: string) => parse(d).getTime();

/** Every N of a unit, from the frequency. */
export const period = (p: Pick<RecurringProfile, 'frequency' | 'customEvery' | 'customUnit'>) => {
  if (p.frequency === 'custom') return { every: Math.max(1, Number(p.customEvery) || 1), unit: p.customUnit };
  const [n, unit] = p.frequency.split('-');
  return { every: Number(n) || 1, unit };
};

const addPeriod = (d: string, every: number, unit: string) => {
  const x = parse(d);
  if (unit === 'days') x.setDate(x.getDate() + every);
  else if (unit === 'weeks') x.setDate(x.getDate() + every * 7);
  else if (unit === 'months') x.setMonth(x.getMonth() + every);
  else x.setFullYear(x.getFullYear() + every);
  return fmt(x);
};

/** Books' `recurrence_frequency_formatted`. */
export function periodLabel(p: Pick<RecurringProfile, 'frequency' | 'customEvery' | 'customUnit'>) {
  const { every, unit } = period(p);
  const one: Record<string, string> = { days: 'Daily', weeks: 'Weekly', months: 'Monthly', years: 'Yearly' };
  if (every === 1) return one[unit] ?? '';
  return `Every ${every} ${CUSTOM_UNITS.find((u) => u.value === unit)?.label ?? ''}`;
}

/** The next invoice date: the start, or one period after the last invoice; none past the end. */
export function nextInvoiceDate(p: RecurringProfile): string {
  if (p.status !== 'active') return '';
  const { every, unit } = period(p);
  const next = p.lastInvoiceDate ? addPeriod(p.lastInvoiceDate, every, unit) : p.startDate;
  if (!p.neverExpires && p.endDate && dateTime(next) > dateTime(p.endDate)) return '';
  return next;
}
