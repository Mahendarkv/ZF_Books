/**
 * Books' Sales → Quotes — sample quotes for this org (Meedium) and Books' strings
 * (zohobooks_web app/i18n/en: zb.estimate.help.* status notes, zb.entity.send /
 * zb.entity.send.desc "What's Next?", zb.common.convertto / zb.common.markas,
 * zb.quote.import / zb.quote.export, zb.common.export.currentview,
 * zb.common.addnewrow, zb.common.quickselectitemstitle, zb.invoice.terms,
 * zb.common.saveandsend, zb.invoice.adjustment). Quote numbers are QT-000001…,
 * Books' default prefix for India. Views and columns are Books' server defaults.
 */
import type { TxnLine } from './sales-txn';

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined' | 'invoiced' | 'expired';

export interface Quote {
  id: string;
  number: string;
  reference: string;
  customerId: string;
  date: string;
  expiry: string;
  salesperson: string;
  project: string;
  subject: string;
  lines: TxnLine[];
  discount: string;
  adjustment: string;
  notes: string;
  terms: string;
  status: QuoteStatus;
}

const line = (key: string, itemId: string, qty: string, rate: string, tax: string, description = ''): TxnLine => ({
  key, itemId, description, qty, rate, discount: '0', tax,
});

export const QUOTES: Quote[] = [
  {
    id: 'qt-1', number: 'QT-000001', reference: 'KL/RFQ/0912', customerId: 'cus-kaveri', date: '01/10/2026', expiry: '31/10/2026',
    salesperson: 'Jenner Dopeson', project: '', subject: 'Annual maintenance for the Peenya warehouse scanners',
    lines: [line('l1', 'item-amc', '1.00', '25000.00', 'IGST18', 'Yearly maintenance for warehouse scanners')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'accepted',
  },
  {
    id: 'qt-2', number: 'QT-000002', reference: 'MT-PO-441', customerId: 'cus-meridian', date: '18/11/2026', expiry: '18/12/2026',
    salesperson: 'Priya Raman', project: '', subject: 'Barcode scanners for the Lower Parel store',
    lines: [
      line('l1', 'item-scanner', '10.00', '4500.00', 'IGST18', '2D handheld scanner, 30 m range'),
      line('l2', 'item-labels', '20.00', '850.00', 'IGST12', '100 × 150 mm, 500 labels'),
    ],
    discount: '5', adjustment: '0', notes: 'Looking forward for your business.', terms: 'Delivery within 7 working days of the purchase order.', status: 'sent',
  },
  {
    id: 'qt-3', number: 'QT-000003', reference: '', customerId: 'cus-anantha', date: '02/12/2026', expiry: '01/01/2027',
    salesperson: 'Jenner Dopeson', project: '', subject: 'Supply chain consulting — Q1',
    lines: [line('l1', 'item-consulting', '2.00', '11000.00', 'GST18', 'Supply chain and logistics consulting')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'draft',
  },
  {
    id: 'qt-4', number: 'QT-000004', reference: '', customerId: 'cus-trisha', date: '05/11/2026', expiry: '20/11/2026',
    salesperson: 'Arjun Mehta', project: '', subject: '',
    lines: [line('l1', 'item-scanner', '1.00', '4500.00', 'IGST18')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'declined',
  },
  {
    id: 'qt-5', number: 'QT-000005', reference: 'PJ-Q-17', customerId: 'cus-payal', date: '06/10/2026', expiry: '21/10/2026',
    salesperson: 'Priya Raman', project: '', subject: '',
    lines: [line('l1', 'item-labels', '50.00', '850.00', 'IGST12')],
    discount: '0', adjustment: '0', notes: 'Looking forward for your business.', terms: '', status: 'expired',
  },
];

export const QUOTE_VIEWS = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'pending_approval', label: 'Pending Approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'sent', label: 'Sent' },
  { id: 'customer_viewed', label: 'Customer Viewed' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'invoiced', label: 'Invoiced' },
  { id: 'declined', label: 'Declined' },
  { id: 'expired', label: 'Expired' },
];

export const QUOTE_STATUS: Record<QuoteStatus, string> = {
  draft: 'Draft', sent: 'Sent', accepted: 'Accepted', declined: 'Declined', invoiced: 'Invoiced', expired: 'Expired',
};

export const QUOTE_HELP: Record<QuoteStatus, string> = {
  draft: 'When you create a quote, it will be in draft status. A draft status indicates that the quote can undergo further modifications.',
  sent: "A 'Sent' status for a quote indicates that you have sent the quote to your customer.",
  accepted: 'If the quote sent by you to your client is approved, then you can mark your quote as accepted. An accepted quote can be converted to an invoice.',
  declined: 'If the quote was rejected by your client, you can mark it as declined. If however, you were asked to rework on the quote, you can do so and send it by email again and change the status to accepted, once your customer approves it.',
  invoiced: 'When a quote is converted to an invoice, it is said to be in the invoiced status. Once a quote is invoiced, you cannot change the status of the quote.',
  expired: "When a quote sent to your client is awaiting approval, it is in the 'Sent' status. If the quote crosses the expiry date then system automatically gives it the 'Expired' status. An expired quote can still be converted to an invoice.",
};

export const QUOTE_COPY = {
  newQuote: 'New Quote',
  editQuote: 'Edit Quote',
  quote: 'Quote',
  quoteNumber: 'Quote#',
  quoteDate: 'Quote Date',
  expiryDate: 'Expiry Date',
  sendTitle: 'Send Quote',
  sendDesc: 'Go ahead and email this quote to your customer or simply mark it as sent.',
  whatsNext: "WHAT'S NEXT?",
  markSent: 'Mark As Sent',
  markAccepted: 'Mark as Accepted',
  markDeclined: 'Mark as Declined',
  convertInvoice: 'Convert to Invoice',
  convertSo: 'Convert to Sales Order',
  subjectPlaceholder: 'Let your customer know what this Quote is for',
  importQuotes: 'Import Quotes',
  exportQuotes: 'Export Quotes',
  emptyTitle: 'Seal the deal with an awesome quote.',
  emptyMessage: 'Create quotes and send them to your customers. Convert them to sales orders or invoices once they are accepted.',
  emptyAction: 'Create New Quote',
  // stand-ins — Books' toasts come from its server
  added: 'The quote has been created.',
  updated: 'The quote has been updated.',
  sent: 'The quote has been sent.',
  markedSent: 'The quote has been marked as sent.',
  accepted: 'The quote has been marked as accepted.',
  declined: 'The quote has been marked as declined.',
  converted: 'The quote has been converted to an invoice.',
  convertedSo: 'The quote has been converted to a sales order.',
  deleted: 'The quote has been deleted.',
  deleteConfirm: 'Are you sure you want to delete this quote?',
  customerEmpty: 'Select a customer.',
  itemEmpty: 'Select an item in the item table.',
  expiryBefore: 'The expiry date cannot be earlier than the quote date.',
};
