import type { HistoryEntry } from './invoices';
import type { ContractItem } from './salescontracts';

/**
 * Purchase Contracts — Books' `purchasecontract` module (zohobooks_web
 * controllers/purchasecontracts/list.ts, new.ts, list/details.ts
 * `menuActionsList` / `navTabList` / `whatsNextObj`, templates/purchasecontracts/*,
 * i18n contracts.properties zb.purchase.contract.* / zb.contract.*). The nav
 * keeps the canon's "Purchase Agreements" id; Books calls the module Purchase
 * Contracts and every string here is Books' own.
 *
 * The org has purchase-contract approvals switched off, so Books' flow is
 * Draft → Publish (Save as Published) → Published → Mark as On Hold / Terminate,
 * and a contract past its end date is Expired. The records are this org's: its
 * vendors (data/vendors.ts) and its two purchasable items (data/items.ts), at
 * the rates the June bills were paid at. None has a purchase order yet, so
 * Related Transactions is empty — a contract never adds to Payables.
 */

export type PurchaseContractStatus = 'draft' | 'published' | 'active' | 'onhold' | 'terminated' | 'expired';

export interface PurchaseContract {
  id: string;
  number: string;
  title: string;
  reference: string;
  vendorId: string;
  currency: string;
  /** Contract Value — optional in Books; '' when not given. */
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
  status: PurchaseContractStatus;
  /** Reason for Termination / Reason for On Hold. */
  reason: string;
  owner: string;
  logs: HistoryEntry[];
}

const ME = 'Jenner Dopeson';
const unit = (key: string, itemId: string, u: string, price: string, description = ''): ContractItem => ({
  key, itemId, description, unit: u, method: 'unit', tiers: [{ key: `${key}-1`, start: '1', end: '1', price }],
});

export const PURCHASE_CONTRACTS: PurchaseContract[] = [
  {
    id: 'pc-1', number: 'PC-00001', title: 'Barcode Scanner Supply 2026-27', reference: 'KP/RC/2026-11', vendorId: 'ven-kavery',
    currency: 'INR', total: '300000.00', startDate: '01/11/2026', endDate: '31/10/2027', neverExpires: false, paymentTerms: 'net_15',
    reminder: '30', location: 'Chennai Warehouse', notes: 'Rate contract for handheld scanners across the warehouse roll-out.',
    items: [{
      key: 'pc1-a', itemId: 'item-scanner', description: 'Scanner, bulk carton of 10', unit: 'pcs', method: 'volume',
      tiers: [
        { key: 'pc1-a1', start: '1', end: '10', price: '3220.50' },
        { key: 'pc1-a2', start: '11', end: '50', price: '3050.00' },
        { key: 'pc1-a3', start: '51', end: '', price: '2900.00' },
      ],
    }],
    status: 'published', reason: '', owner: ME,
    logs: [
      { date: '28/10/2026', time: '12:10 PM', text: 'Purchase Contract published.', by: ME },
      { date: '28/10/2026', time: '11:52 AM', text: 'Purchase Contract created.', by: ME },
    ],
  },
  {
    id: 'pc-2', number: 'PC-00002', title: 'Thermal Label Rolls', reference: '', vendorId: 'ven-sundar',
    currency: 'INR', total: '64200.00', startDate: '01/11/2026', endDate: '31/10/2027', neverExpires: false, paymentTerms: 'net_30',
    reminder: '15', location: 'Chennai Warehouse', notes: '',
    items: [unit('pc2-a', 'item-labels', 'box', '535.00', '100 × 150 mm, 500 labels')],
    status: 'onhold', reason: 'Label stock is enough until the new warehouse opens.', owner: ME,
    logs: [
      { date: '24/11/2026', time: '05:30 PM', text: 'Purchase Contract marked as on hold.', by: ME },
      { date: '02/11/2026', time: '10:05 AM', text: 'Purchase Contract published.', by: ME },
      { date: '02/11/2026', time: '09:58 AM', text: 'Purchase Contract created.', by: ME },
    ],
  },
  {
    id: 'pc-3', number: 'PC-00003', title: 'Label Rolls — Kavery Packaging', reference: '', vendorId: 'ven-kavery',
    currency: 'INR', total: '', startDate: '01/01/2027', endDate: '', neverExpires: true, paymentTerms: 'net_15',
    reminder: '', location: 'Head Office', notes: '',
    items: [unit('pc3-a', 'item-labels', 'box', '510.00')],
    status: 'draft', reason: '', owner: ME,
    logs: [{ date: '05/12/2026', time: '03:44 PM', text: 'Purchase Contract created.', by: ME }],
  },
  {
    id: 'pc-4', number: 'PC-00004', title: 'Scanner Spares — Nilgiri Components', reference: 'NCPL-2026-044', vendorId: 'ven-nilgiri',
    currency: 'INR', total: '45000.00', startDate: '01/11/2026', endDate: '30/04/2027', neverExpires: false, paymentTerms: 'net_45',
    reminder: '', location: 'Head Office', notes: '',
    items: [unit('pc4-a', 'item-scanner', 'pcs', '3150.00')],
    status: 'terminated', reason: 'Kavery Packaging now supplies the scanners under PC-00001.', owner: ME,
    logs: [
      { date: '30/11/2026', time: '11:20 AM', text: 'Purchase Contract terminated.', by: ME },
      { date: '20/10/2026', time: '04:02 PM', text: 'Purchase Contract published.', by: ME },
      { date: '20/10/2026', time: '03:55 PM', text: 'Purchase Contract created.', by: ME },
    ],
  },
];

export const PC_STATUS_LABEL: Record<PurchaseContractStatus, string> = {
  draft: 'Draft', published: 'Published', active: 'Active', onhold: 'On Hold', terminated: 'Terminated', expired: 'Expired',
};

/** The list's status colour (details-item.js `labelClass`). */
export const PC_TEXT: Record<PurchaseContractStatus, string> = {
  draft: 'text-txn-draft', published: 'text-contract-approved', active: 'text-contract-approved',
  onhold: 'text-contract-pending', terminated: 'text-txn-rejected', expired: 'text-txn-void',
};

/** The fold badge (Constants.BADGE_STATUS_CLASS.purchasecontract). */
export const PC_BADGE: Record<PurchaseContractStatus, 'draft' | 'pending' | 'approved' | 'terminated' | 'void'> = {
  draft: 'draft', published: 'approved', active: 'approved', onhold: 'pending', terminated: 'terminated', expired: 'void',
};

export const PC_VIEWS = [
  { id: 'all', label: 'All Purchase Contracts' },
  { id: 'draft', label: 'Draft' },
  { id: 'published', label: 'Published' },
  { id: 'active', label: 'Active' },
  { id: 'onhold', label: 'On Hold' },
  { id: 'terminated', label: 'Terminated' },
  { id: 'expired', label: 'Expired' },
];

export const PC_COPY = {
  title: 'Purchase Contracts',
  newContract: 'New Purchase Contract',
  newLabel: 'New',
  refresh: 'Refresh List',
  //  Books has no intro page here — an empty list shows the table's own message.
  noData: 'There are no purchase contracts',
  // list columns
  colName: 'Contract Name',
  colNumber: 'Purchase Contract#',
  colVendor: 'Vendor Name',
  colStatus: 'Status',
  colEnd: 'End Date',
  colTotal: 'Contract Value',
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
  purchaseOrders: 'Purchase Orders',
  bills: 'Bills',
  noTxns: 'No transactions found',
  createPoDesc: 'Create a Purchase Order for this contract.',
  createPo: 'Create Purchase Order',
  edit: 'Edit',
  publish: 'Publish',
  markOnHold: 'Mark as On Hold',
  terminate: 'Terminate',
  delete: 'Delete',
  deleteTitle: 'Delete Contract',
  deleteConfirm: 'Are you sure you want to delete this contract?',
  publishTitle: 'Publish Contract?',
  publishConfirm: 'Once published, purchase orders can be created for the contract items.',
  terminateDesc: 'Please specify the reason for terminating this contract.',
  terminateReason: 'Reason for Termination',
  onHoldDesc: 'Please specify the reason for marking this contract as on hold.',
  onHoldReason: 'Reason for On Hold',
  confirm: 'Confirm',
  cancel: 'Cancel',
  // form
  newTitle: 'New Purchase Contract',
  editTitle: 'Edit Purchase Contract',
  basicDetails: 'Basic Details',
  contractName: 'Contract Name',
  namePlaceholder: 'Enter the Contract Name',
  contractNo: 'Purchase Contract#',
  noPlaceholder: 'Enter the Contract Number',
  reference: 'Reference Number',
  refPlaceholder: 'Enter the Reference Number',
  vendorName: 'Vendor Name',
  selectVendor: 'Select a Vendor',
  currency: 'Currency',
  contractValue: 'Contract Value',
  valuePlaceholder: 'Enter the Contract Value',
  duration: 'Contract Duration',
  startDate: 'Start Date',
  endDate: 'End Date',
  contractStart: 'Contract Start Date',
  contractEnd: 'Contract End Date',
  paymentTerms: 'Payment Terms',
  termsPlaceholder: 'Select a Payment Term',
  reminder: 'Renewal Reminder',
  days: 'days',
  reminderHelp: 'Reminders are sent as email and in-app notifications.',
  location: 'Location',
  internalNotes: 'Internal Notes',
  notesPlaceholder: 'Enter',
  itemDetails: 'Contract Items',
  saveDraft: 'Save as Draft',
  save: 'Save',
  savePublished: 'Save as Published',
  contractDocument: 'Contract Document',
  dropTitle: 'Drag & Drop or Upload Files',
  maxSize: 'Maximum File Size: 25MB',
  uploadFiles: 'Upload Files',
  autoNumber: 'Your contract numbers are set on auto-generate mode to save your time.',
  bulkAdd: 'Add Items in Bulk opens Books\' item picker, which is not part of this preview.',
};

export const PC_ERRORS = {
  number: 'Enter the Contract Number',
  name: 'Enter the Contract Name',
  vendor: 'Please select a vendor',
  start: 'Enter the Contract Start date',
  end: 'Enter the Contract End date',
  item: 'Enter a valid Item Name',
  price: 'Enter the Item Price',
  reminder: 'Enter a reminder value between 1 and 90.',
};

/** Books' API messages are server strings; these stand in for them. */
export const PC_TOASTS = {
  created: 'The purchase contract has been created.',
  updated: 'The purchase contract has been updated.',
  deleted: 'The purchase contract has been deleted.',
  published: 'The purchase contract has been published.',
  onHold: 'The purchase contract has been marked as on hold.',
  terminated: 'The purchase contract has been terminated.',
};

export const nextPurchaseContractNumber = (rows: PurchaseContract[]) => {
  const n = rows.reduce((m, r) => Math.max(m, Number(r.number.replace(/\D/g, '')) || 0), 0) + 1;
  return `PC-${String(n).padStart(5, '0')}`;
};
