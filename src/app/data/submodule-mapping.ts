/**
 * SUBMODULE MAPPING — the data behind Settings → Quotes / Sales Orders →
 * Preferences → "Submodule mapping", and the rules a sales order follows when
 * it is converted. Figma: Records Cycle Mapping — Submodule, "Covert Sub Module
 * case" (quotes 5:2, sales orders 17:2, Manage rules 18:2, Configure rule 18:429).
 *
 * Application data, not design data: which submodules exist and what they map
 * to is the customer's configuration. The canon owns how it looks.
 */

export type MappingModule = 'quote' | 'sales-order';

export interface MappingRow {
  id: string;
  /** The source submodule — a quote or sales order type. */
  source: string;
  /** The invoice submodule it creates while converting; '' = not mapped. */
  target: string;
  /** The rule it follows (sales orders only); '' = no rule chosen. */
  rule: string;
  /** Which layouts of the source / target are part of the conversion. [ALL_LAYOUTS] = every one. */
  sourceLayouts: string[];
  targetLayouts: string[];
}

/**
 * Version 2 of the mapping: one row per SOURCE LAYOUT of each selected
 * submodule, each converting to ONE destination layout of a destination
 * submodule, with its own rule / status.
 */
export interface LayoutMappingRow {
  id: string;
  source: string;
  sourceLayout: string;
  target: string;
  targetLayout: string;
  rule: string;
}

export const ALL_LAYOUTS = '__all-layouts__';

/**
 * Layouts each submodule offers. Placeholder: the real list comes from that
 * submodule's Layouts page. One layout means there is nothing to choose.
 */
export const SUBMODULE_LAYOUTS: Record<string, string[]> = {
  'Service Quote': ['Layout 1', 'Layout 2', 'Layout 3'],
  'Maintenance Quote': ['Layout 1', 'Layout 2'],
  'Fabrication Quote': ['Layout 1'],
  'Design Quote': ['Layout 1'],
  'Standard Sales Order': ['Layout 1', 'Layout 2'],
  'Marketplace Sales Order': ['Layout 1'],
  'Wholesale Sales Order': ['Layout 1', 'Layout 2'],
  'Backorder Sales Order': ['Layout 1'],
  'Standard Invoice': ['Layout 1'],
  'Marketplace Invoice': ['Layout 1', 'Layout 2'],
  'Service Invoice': ['Layout 1', 'Layout 2', 'Layout 3'],
  'Maintenance Invoice': ['Layout 1', 'Layout 2'],
};

export const layoutsOf = (submodule: string): string[] => SUBMODULE_LAYOUTS[submodule] ?? ['Layout 1'];

/** What a freshly chosen submodule starts with: its only layout, or all of them. */
export const defaultLayouts = (submodule: string): string[] =>
  (layoutsOf(submodule).length === 1 ? layoutsOf(submodule) : [ALL_LAYOUTS]);

/** "Layout 1 & 2", "Layout 1, 2 & 3" or "All layouts" — how a selection reads in a sentence. */
export function layoutPhrase(sel: string[]): string {
  if (sel.length === 0) return 'no layout';
  if (sel.includes(ALL_LAYOUTS)) return 'All layouts';
  const nums = sel.map((l) => l.replace('Layout ', ''));
  const head = nums.slice(0, -1).join(', ');
  return `Layout ${head ? `${head} & ` : ''}${nums[nums.length - 1]}`;
}

export interface ConversionRule {
  id: string;
  name: string;
  createInvoice: boolean;
  markAsSent: boolean;
  recordPayment: boolean;
  paymentMode: string;
  depositTo: string;
  createPackage: boolean;
  createShipment: boolean;
  carrier: string;
  status: string;
}

export const INVOICE_SUBMODULES = [
  'Standard Invoice', 'Marketplace Invoice', 'Service Invoice', 'Maintenance Invoice',
];

export const QUOTE_ROWS: MappingRow[] = [
  { id: 'q1', source: 'Service Quote', target: 'Service Invoice', rule: 'Open and mail sent', sourceLayouts: ['Layout 1', 'Layout 2'], targetLayouts: ['Layout 1', 'Layout 2'] },
  { id: 'q2', source: 'Maintenance Quote', target: 'Maintenance Invoice', rule: 'Draft', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
  { id: 'q3', source: 'Fabrication Quote', target: '', rule: '', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
  { id: 'q4', source: 'Design Quote', target: '', rule: '', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
];

export const SALES_ORDER_ROWS: MappingRow[] = [
  { id: 's1', source: 'Standard Sales Order', target: 'Standard Invoice', rule: 'invoice-package-shipment', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
  { id: 's2', source: 'Marketplace Sales Order', target: 'Marketplace Invoice', rule: 'marketplace-airways', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
  { id: 's3', source: 'Wholesale Sales Order', target: '', rule: '', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
  { id: 's4', source: 'Backorder Sales Order', target: '', rule: '', sourceLayouts: [ALL_LAYOUTS], targetLayouts: [ALL_LAYOUTS] },
];

/** Every source submodule that can be chosen in a row's first column. */
export const SOURCE_SUBMODULES: Record<MappingModule, string[]> = {
  quote: ['Service Quote', 'Maintenance Quote', 'Fabrication Quote', 'Design Quote'],
  'sales-order': ['Standard Sales Order', 'Marketplace Sales Order', 'Wholesale Sales Order', 'Backorder Sales Order'],
};

export const INITIAL_RULES: ConversionRule[] = [
  {
    id: 'invoice-only', name: 'Invoice only',
    createInvoice: true, markAsSent: false, recordPayment: false, paymentMode: '', depositTo: '',
    createPackage: false, createShipment: false, carrier: '', status: '',
  },
  {
    id: 'invoice-package-shipment', name: 'Invoice, package & shipment',
    createInvoice: true, markAsSent: true, recordPayment: true, paymentMode: 'Cash', depositTo: 'Dunder Mifflin',
    createPackage: true, createShipment: true, carrier: 'Airways', status: 'Shipped',
  },
  {
    id: 'marketplace-airways', name: 'Marketplace - Airways',
    createInvoice: true, markAsSent: true, recordPayment: false, paymentMode: '', depositTo: '',
    createPackage: true, createShipment: true, carrier: 'Airways', status: 'Shipped',
  },
];

export const PAYMENT_MODES = ['Cash', 'Cheque', 'Bank Transfer', 'Credit Card'];
export const DEPOSIT_ACCOUNTS = ['Dunder Mifflin', 'Petty Cash', 'Undeposited Funds'];
export const CARRIERS = ['Airways', 'Road Express', 'Sea Freight'];
export const SHIPMENT_STATUSES = ['Shipped', 'Delivered', 'In transit'];

const tabs = (labels: string[]) =>
  labels.map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label }));

/** The tab strip under each page title, in Books' order. */
export const MODULE_TABS: Record<MappingModule, { id: string; label: string }[]> = {
  quote: tabs(['Preferences', 'Approvals', 'Fields', 'Validation Rules', 'Conversion Cycle', 'Record Locking', 'Buttons', 'Related Lists', 'Statuses']),
  'sales-order': tabs(['Preferences', 'Approvals', 'Fields', 'Sales Order Cycle', 'Validation Rules', 'Conversion Cycle', 'Record Locking', 'Statuses', 'Buttons', 'Related Lists']),
};

/** Quote cycle: the status an invoice is created in once a quote is accepted. */
export const CYCLE_STATUSES = ['Draft', 'Open', 'Open and mail sent'];

/** The rows a freshly selected source submodule contributes: one per layout it has. */
export const layoutRowsOf = (source: string): LayoutMappingRow[] =>
  layoutsOf(source).map((sourceLayout) => ({
    id: `${source}|${sourceLayout}`, source, sourceLayout, target: '', targetLayout: '', rule: '',
  }));

/** What a quote can be converted into, and the status the created record starts in. */
export type MappingTarget = 'invoice' | 'sales-order';
export const SALES_ORDER_STATUSES = ['Draft', 'Open', 'Confirmed'];
