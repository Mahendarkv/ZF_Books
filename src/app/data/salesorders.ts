/**
 * Books' Sales → Sales Orders — sample orders for this org and Books' strings
 * (zohobooks_web app/i18n/en: zb.so.expectedshipdate "Expected Shipment Date",
 * zb.so.deliverymethod "Delivery Method", zb.db.orderstatus "Order Status",
 * zb.common.invoiced / zb.common.payment / zb.common.shipped). Numbers are
 * SO-00001…, Books' default for India. Views and columns are Books' server
 * defaults.
 */
import type { TxnLine } from './sales-txn';

export type SoStatus = 'draft' | 'confirmed' | 'closed' | 'void';
export type Progress = 'none' | 'partial' | 'full';

export interface SalesOrder {
  id: string;
  number: string;
  reference: string;
  customerId: string;
  date: string;
  shipmentDate: string;
  paymentTerms: string;
  deliveryMethod: string;
  salesperson: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  notes: string;
  terms: string;
  status: SoStatus;
  invoiced: Progress;
  paid: Progress;
}

const line = (key: string, itemId: string, qty: string, rate: string, tax: string, description = ''): TxnLine => ({
  key, itemId, description, qty, rate, discount: '0', tax,
});

export const SALES_ORDERS: SalesOrder[] = [
  {
    id: 'so-1', number: 'SO-00001', reference: 'QT-000001', customerId: 'cus-kaveri', date: '03/10/2026', shipmentDate: '10/10/2026',
    paymentTerms: 'due_on_receipt', deliveryMethod: 'Courier', salesperson: 'Jenner Dopeson',
    lines: [line('l1', 'item-amc', '1.00', '25000.00', 'IGST18', 'Yearly maintenance for warehouse scanners')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'confirmed', invoiced: 'none', paid: 'none',
  },
  {
    id: 'so-2', number: 'SO-00002', reference: 'MT-PO-441', customerId: 'cus-meridian', date: '20/11/2026', shipmentDate: '27/11/2026',
    paymentTerms: 'net_30', deliveryMethod: 'Road', salesperson: 'Priya Raman',
    lines: [line('l1', 'item-scanner', '10.00', '4500.00', 'IGST18', '2D handheld scanner, 30 m range')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'draft', invoiced: 'none', paid: 'none',
  },
  {
    id: 'so-3', number: 'SO-00003', reference: '', customerId: 'cus-anantha', date: '22/10/2026', shipmentDate: '25/10/2026',
    paymentTerms: 'net_15', deliveryMethod: '', salesperson: 'Jenner Dopeson',
    lines: [line('l1', 'item-consulting', '1.00', '11000.00', 'GST18', 'Supply chain and logistics consulting')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'closed', invoiced: 'full', paid: 'full',
  },
  {
    id: 'so-4', number: 'SO-00004', reference: '', customerId: 'cus-trisha', date: '08/11/2026', shipmentDate: '',
    paymentTerms: 'due_on_receipt', deliveryMethod: '', salesperson: 'Arjun Mehta',
    lines: [line('l1', 'item-scanner', '1.00', '4500.00', 'IGST18')],
    discount: '0', adjustment: '0', notes: '', terms: '', status: 'void', invoiced: 'none', paid: 'none',
  },
];

export const SO_VIEWS = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'pending_approval', label: 'Pending Approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'partially_invoiced', label: 'Partially Invoiced' },
  { id: 'invoiced', label: 'Invoiced' },
  { id: 'closed', label: 'Closed' },
  { id: 'void', label: 'Void' },
  { id: 'onhold', label: 'On Hold' },
];

export const SO_STATUS: Record<SoStatus, string> = { draft: 'Draft', confirmed: 'Confirmed', closed: 'Closed', void: 'Void' };

export const DELIVERY_METHODS = ['Courier', 'Road', 'Air', 'Rail', 'Hand Delivery'].map((d) => ({ value: d, label: d }));

export const SO_COPY = {
  newSo: 'New Sales Order',
  editSo: 'Edit Sales Order',
  so: 'Sales Order',
  soNumber: 'Sales Order#',
  soDate: 'Sales Order Date',
  shipmentDate: 'Expected Shipment Date',
  paymentTerms: 'Payment Terms',
  deliveryMethod: 'Delivery Method',
  orderStatus: 'Order Status',
  invoiced: 'Invoiced',
  payment: 'Payment',
  sendTitle: 'Send Sales Order',
  sendDesc: 'Go ahead and email this sales order to your customer or simply mark it as confirmed.',
  markConfirmed: 'Mark as Confirmed',
  convertInvoice: 'Convert to Invoice',
  void: 'Void',
  importSos: 'Import Sales Orders',
  exportSos: 'Export Sales Orders',
  emptyTitle: 'Start selling with sales orders.',
  emptyMessage: 'Create sales orders to confirm your customers\' orders, then invoice, pack and ship them.',
  emptyAction: 'Create New Sales Order',
  // stand-ins — Books' toasts come from its server
  added: 'The sales order has been created.',
  updated: 'The sales order has been updated.',
  confirmed: 'The sales order has been marked as confirmed.',
  voided: 'The sales order has been voided.',
  converted: 'The sales order has been converted to an invoice.',
  deleted: 'The sales order has been deleted.',
  deleteConfirm: 'Are you sure you want to delete this sales order?',
};
