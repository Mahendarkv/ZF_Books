/**
 * Books' Items menu — sample data for this org (Meedium) and Books' option lists.
 *
 * The org's one sale, INV-000001 to Kaveri Logistics for 11,000.00, is a service
 * ("Consulting Services", data/reports.ts:289), so that item leads the list with
 * the invoice in its Transactions tab. The others are a small, plausible catalogue
 * (two goods, one more service, one inactive good) so every view and column of
 * Books' list has something to show.
 *
 * Strings are Books' own (app/i18n/en): zb.items.all "All Items", zb.items.active
 * "Active Items", zb.common.goods / zb.common.services, zb.items.forsi / forpi,
 * zb.items.defTaxes "Default Tax Rates", zb.taxRule.intraState / interState,
 * zb.con.taxable / zb.con.nonTaxable / zb.common.outofscope /
 * zb.item.india.nongstsupply, zb.items.india.hsn "HSN Code".
 */

export type ItemType = 'goods' | 'service';
export type TaxPreference = 'taxable' | 'non-taxable' | 'out-of-scope' | 'non-gst';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  sku: string;
  unit: string;
  hsn: string;
  taxPreference: TaxPreference;
  intraTax: string;
  interTax: string;
  sellable: boolean;
  rate: number | null;
  salesAccount: string;
  description: string;
  purchasable: boolean;
  purchaseRate: number | null;
  purchaseAccount: string;
  purchaseDescription: string;
  preferredVendor: string;
  active: boolean;
  image: string | null;
  createdOn: string;
}

export const ITEMS: Item[] = [
  {
    id: 'item-consulting', name: 'Consulting Services', type: 'service', sku: '', unit: 'hrs', hsn: '998311',
    taxPreference: 'taxable', intraTax: 'GST18', interTax: 'IGST18',
    sellable: true, rate: 11000, salesAccount: 'Sales', description: 'Supply chain and logistics consulting',
    purchasable: false, purchaseRate: null, purchaseAccount: 'Cost of Goods Sold', purchaseDescription: '', preferredVendor: '',
    active: true, image: null, createdOn: '01/10/2026',
  },
  {
    id: 'item-amc', name: 'Annual Maintenance Contract', type: 'service', sku: 'AMC-01', unit: '', hsn: '998719',
    taxPreference: 'taxable', intraTax: 'GST18', interTax: 'IGST18',
    sellable: true, rate: 25000, salesAccount: 'Sales', description: 'Yearly maintenance for warehouse scanners',
    purchasable: false, purchaseRate: null, purchaseAccount: 'Cost of Goods Sold', purchaseDescription: '', preferredVendor: '',
    active: true, image: null, createdOn: '01/10/2026',
  },
  {
    id: 'item-scanner', name: 'Wireless Barcode Scanner', type: 'goods', sku: 'WBS-201', unit: 'pcs', hsn: '84719000',
    taxPreference: 'taxable', intraTax: 'GST18', interTax: 'IGST18',
    sellable: true, rate: 4500, salesAccount: 'Sales', description: '2D handheld scanner, 30 m range',
    purchasable: true, purchaseRate: 3200, purchaseAccount: 'Cost of Goods Sold', purchaseDescription: 'Scanner, bulk carton of 10',
    preferredVendor: 'Kavery Packaging',
    active: true, image: null, createdOn: '02/10/2026',
  },
  {
    id: 'item-labels', name: 'Thermal Label Roll', type: 'goods', sku: 'TLR-100', unit: 'box', hsn: '48211020',
    taxPreference: 'taxable', intraTax: 'GST12', interTax: 'IGST12',
    sellable: true, rate: 850, salesAccount: 'Sales', description: '100 × 150 mm, 500 labels',
    purchasable: true, purchaseRate: 520, purchaseAccount: 'Cost of Goods Sold', purchaseDescription: '',
    preferredVendor: 'Sundar Metalworks',
    active: false, image: null, createdOn: '02/10/2026',
  },
];

export const ITEM_VIEWS = [
  { id: 'all', label: 'All Items' },
  { id: 'active', label: 'Active Items' },
  { id: 'inactive', label: 'Inactive Items' },
  { id: 'goods', label: 'Goods' },
  { id: 'services', label: 'Services' },
];

export const matchesView = (item: Item, view: string) => (
  view === 'active' ? item.active
    : view === 'inactive' ? !item.active
      : view === 'goods' ? item.type === 'goods'
        : view === 'services' ? item.type === 'service'
          : true
);

/** Books' default units (Settings → Items → Units). */
export const UNITS = ['box', 'cm', 'dz', 'ft', 'g', 'in', 'kg', 'km', 'lb', 'mg', 'ml', 'm', 'pcs', 'hrs'];

export const TAX_PREFERENCES: { id: TaxPreference; label: string }[] = [
  { id: 'taxable', label: 'Taxable' },
  { id: 'non-taxable', label: 'Non-Taxable' },
  { id: 'out-of-scope', label: 'Out of Scope' },
  { id: 'non-gst', label: 'Non-GST Supply' },
];

export const INTRA_RATES = ['GST0', 'GST5', 'GST12', 'GST18', 'GST28'];
export const INTER_RATES = ['IGST0', 'IGST5', 'IGST12', 'IGST18', 'IGST28'];
export const rateLabel = (code: string) => `${code} [${code.replace(/\D/g, '')}%]`;

export const SALES_ACCOUNTS = ['Sales', 'General Income', 'Interest Income', 'Late Fee Income', 'Discount', 'Other Charges', 'Shipping Charge'];
export const PURCHASE_ACCOUNTS = ['Cost of Goods Sold', 'Job Costing', 'Labor', 'Materials', 'Subcontractor', 'Office Supplies', 'Other Expenses'];
export const VENDORS = ['Kavery Packaging', 'Sundar Metalworks', 'Kaveri Hydraulics'];

/** INV-000001 — the org's sale, and the only transaction on any item. */
export const ITEM_TRANSACTIONS: Record<string, { date: string; number: string; party: string; qty: string; price: number; status: string }[]> = {
  'item-consulting': [
    { date: '15/10/2026', number: 'INV-000001', party: 'Kaveri Logistics', qty: '1.00', price: 11000, status: 'Overdue' },
  ],
};

/** Books' kebab on a module list (zb.common.sortby, zb.pb.importitems, zb.items.export,
 *  zb.common.export.currentview, zb.sett.preferences, zb.refresh.list, zb.cv.reset.colsize). */
export const ITEM_SORTS = [
  { id: 'name', label: 'Name' },
  { id: 'rate', label: 'Rate' },
  { id: 'purchaseRate', label: 'Purchase Rate' },
  { id: 'created', label: 'Created Time' },
  { id: 'modified', label: 'Last Modified Time' },
];

/** Books' messages for these actions (the public Books API's responses). */
export const ITEM_TOASTS = {
  created: 'The item has been added.',
  updated: 'Item information has been saved.',
  deleted: 'The item has been deleted.',
  active: 'The item has been marked as active.',
  inactive: 'The item has been marked as inactive.',
  cloned: 'The item has been cloned.',
};

/** zb.item.typehelp, zb.item.skuhelp, zb.item.unithelptextdesc, zb.items.salesacchelptext,
 *  zb.items.purchaseacchelptext — Books' "?" help on the form. */
export const ITEM_HELP = {
  type: 'Select if this item is a physical good or a service. Remember that you cannot change the type if this item is included in a transaction.',
  sku: 'The Stock Keeping Unit of the item',
  unit: 'The item will be measured in terms of this unit (e.g.: kg, dozen)',
  salesAccount: 'All sales transactions for this item will be tracked under this account',
  purchaseAccount: 'All purchase transactions for this item will be tracked under this account',
  intro: 'Create standalone items and services that you buy and sell',
};
