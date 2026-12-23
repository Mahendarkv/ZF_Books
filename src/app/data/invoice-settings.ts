/**
 * SETTINGS › SALES › INVOICES — module and sub-module preferences.
 * Source: the Catalyst "Submodule UX V2 · Zoho ERP" prototype (round 13): the
 * Invoices › Preferences tab, the Preferences drawer, and the sub-module
 * Overview's "inherits the preferences" note. Words are the prototype's.
 *
 * Invoices and its sub-modules share ONE set of preferences — that is the
 * design, so there is one `InvoicePrefs` value, not one per module.
 */

export interface InvoicePrefs {
  editSent: boolean;
  expRcpt: boolean;
  orderNo: 'so' | 'soref';
  earlyDisc: boolean;
  installments: boolean;
  payNotify: boolean;
  payReceipt: boolean;
  payThanks: boolean;
  qr: boolean;
  zeroHide: boolean;
  setupFee: string;
  terms: string;
  notes: string;
}

export const PREF_DEFAULTS: InvoicePrefs = {
  editSent: true, expRcpt: false, orderNo: 'so', earlyDisc: false, installments: false,
  payNotify: true, payReceipt: false, payThanks: false, qr: false, zeroHide: false,
  setupFee: 'Setup Fee', terms: '', notes: 'Thanks for your business.',
};

export const INVOICE_TABS = [
  ['preferences', 'Preferences'], ['approvals', 'Approvals'], ['fields', 'Fields & Tables'],
  ['layouts', 'Layouts'], ['submodules', 'Sub-Modules'], ['validation', 'Validation Rules'],
  ['locking', 'Record Locking'], ['buttons', 'Buttons'], ['related', 'Related Lists'],
].map(([id, label]) => ({ id, label }));

export type SubStatus = 'success' | 'draft' | 'inactive';

export const SUB_STATUS_LABEL: Record<SubStatus, string> = { success: 'Active', draft: 'Draft', inactive: 'Inactive' };

export interface SubLayout {
  id: string;
  name: string;
  status: SubStatus;
  isDefault: boolean;
  assignedTo: string;
  updated: string;
  by: string;
}

export interface SubModule {
  id: string;
  name: string;
  plural: string;
  desc: string;
  status: SubStatus;
  /** Roles that can open it — names only; per-role permissions are phase 5. */
  roles: string[];
  layouts: SubLayout[];
  created: string;
}

const layout = (id: string, name: string, isDefault: boolean, assignedTo: string, updated: string, by: string): SubLayout => (
  { id, name, status: 'success', isDefault, assignedTo, updated, by }
);

export const SUB_MODULES: SubModule[] = [
  {
    id: 'sm_maint', name: 'Maintenance Invoice', plural: 'Maintenance Invoices', desc: 'Invoices raised for AMC and repair visits.', status: 'success',
    roles: ['Admin', 'Accountant', 'Accounts Receivable Manager', 'Service Technician'],
    layouts: [
      layout('L_maint', 'Layout 1', true, 'Admin, Accountant, Accounts Receivable Manager, Service Technician', '02 Dec 2026', 'Aswin'),
      layout('L_maint_visit', 'Site Visit', false, 'Admin, Accounts Receivable Manager, Service Technician', '03 Dec 2026', 'Meena S'),
    ],
    created: '18 Nov 2026',
  },
  {
    id: 'sm_service', name: 'Service Invoice', plural: 'Service Invoices', desc: 'Invoices for one-off service jobs.', status: 'success',
    roles: ['Admin', 'Accountant', 'Sales Manager', 'Sales Executive', 'Auditor'],
    layouts: [layout('L_service', 'Layout 1', true, 'Admin, Accountant, Sales Manager, Sales Executive, Auditor', '24 Nov 2026', 'Aswin')],
    created: '24 Nov 2026',
  },
  {
    id: 'sm_mo', name: 'MO Invoice', plural: 'MO Invoices', desc: 'Invoices raised against manufacturing orders.', status: 'success',
    roles: ['Admin', 'Accounts Receivable Manager', 'Production Manager'],
    layouts: [layout('L_mo', 'Layout 1', true, 'Admin, Accounts Receivable Manager, Production Manager', '01 Dec 2026', 'Aswin')],
    created: '01 Dec 2026',
  },
];

/** The prototype's autoPlural: "Maintenance Invoice" → "Maintenance Invoices". */
export function autoPlural(s: string): string {
  const v = s.trim();
  if (!v) return '';
  if (/[^aeiou]y$/i.test(v)) return `${v.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/i.test(v)) return `${v}es`;
  return `${v}s`;
}

export interface InvoiceField { id: string; label: string; type: string; sys: boolean; mandatory: boolean }

export const INVOICE_FIELDS: InvoiceField[] = [
  { id: 'f_customer', label: 'Customer Name', type: 'Lookup', sys: true, mandatory: true },
  { id: 'f_location', label: 'Location', type: 'Dropdown', sys: true, mandatory: false },
  { id: 'f_invno', label: 'Invoice#', type: 'Auto-Generate Number', sys: true, mandatory: true },
  { id: 'f_order', label: 'Order Number', type: 'Single Line Text', sys: true, mandatory: false },
  { id: 'f_invdate', label: 'Invoice Date', type: 'Date', sys: true, mandatory: true },
  { id: 'f_terms', label: 'Terms', type: 'Dropdown', sys: true, mandatory: false },
  { id: 'f_duedate', label: 'Due Date', type: 'Date', sys: true, mandatory: false },
  { id: 'f_ar', label: 'Accounts Receivable', type: 'Dropdown', sys: true, mandatory: false },
  { id: 'f_sales', label: 'Salesperson', type: 'Dropdown', sys: true, mandatory: false },
  { id: 'f_subject', label: 'Subject', type: 'Multi-line Text', sys: true, mandatory: false },
  { id: 'f_project', label: 'Project Name', type: 'Lookup', sys: true, mandatory: false },
  { id: 'f_quote', label: 'Quote Reference', type: 'Lookup', sys: false, mandatory: false },
  { id: 'f_txlevel', label: 'Transaction Level', type: 'Dropdown', sys: false, mandatory: false },
  { id: 'f_mode', label: 'Delivery Mode', type: 'Dropdown', sys: false, mandatory: false },
  { id: 'f_contract', label: 'Service Contract #', type: 'Single Line Text', sys: false, mandatory: false },
  { id: 'f_visit', label: 'Site Visit Date', type: 'Date', sys: false, mandatory: true },
  { id: 'f_tech', label: 'Technician', type: 'Dropdown', sys: false, mandatory: false },
  { id: 'f_warranty', label: 'Warranty Status', type: 'Dropdown', sys: false, mandatory: false },
  { id: 'f_serial', label: 'Machine Serial No.', type: 'Single Line Text', sys: false, mandatory: false },
  { id: 'f_ponum', label: 'Customer PO Reference', type: 'Single Line Text', sys: false, mandatory: false },
  { id: 'f_mo', label: 'Manufacturing Order', type: 'Lookup', sys: false, mandatory: false },
];
