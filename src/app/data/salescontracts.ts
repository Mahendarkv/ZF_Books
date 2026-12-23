import { ME } from './invoices';
import type { HistoryEntry } from './invoices';

/**
 * Sales Contracts — Books' `salescontract` module (zohobooks_web
 * models/salescontract.ts, controllers/salescontracts/*, i18n contracts.properties,
 * mirage/factories/salescontract.js). The strings are Books' own; the records
 * are this org's: five contracts across the five customers, priced from the
 * org's four items. None of them has invoiced anything yet, so INV-000001 stays
 * the only invoice — "Convert to Invoice" makes a real one and links it here.
 *
 * The org has contract approvals switched on and Jenner is the approver, so the
 * whole Books flow shows: Draft → Submit for Approval → Pending Approval →
 * Approve / Reject → Approved → Convert / Terminate.
 */

export type ContractStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'terminated' | 'expired';

/** A contract line — one item and its price ranges (contractGrid.ts lays it on `ProductTable`). */
export interface ContractTier { key: string; start: string; end: string; price: string }
export interface ContractItem {
  key: string;
  itemId: string;
  description: string;
  unit: string;
  method: 'unit' | 'volume';
  tiers: ContractTier[];
}

export interface SalesContract {
  id: string;
  number: string;
  title: string;
  customerId: string;
  currency: string;
  /** Total Amount — optional in Books; '' when not given. */
  total: string;
  startDate: string;
  endDate: string;
  neverExpires: boolean;
  paymentTerms: string;
  /** Renewal Reminder, in days; '' for none. */
  reminder: string;
  location: string;
  notes: string;
  items: ContractItem[];
  status: ContractStatus;
  terminationReason: string;
  owner: string;
  logs: HistoryEntry[];
  /** Invoices made from it (Convert to Invoice). */
  invoiceIds: string[];
}

const unit = (key: string, itemId: string, u: string, price: string, description = ''): ContractItem => ({
  key, itemId, description, unit: u, method: 'unit', tiers: [{ key: `${key}-1`, start: '1', end: '1', price }],
});

export const SALES_CONTRACTS: SalesContract[] = [
  {
    id: 'sc-1', number: 'SC-00001', title: 'Logistics Consulting Retainer 2026-27', customerId: 'cus-kaveri', currency: 'INR',
    total: '132000.00', startDate: '01/10/2026', endDate: '30/09/2027', neverExpires: false, paymentTerms: 'due_on_receipt',
    reminder: '30', location: 'Head Office', notes: 'Monthly consulting retainer, billed per hour at the contracted rate.',
    items: [unit('sc1-a', 'item-consulting', 'hrs', '11000.00', 'Supply chain and logistics consulting')],
    status: 'approved', terminationReason: '', owner: ME, invoiceIds: [],
    logs: [
      { date: '02/10/2026', time: '11:05 AM', text: 'Sales Contract approved.', by: ME },
      { date: '01/10/2026', time: '04:40 PM', text: 'Sales Contract submitted for approval.', by: ME },
      { date: '01/10/2026', time: '04:32 PM', text: 'Sales Contract created.', by: ME },
    ],
  },
  {
    id: 'sc-2', number: 'SC-00002', title: 'Barcode Scanner Supply', customerId: 'cus-meridian', currency: 'INR',
    total: '450000.00', startDate: '01/12/2026', endDate: '30/11/2027', neverExpires: false, paymentTerms: 'net_30',
    reminder: '15', location: 'Chennai Warehouse', notes: 'Volume pricing for the warehouse scanner roll-out across three sites.',
    items: [
      {
        key: 'sc2-a', itemId: 'item-scanner', description: 'Handheld 1D/2D scanner', unit: 'pcs', method: 'volume',
        tiers: [
          { key: 'sc2-a1', start: '1', end: '10', price: '4500.00' },
          { key: 'sc2-a2', start: '11', end: '50', price: '4200.00' },
          { key: 'sc2-a3', start: '51', end: '', price: '3900.00' },
        ],
      },
      unit('sc2-b', 'item-labels', 'box', '850.00'),
    ],
    status: 'pending_approval', terminationReason: '', owner: ME, invoiceIds: [],
    logs: [
      { date: '05/12/2026', time: '03:18 PM', text: 'Sales Contract submitted for approval.', by: ME },
      { date: '05/12/2026', time: '03:12 PM', text: 'Sales Contract created.', by: ME },
    ],
  },
  {
    id: 'sc-3', number: 'SC-00003', title: 'Annual Maintenance — Anantha Foods', customerId: 'cus-anantha', currency: 'INR',
    total: '', startDate: '01/01/2027', endDate: '', neverExpires: true, paymentTerms: 'net_15',
    reminder: '', location: 'Head Office', notes: '',
    items: [unit('sc3-a', 'item-amc', '', '25000.00', 'Annual maintenance of the packing-line scanners')],
    status: 'draft', terminationReason: '', owner: ME, invoiceIds: [],
    logs: [{ date: '06/12/2026', time: '12:40 PM', text: 'Sales Contract created.', by: ME }],
  },
  {
    id: 'sc-4', number: 'SC-00004', title: 'Thermal Label Supply', customerId: 'cus-payal', currency: 'INR',
    total: '96000.00', startDate: '01/06/2026', endDate: '31/05/2027', neverExpires: false, paymentTerms: 'net_30',
    reminder: '30', location: 'Chennai Warehouse', notes: '',
    items: [{
      key: 'sc4-a', itemId: 'item-labels', description: '', unit: 'box', method: 'volume',
      tiers: [
        { key: 'sc4-a1', start: '1', end: '100', price: '850.00' },
        { key: 'sc4-a2', start: '101', end: '', price: '800.00' },
      ],
    }],
    status: 'terminated', terminationReason: 'The customer moved label printing in-house.', owner: ME, invoiceIds: [],
    logs: [
      { date: '20/11/2026', time: '10:02 AM', text: 'Sales Contract terminated.', by: ME },
      { date: '29/05/2026', time: '09:45 AM', text: 'Sales Contract approved.', by: ME },
      { date: '28/05/2026', time: '05:10 PM', text: 'Sales Contract submitted for approval.', by: ME },
      { date: '28/05/2026', time: '05:02 PM', text: 'Sales Contract created.', by: ME },
    ],
  },
  {
    id: 'sc-5', number: 'SC-00005', title: 'Q3 Advisory Engagement', customerId: 'cus-trisha', currency: 'INR',
    total: '40000.00', startDate: '01/07/2026', endDate: '30/09/2026', neverExpires: false, paymentTerms: 'due_on_receipt',
    reminder: '', location: 'Head Office', notes: '',
    items: [unit('sc5-a', 'item-consulting', 'hrs', '10000.00')],
    status: 'expired', terminationReason: '', owner: ME, invoiceIds: [],
    logs: [
      { date: '30/09/2026', time: '11:59 PM', text: 'Sales Contract expired.', by: 'System' },
      { date: '02/07/2026', time: '10:20 AM', text: 'Sales Contract approved.', by: ME },
      { date: '01/07/2026', time: '06:15 PM', text: 'Sales Contract submitted for approval.', by: ME },
      { date: '01/07/2026', time: '06:08 PM', text: 'Sales Contract created.', by: ME },
    ],
  },
];

export const SC_STATUS_LABEL: Record<ContractStatus, string> = {
  draft: 'Draft', pending_approval: 'Pending Approval', approved: 'Approved', rejected: 'Rejected',
  terminated: 'Terminated', expired: 'Expired',
};

/** The list's status colour (details-item.js `labelClass`). */
export const SC_TEXT: Record<ContractStatus, string> = {
  draft: 'text-txn-draft', pending_approval: 'text-contract-pending', approved: 'text-contract-approved',
  rejected: 'text-txn-void', terminated: 'text-txn-rejected', expired: 'text-txn-void',
};

/** The fold badge (Constants.BADGE_STATUS_CLASS.salescontract). */
export const SC_BADGE: Record<ContractStatus, 'draft' | 'pending' | 'approved' | 'terminated' | 'void'> = {
  draft: 'draft', pending_approval: 'pending', approved: 'approved', rejected: 'void', terminated: 'terminated', expired: 'void',
};

export const SC_VIEWS = [
  { id: 'all', label: 'All Sales Contracts' },
  { id: 'draft', label: 'Draft' },
  { id: 'pending_approval', label: 'Pending Approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'terminated', label: 'Terminated' },
  { id: 'expired', label: 'Expired' },
];

export const SC_CURRENCIES = [{ value: 'INR', label: 'INR- Indian Rupee' }];
export const SC_LOCATIONS = [{ value: 'Head Office', label: 'Head Office' }, { value: 'Chennai Warehouse', label: 'Chennai Warehouse' }];
export const SC_UNITS = ['box', 'cm', 'dz', 'ft', 'g', 'hrs', 'in', 'kg', 'km', 'lb', 'm', 'mg', 'ml', 'nos', 'pcs']
  .map((u) => ({ value: u, label: u }));

export const SC_COPY = {
  title: 'Sales Contracts',
  newContract: 'New Sales Contract',
  newLabel: 'New',
  refresh: 'Refresh List',
  emptyTitle: 'Start Managing Your Sales Activities!',
  emptyMessage: 'Create, customize and send professional Sales Contract.',
  noData: 'There are no sales contracts',
  // list columns (server-driven custom view; Books' column keys)
  colName: 'Contract Name',
  colNumber: 'Contract#',
  colCustomer: 'Customer Name',
  colStatus: 'Status',
  colEnd: 'End Date',
  colTotal: 'Total Amount',
  neverExpires: 'Never Expires',
  // details
  overview: 'Overview',
  items: 'Contract Items',
  related: 'Related Transactions',
  logs: 'Activity Logs',
  details: 'Contract details',
  notes: 'Notes',
  value: 'Contract Value',
  termType: 'Payment Term Type',
  itemsList: 'Items List',
  filterBy: 'Filter By',
  invoices: 'Invoices',
  salesOrders: 'Sales Orders',
  noTxns: 'No transactions found',
  edit: 'Edit',
  clone: 'Clone',
  convert: 'Convert',
  convertInvoice: 'Convert to Invoice',
  salesOrder: 'Sales Order',
  submit: 'Submit for Approval',
  approve: 'Approve',
  reject: 'Reject',
  terminate: 'Terminate',
  delete: 'Delete',
  deleteTitle: 'Delete Contract',
  deleteConfirm: 'Are you sure you want to delete this contract?',
  terminateDesc: 'Please specify the reason for terminating this contract.',
  terminateReason: 'Reason for Termination',
  confirm: 'Confirm',
  cancel: 'Cancel',
  // form
  newTitle: 'New Sales Contract',
  editTitle: 'Edit Sales Contract',
  cloneTitle: 'Clone Sales Contract',
  basicDetails: 'Basic Details',
  contractName: 'Contract Name',
  namePlaceholder: 'Enter the Contract Name',
  contractNo: 'Contract#',
  noPlaceholder: 'Enter the Contract Number',
  customerName: 'Customer Name',
  selectCustomer: 'Select a Customer',
  currency: 'Currency',
  totalAmount: 'Total Amount',
  duration: 'Contract Duration',
  startDate: 'Start Date',
  endDate: 'End Date',
  contractStart: 'Contract Start Date',
  contractEnd: 'Contract End Date',
  paymentTerms: 'Payment Terms',
  reminder: 'Renewal Reminder',
  days: 'days',
  reminderHelp: 'Reminders are sent as email and in-app notifications.',
  location: 'Location',
  internalNotes: 'Internal Notes',
  notesPlaceholder: 'Enter',
  itemDetails: 'Item Details',
  saveDraft: 'Save as Draft',
  save: 'Save',
  saveSubmit: 'Save and Submit',
  saveApprove: 'Save and Approve',
  contractDocument: 'Contract Document',
  dropTitle: 'Drag & Drop or Upload Files',
  maxSize: 'Maximum File Size: 25MB',
  uploadFiles: 'Upload Files',
  autoNumber: 'Your contract numbers are set on auto-generate mode to save your time.',
  bulkAdd: 'Add Items in Bulk opens Books\' item picker, which is not part of this preview.',
  salesOrderNote: 'Sales Orders keep their own list, so the new sales order starts blank here — pick the contract\'s customer and items.',
};

export const SC_ERRORS = {
  number: 'Enter the Contract Number',
  name: 'Enter the Contract Name',
  customer: 'Select a Customer',
  start: 'Enter the Contract Start date',
  end: 'Enter the Contract End date',
  item: 'Enter a valid Item Name',
  price: 'Enter the Item Price',
  reminder: 'Enter a reminder value between 1 and 90.',
};

/** Books' API messages are server strings; these stand in for them. */
export const SC_TOASTS = {
  created: 'The sales contract has been created.',
  updated: 'The sales contract has been updated.',
  deleted: 'The sales contract has been deleted.',
  submitted: 'The sales contract has been submitted for approval.',
  approved: 'The sales contract has been approved.',
  rejected: 'The sales contract has been rejected.',
  terminated: 'The sales contract has been terminated.',
};

export const nextContractNumber = (rows: SalesContract[]) => {
  const n = rows.reduce((m, r) => Math.max(m, Number(r.number.replace(/\D/g, '')) || 0), 0) + 1;
  return `SC-${String(n).padStart(5, '0')}`;
};
