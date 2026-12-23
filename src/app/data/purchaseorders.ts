/**
 * Books' Purchases → Purchase Orders — this org's purchase orders and Books'
 * strings (zohobooks_web templates/purchaseorders/*, app/i18n/en: zb.po.*,
 * zb.common.shipmentpreference "Shipment Preference", zb.common.cancelled
 * "Canceled"). Numbers are PO-00001…, Books' default.
 *
 * A purchase order is a non-posting document: it never reaches the ledger, so
 * none of these touches Home, the P&L or the Balance Sheet. None is billed yet —
 * the org has no bills (Total Payables ₹0.00) — so every order's Billed Status
 * is the hollow dot. Kavery Packaging bills from Karnataka (IGST); Sundar
 * Metalworks and Nilgiri Components from Tamil Nadu (CGST + SGST); Deccan
 * Logistics from Telangana (IGST). Item rates are the items' purchase rates
 * (data/items.ts).
 */
import type { TxnLine } from './sales-txn';
import type { Progress } from './salesorders';

export type PoStatus = 'draft' | 'issued' | 'closed' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  number: string;
  reference: string;
  vendorId: string;
  /** Delivery Address: the org's own address, or a customer's (drop-ship). */
  deliverTo: 'organization' | 'customer';
  deliverCustomerId: string;
  date: string;
  deliveryDate: string;
  paymentTerms: string;
  shipmentPreference: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  notes: string;
  terms: string;
  status: PoStatus;
  billed: Progress;
}

const line = (key: string, itemId: string, qty: string, rate: string, tax: string, description = ''): TxnLine => ({
  key, itemId, description, qty, rate, discount: '0', tax,
});

export const PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'po-1', number: 'PO-00001', reference: 'REQ-0412', vendorId: 'ven-kavery', deliverTo: 'organization', deliverCustomerId: '',
    date: '20/10/2026', deliveryDate: '30/10/2026', paymentTerms: 'net_15', shipmentPreference: 'Road',
    lines: [line('l1', 'item-scanner', '10.00', '3200.00', 'IGST18', 'Scanner, bulk carton of 10')],
    discount: '0', adjustment: '0', notes: '', terms: '', status: 'issued', billed: 'none',
  },
  {
    id: 'po-2', number: 'PO-00002', reference: '', vendorId: 'ven-sundar', deliverTo: 'organization', deliverCustomerId: '',
    date: '12/11/2026', deliveryDate: '26/11/2026', paymentTerms: 'net_30', shipmentPreference: 'Courier',
    lines: [line('l1', 'item-labels', '20.00', '520.00', 'GST12')],
    discount: '0', adjustment: '0', notes: '', terms: '', status: 'issued', billed: 'none',
  },
  {
    id: 'po-3', number: 'PO-00003', reference: 'REQ-0431', vendorId: 'ven-deccan', deliverTo: 'customer', deliverCustomerId: 'cus-kaveri',
    date: '02/11/2026', deliveryDate: '09/11/2026', paymentTerms: 'due_on_receipt', shipmentPreference: 'Road',
    lines: [line('l1', 'item-scanner', '2.00', '3200.00', 'IGST18')],
    discount: '0', adjustment: '0', notes: '', terms: '', status: 'cancelled', billed: 'none',
  },
  {
    id: 'po-4', number: 'PO-00004', reference: '', vendorId: 'ven-nilgiri', deliverTo: 'organization', deliverCustomerId: '',
    date: '03/12/2026', deliveryDate: '17/12/2026', paymentTerms: 'net_45', shipmentPreference: '',
    lines: [line('l1', 'item-labels', '40.00', '520.00', 'GST12'), line('l2', 'item-scanner', '4.00', '3200.00', 'GST18')],
    discount: '0', adjustment: '0', notes: '', terms: '', status: 'draft', billed: 'none',
  },
];

export const PO_VIEWS = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'pending_approval', label: 'Pending Approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'issued', label: 'Issued' },
  { id: 'billed', label: 'Billed' },
  { id: 'partially_billed', label: 'Partially Billed' },
  { id: 'closed', label: 'Closed' },
  { id: 'cancelled', label: 'Canceled' },
  { id: 'tobebilled', label: 'Yet to Be Billed' },
];

export const PO_STATUS: Record<PoStatus, string> = { draft: 'Draft', issued: 'Issued', closed: 'Closed', cancelled: 'Canceled' };

export const SHIPMENT_PREFERENCES = ['Courier', 'Road', 'Air', 'Rail', 'Hand Delivery'].map((d) => ({ value: d, label: d }));

export const PO_COPY = {
  newPo: 'New Purchase Order',
  editPo: 'Edit Purchase Order',
  po: 'Purchase Order',
  poNumber: 'Purchase Order#',
  vendorName: 'Vendor Name',
  selectVendor: 'Select a Vendor',
  deliveryAddress: 'Delivery Address',
  organization: 'Organization',
  customer: 'Customer',
  deliverTo: 'Deliver To',
  vendorAddress: 'Vendor Address',
  date: 'Date',
  deliveryDate: 'Delivery Date',
  expectedDeliveryDate: 'Expected Delivery Date',
  paymentTerms: 'Payment Terms',
  shipmentPreference: 'Shipment Preference',
  shipmentHelp: 'Choose the shipment preference or type to add',
  sourceOfSupply: 'Source of Supply',
  destinationOfSupply: 'Destination of Supply',
  notesHelp: 'Will be displayed on purchase order',
  status: 'Status',
  billedStatus: 'Billed Status',
  issued: 'Issued',
  markIssued: 'Mark as Issued',
  markCancelled: 'Mark as Canceled',
  convertToBill: 'Convert to Bill',
  sendTitle: 'Send Purchase Order',
  sendDesc: 'Send this purchase order to your vendor or mark it as issued.',
  importPos: 'Import Purchase Orders',
  exportPos: 'Export Purchase Orders',
  emptyTitle: 'Start Managing Your Purchase Activities!',
  emptyMessage: 'Create, customize, and send professional Purchase Orders to your vendors.',
  emptyAction: 'Create New Purchase Order',
  noData: 'There are no Purchase Orders',
  // Books' client-side validation
  vendorEmpty: 'Select a vendor.',
  itemEmpty: 'Select an item in the item table.',
  dateOrder: 'The delivery date cannot be earlier than the purchase order date.',
  // stand-ins — Books' toasts come from its server
  added: 'The purchase order has been created.',
  updated: 'The purchase order has been updated.',
  issuedToast: 'The purchase order has been marked as issued.',
  cancelled: 'The purchase order has been marked as canceled.',
  deleted: 'The purchase order has been deleted.',
  deleteConfirm: 'Are you sure you want to delete this purchase order?',
};
