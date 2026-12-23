/**
 * Books' Items → Price Lists — sample data for this org (Meedium) and Books' own
 * option lists and strings (app/i18n/en: zb.pb.*, zb.items.all,
 * zb.pb.individual.items, zb.pb.percent.msg, zb.pb.markup / markdown,
 * zb.pb.norounding "Never mind", zb.pb.wholenorounding "Nearest whole number",
 * zb.currency.decimalPlaces; statusconstants.js `plRoundingTypesExamples`).
 *
 * Books' server returns the price lists; these four use this org's items
 * (data/items.ts) so each kind Books lists — a markdown on all items, per-item
 * sales rates, per-item purchase rates, an inactive one — has a row.
 */

export type PriceListType = 'fixed_percentage' | 'per_item';
export type PriceListTxn = 'sales' | 'purchases';
export type RoundingType =
  | 'no_rounding' | 'round_to_dollar' | 'round_to_dollar_minus_01' | 'round_to_half_dollar'
  | 'round_to_half_dollar_minus_01' | 'round_based_on_decimal';

export interface PriceRange { start: string; end: string; rate: string }

export interface PriceListItemRate {
  itemId: string;
  /** Unit pricing's custom rate. */
  rate: string;
  /** Discount %, when the list includes discounts. */
  discount: string;
  /** Volume pricing's brackets. */
  ranges: PriceRange[];
}

export interface PriceList {
  id: string;
  name: string;
  description: string;
  txn: PriceListTxn;
  type: PriceListType;
  /** Markup (true) or Markdown (false). */
  isIncrease: boolean;
  percentage: string;
  rounding: RoundingType;
  decimalPlace: string;
  scheme: 'unit' | 'volume';
  currency: string;
  discountEnabled: boolean;
  items: PriceListItemRate[];
  active: boolean;
}

export const PRICE_LISTS: PriceList[] = [
  {
    id: 'pl-wholesale', name: 'Wholesale Partners', description: 'Distributor pricing for bulk orders',
    txn: 'sales', type: 'fixed_percentage', isIncrease: false, percentage: '10', rounding: 'round_to_dollar', decimalPlace: '',
    scheme: 'unit', currency: 'INR', discountEnabled: false, items: [], active: true,
  },
  {
    id: 'pl-retail', name: 'Logistics Retail', description: 'Special rates for retail logistics customers',
    txn: 'sales', type: 'per_item', isIncrease: true, percentage: '', rounding: 'no_rounding', decimalPlace: '',
    scheme: 'unit', currency: 'INR', discountEnabled: false,
    items: [
      { itemId: 'item-scanner', rate: '4200', discount: '', ranges: [] },
      { itemId: 'item-labels', rate: '800', discount: '', ranges: [] },
      { itemId: 'item-consulting', rate: '10000', discount: '', ranges: [] },
    ],
    active: true,
  },
  {
    id: 'pl-vendor', name: 'Vendor Contract Rates', description: 'Negotiated purchase rates with Kavery Packaging',
    txn: 'purchases', type: 'per_item', isIncrease: true, percentage: '', rounding: 'no_rounding', decimalPlace: '',
    scheme: 'unit', currency: 'INR', discountEnabled: false,
    items: [
      { itemId: 'item-scanner', rate: '3000', discount: '', ranges: [] },
      { itemId: 'item-labels', rate: '480', discount: '', ranges: [] },
    ],
    active: true,
  },
  {
    id: 'pl-festive', name: 'Festive Offer 2025', description: '',
    txn: 'sales', type: 'fixed_percentage', isIncrease: false, percentage: '15', rounding: 'round_to_dollar_minus_01', decimalPlace: '',
    scheme: 'unit', currency: 'INR', discountEnabled: false, items: [], active: false,
  },
];

/** The list's view picker (zb.pb.all / zb.pb.sales / zb.pb.purchases). */
export const PRICE_LIST_VIEWS = [
  { id: 'all', label: 'All Price Lists' },
  { id: 'sales', label: 'Sales Price Lists' },
  { id: 'purchases', label: 'Purchase Price Lists' },
];

/** statusconstants.js `plRoundingTypesExamples`. */
export const ROUNDING_TYPES: { type: RoundingType; label: string; input: string; rounded: string }[] = [
  { type: 'no_rounding', label: 'Never mind', input: '1000.678', rounded: '1000.678' },
  { type: 'round_to_dollar', label: 'Nearest whole number', input: '1000.678', rounded: '1001' },
  { type: 'round_to_dollar_minus_01', label: '0.99', input: '1000.678', rounded: '1000.99' },
  { type: 'round_to_half_dollar', label: '0.50', input: '1000.678', rounded: '1000.50' },
  { type: 'round_to_half_dollar_minus_01', label: '0.49', input: '1000.678', rounded: '1000.49' },
  { type: 'round_based_on_decimal', label: 'Decimal Places', input: '', rounded: '' },
];

/** pricebooks-item.js `roundingType`. */
export const roundingLabel = (pl: PriceList) => (pl.rounding === 'round_based_on_decimal'
  ? `Round off rate by ${pl.decimalPlace} decimal places`
  : ROUNDING_TYPES.find((r) => r.type === pl.rounding)?.label ?? '-');

/** pricebook.js `ruleFormatted`: "10% Markdown"; per-item lists read "Per Item Rate". */
export const detailsLabel = (pl: PriceList) => (pl.type === 'fixed_percentage'
  ? `${pl.percentage}% ${pl.isIncrease ? 'Markup' : 'Markdown'}`
  : 'Per Item Rate');

export const CURRENCIES = [
  { code: 'INR', label: 'INR- Indian Rupee' },
  { code: 'USD', label: 'USD- United States Dollar' },
  { code: 'EUR', label: 'EUR- Euro' },
  { code: 'GBP', label: 'GBP- Pound Sterling' },
  { code: 'AED', label: 'AED- UAE Dirham' },
];

/** Books' messages (zb.pb.error.*, zb.pb.deleteconfirm, zb.pb.customrate.errormsg). */
export const PRICE_LIST_ERRORS = {
  name: 'Enter a name for the price list',
  nameLength: 'Price List name exceeds the maximum character limit of 100',
  description: 'The Description is lengthy. Please reduce it to under 2000 characters',
  percentage: 'Please enter the percentage value',
  roundoff: 'Select the decimal places to which you want to round off the rate to.',
  customRate: 'Enter a valid custom rate',
};

/** Books' toasts come from its server; these stand in for them. */
export const PRICE_LIST_TOASTS = {
  created: 'The price list has been created.',
  updated: 'Price list information has been saved.',
  deleted: 'The price list has been deleted.',
  active: 'The price list has been marked as active.',
  inactive: 'The price list has been marked as inactive.',
};

/** zb.pb.emptydetail.title / msg, zb.pb.create, zb.pb.volume.* — the empty page and Volume Pricing help. */
export const PRICE_LIST_COPY = {
  emptyTitle: 'Customize Your Item Pricing with Flexibility',
  emptyMessage: 'Create and manage multiple pricelists tailored to different customer segments.',
  create: 'Create Price List',
  allItems: 'All Items',
  allItemsMsg: 'Mark up or mark down the rates of all items',
  individual: 'Individual Items',
  individualMsg: 'Customize the rate of each item',
  discountCheck: 'I want to include discount percentage for the items',
  discountInfo: 'When a price list is applied, the discount percentage will be applied only if discount is enabled at the line-item level.',
  volumeHelp: 'Use Volume Pricing to configure the unit price of the item to be based on the quantity of items sold or purchased.',
  customizeBulk: 'Customise Rates in Bulk',
  importForItems: 'Import Price List for Items',
  updateBulk: 'Update Rates in Bulk',
  search: 'Search by Item Name/SKU',
  noItems: 'There are no items.',
};
