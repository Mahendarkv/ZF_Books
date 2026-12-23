/**
 * Books' Items → Inventory Adjustments — sample data for this org (Meedium) and
 * Books' own option lists and strings (app/i18n/en: zb.inventory.adjustments,
 * zb.adjust.new / edit, zb.adjust.mode, zb.invent.adjust.quantity / value,
 * zb.rep.invent.availabel, zb.qty.new, zb.qty.adjust, zb.invent.value.*,
 * zb.invent.adjust.details, zb.invent.adjusted.items, zb.invent.err.*,
 * zb.invent.filter.quantity / value, zb.common.period filters).
 *
 * Only goods carry stock, so the lines use this org's two goods (data/items.ts):
 * the scanner and the (inactive) label roll. Reasons are Books' defaults (the
 * fixtures' "Stocktaking results" and "Stolen goods", plus "Damaged goods" and
 * "Inventory Revaluation").
 */

export type AdjustmentType = 'quantity' | 'value';
export type AdjustmentStatus = 'draft' | 'adjusted';

export interface AdjustmentLine {
  key: string;
  itemId: string;
  /** Quantity Available / Current Value when the line was written. */
  available: number;
  /** Quantity Adjusted / Adjusted Value (signed). */
  adjusted: string;
}

export interface Adjustment {
  id: string;
  type: AdjustmentType;
  reference: string;
  /** dd/mm/yyyy */
  date: string;
  account: string;
  reason: string;
  location: string;
  description: string;
  status: AdjustmentStatus;
  lines: AdjustmentLine[];
  createdBy: string;
  createdTime: string;
  modifiedBy: string;
  modifiedTime: string;
}

export const ADJUSTMENTS: Adjustment[] = [
  {
    id: 'adj-1', type: 'quantity', reference: 'ADJ-00001', date: '05/10/2026', account: 'Cost of Goods Sold',
    reason: 'Stocktaking results', location: 'Head Office', description: 'October cycle count at the head office store',
    status: 'adjusted', lines: [{ key: 'l1', itemId: 'item-scanner', available: 16, adjusted: '9' }],
    createdBy: 'Jenner Dopeson', createdTime: '05/10/2026 10:12 AM', modifiedBy: 'Jenner Dopeson', modifiedTime: '05/10/2026 10:14 AM',
  },
  {
    id: 'adj-2', type: 'quantity', reference: 'ADJ-00002', date: '18/11/2026', account: 'Cost of Goods Sold',
    reason: 'Damaged goods', location: 'Chennai Warehouse', description: '',
    status: 'draft', lines: [
      { key: 'l1', itemId: 'item-scanner', available: 25, adjusted: '-2' },
      { key: 'l2', itemId: 'item-labels', available: 120, adjusted: '-10' },
    ],
    createdBy: 'Jenner Dopeson', createdTime: '18/11/2026 04:40 PM', modifiedBy: 'Jenner Dopeson', modifiedTime: '18/11/2026 04:40 PM',
  },
  {
    id: 'adj-3', type: 'value', reference: '', date: '01/12/2026', account: 'Cost of Goods Sold',
    reason: 'Inventory Revaluation', location: 'Head Office', description: 'Scanner cost revised after the vendor price change',
    status: 'adjusted', lines: [{ key: 'l1', itemId: 'item-scanner', available: 80000, adjusted: '-5000' }],
    createdBy: 'Jenner Dopeson', createdTime: '01/12/2026 11:05 AM', modifiedBy: 'Jenner Dopeson', modifiedTime: '01/12/2026 11:05 AM',
  },
];

/** On hand today, per goods item, and its stock value (cost × quantity). */
export const STOCK: Record<string, { qty: number; value: number }> = {
  'item-scanner': { qty: 23, value: 73600 },
  'item-labels': { qty: 110, value: 57200 },
};

export const ADJUSTMENT_VIEWS = [
  { id: 'all', label: 'Inventory Adjustments' },
  { id: 'adjusted', label: 'Adjusted' },
  { id: 'draft', label: 'Draft' },
];

export const TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'quantity', label: 'By Quantity' },
  { id: 'value', label: 'By Value' },
];

export const PERIOD_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'quarter', label: 'This Quarter' },
  { id: 'year', label: 'This Year' },
];

export const REASONS = ['Stolen goods', 'Damaged goods', 'Stocktaking results', 'Inventory Revaluation'];
export const ADJUSTMENT_ACCOUNTS = ['Cost of Goods Sold', 'Inventory Asset', 'Stock Adjustment', 'Other Expenses'];
export const LOCATIONS = ['Head Office', 'Chennai Warehouse'];

/** Books' validation (models/items/inventoryadjustments.js). */
export const ADJUSTMENT_ERRORS = {
  item: 'Enter the valid item name or description.',
  qty: 'Please enter adjustment quantity',
  value: 'Please enter adjustment value',
  account: 'Please select an adjustment account',
  notes: 'Notes are a bit lengthy. Please shrink it so we can save it.',
  date: 'Please check the date.',
  reason: 'Please specify a reason for the adjustment',
  location: 'Select a location',
};

/** Books' toasts come from its server; these stand in for them. */
export const ADJUSTMENT_TOASTS = {
  added: 'Inventory Adjustment has been added.',
  updated: 'Inventory Adjustment has been updated.',
  converted: 'Inventory Adjustment has been converted to adjusted.',
  deleted: 'Inventory Adjustment has been deleted.',
};

export const ADJUSTMENT_COPY = {
  emptyTitle: 'Keep Your Inventory Accurate',
  emptyMessage: 'Adjust your inventory to ensure accurate quantity and value.',
  create: 'Create Adjustment',
  fifo: 'FIFO Cost Lot Tracking Report',
  deleteConfirm: 'Do you really want to delete the adjustment?',
  totalTooltip: 'The total cost represents the combined adjusted value of each item included in this adjustment.',
  descPlaceholder: 'Max. 500 characters',
  attach: 'Attach File(s) to inventory adjustment',
};

const toDate = (ddmmyyyy: string) => {
  const [d, m, y] = ddmmyyyy.split('/').map(Number);
  return new Date(y, m - 1, d);
};

/** Books' Period filter, against "today" (7 Dec 2026). */
export const inPeriod = (adj: Adjustment, period: string, today = new Date(2026, 11, 7)) => {
  if (period === 'all') return true;
  const dt = toDate(adj.date);
  if (period === 'today') return dt.toDateString() === today.toDateString();
  if (period === 'week') {
    const start = new Date(today); start.setDate(today.getDate() - today.getDay());
    return dt >= start && dt <= today;
  }
  if (period === 'month') return dt.getMonth() === today.getMonth() && dt.getFullYear() === today.getFullYear();
  if (period === 'quarter') return Math.floor(dt.getMonth() / 3) === Math.floor(today.getMonth() / 3) && dt.getFullYear() === today.getFullYear();
  return dt.getFullYear() === today.getFullYear();
};

/** "05/10/2026" — Books' date_formatted, in the org's dd/MM/yyyy (as every other list shows it). */
export const formatDate = (ddmmyyyy: string) => {
  const dt = toDate(ddmmyyyy);
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
