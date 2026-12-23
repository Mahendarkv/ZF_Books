/**
 * Books' Inventory → Assemblies — sample data for this org (Meedium) and Books'
 * strings (zohobooks_web app/i18n/en/common.properties zb.assembly.* /
 * zb.bundling.* / zb.compo.*, controllers/inventory/bundling/*, the
 * entity-views fixture for the views and columns).
 *
 * This org's catalogue has no composite item, so one is made up from its own
 * goods: a "Scanner Starter Kit" = one Wireless Barcode Scanner + two Thermal
 * Label Rolls (data/items.ts, stock from data/adjustments.ts). Its cost per kit
 * is the components' purchase rates: 3,200.00 + 2 × 520.00 = 4,240.00.
 * Assembly numbers use Books' default prefix, BUN-.
 */

export type AssemblyStatus = 'draft' | 'confirmed' | 'bundled';

export interface CompositeItem {
  id: string;
  name: string;
  sku: string;
  unit: string;
  sellingPrice: number;
  mrp: number;
  components: Array<{ itemId: string; qty: number }>;
  services: Array<{ itemId: string; qty: number }>;
}

export interface AssemblyLine {
  key: string;
  itemId: string;
  /** Quantity consumed per assembled unit. */
  qty: string;
}

export interface Assembly {
  id: string;
  reference: string;
  compositeId: string;
  date: string;          // dd/MM/yyyy
  quantity: number;
  status: AssemblyStatus;
  description: string;
  location: string;
  project: string;
  sellingPrice: string;
  mrp: string;
  components: AssemblyLine[];
  services: AssemblyLine[];
  createdBy: string;
}

export const COMPOSITES: CompositeItem[] = [
  {
    id: 'comp-kit', name: 'Scanner Starter Kit', sku: 'SSK-01', unit: 'pcs', sellingPrice: 6500, mrp: 7000,
    components: [{ itemId: 'item-scanner', qty: 1 }, { itemId: 'item-labels', qty: 2 }],
    services: [],
  },
];

/** The component costs (the goods' purchase rates) — Books' "Cost per unit". */
export const COST: Record<string, number> = { 'item-scanner': 3200, 'item-labels': 520, 'item-consulting': 0, 'item-amc': 0 };

const line = (itemId: string, qty: number): AssemblyLine => ({ key: `${itemId}-${qty}`, itemId, qty: String(qty) });

export const ASSEMBLIES: Assembly[] = [
  {
    id: 'asm-3', reference: 'BUN-00003', compositeId: 'comp-kit', date: '04/12/2026', quantity: 2, status: 'draft',
    description: 'Kits for the December dealer demo', location: 'Head Office', project: '', sellingPrice: '6500', mrp: '7000',
    components: [line('item-scanner', 1), line('item-labels', 2)], services: [], createdBy: 'Jenner Dopeson',
  },
  {
    id: 'asm-2', reference: 'BUN-00002', compositeId: 'comp-kit', date: '20/11/2026', quantity: 3, status: 'confirmed',
    description: '', location: 'Chennai Warehouse', project: '', sellingPrice: '6500', mrp: '7000',
    components: [line('item-scanner', 1), line('item-labels', 2)], services: [], createdBy: 'Jenner Dopeson',
  },
  {
    id: 'asm-1', reference: 'BUN-00001', compositeId: 'comp-kit', date: '12/10/2026', quantity: 5, status: 'bundled',
    description: 'Starter kits for the festive dealer launch', location: 'Head Office', project: '', sellingPrice: '6500', mrp: '7000',
    components: [line('item-scanner', 1), line('item-labels', 2)], services: [], createdBy: 'Jenner Dopeson',
  },
];

/** The entity-views fixture's default views (Status.All / Status.Pending / Status.Built). */
export const ASSEMBLY_VIEWS = [
  { id: 'all', label: 'All Assemblies' },
  { id: 'draft', label: 'Draft Assemblies' },
  { id: 'bundled', label: 'Bundled Assemblies' },
];

export const STATUS_LABEL: Record<AssemblyStatus, string> = { draft: 'Draft', confirmed: 'Confirmed', bundled: 'Assembled' };

export const ASSEMBLY_COPY = {
  newTitle: 'New Assembly',                                      // zb.assembly.new
  editTitle: 'Edit Assembly',                                    // zb.assembly.edit
  createTooltip: 'Create Assemblies',                            // zb.compo.create.assemble
  import: 'Import Assemblies',                                   // zb.compo.assemblies.import
  export: 'Export Assemblies',                                   // zb.compo.assemblies.export
  refresh: 'Refresh List',                                       // zb.refresh.list
  noData: 'No data to display',                                  // zb.rep.nodata
  emptyTitle: 'Build Finished Goods from Components',            // zb.assembly.emptydetail.title
  emptyMessage: "Assemble items to make finished goods and track it's activity.", // zb.assembly.emptydetail.msg
  create: 'Create Assembly',                                     // zb.assembly.create
  lifecycle: 'Life cycle of Assembly',                           // zb.common.lifecycle.header + zb.compo.assembly
  workflowHead: 'In the Assemblies module, you can:',            // zb.common.workflow.list.header + zb.assemblies
  workflow: [
    'Combine individual components to create finished goods.',  // zb.assembly.workflow1
    'Track stock levels of both components and assembled items.', // zb.assembly.workflow2
  ],
  details: 'Assembly Details',                                   // zb.compo.assembly.details
  number: 'Assembly#',                                           // zb.assembly.no
  assembledDate: 'Assembled Date',                               // zb.assembled.date
  composite: 'Composite Item',                                   // zb.compo.item
  compositeSku: 'Composite Item SKU',                            // zb.compo.item.sku
  selectComposite: 'Select Composite Item',                      // zb.bundling.selectcomposite
  qtyToAssemble: 'Quantity to Assemble',                         // zb.assembly.qtyto.assemble
  maxAssemble: (n: number) => `You can Assemble ${n} unit${n === 1 ? '' : 's'} from the available stock.`, // zb.compo.maxassemble.*
  sellingPrice: 'Selling Price',                                 // zb.item.sellingprice
  mrp: 'MRP',                                                    // zb.item.mrp
  location: 'Location',                                          // zb.common.location
  project: 'Project',                                            // zb.project.title
  selectProject: 'Select a project',                             // zb.logentry.selectproject
  associatedItems: 'Associated Items',                           // zb.compo.assoitem
  associatedServices: 'Associated Services',                     // zb.bundling.associated.services
  addServicesTip: "If you've incurred an addition cost while assembling this item such as rent, labour, or scrap; you can add it as a service item to associate that cost to the item.", // zb.common.add.services
  itemDetails: 'Item Details',                                   // zb.item.details
  serviceDetails: 'Service Details',                             // zb.common.servicedetails
  qtyRequired: 'Quantity Required',                              // zb.bundling.qty.required
  totalQtyRequired: 'Total Qty required',                        // zb.bundling.totalqty.required
  qtyAvailable: 'Quantity Available',                            // zb.rep.invent.availabel
  qtyConsumed: 'Qty Consumed',                                   // zb.bundling.qty.consumed
  totalQtyConsumed: 'Total Qty consumed',                        // zb.bundling.totalqty.consumed
  costPerUnit: 'Cost per unit',                                  // zb.bundling.perunit.cost
  costPerUnitHelp: 'The cost per unit is based on the valuation method selected during item creation. Any modifications made to the stock may result in a change in the cost.', // zb.assembly.item.total.help
  amount: 'Amount',                                              // zb.common.amount
  costPrice: 'Cost Price',                                       // zb.item.purchasecostprice
  addNewRow: 'Add New Row',                                      // zb.common.addnewrow
  addServices: 'Add Services',                                   // zb.bundling.add.services
  items: 'Items',                                                // zb.sett.items
  services: 'Services',                                          // zb.common.services
  assemblies: 'assemblies',                                      // zb.assemblies, lower-cased in the cell
  qtyExceed: 'The available stock for this item is less than the total quantity required for this assembly.', // zb.assembly.qtyexceed.warn
  markConfirmed: 'Mark as Confirmed',                            // zb.so.markasconfirmed
  markAssembled: 'Mark As Assembled',                            // zb.assembly.confirm
  saveDraft: 'Save as Draft',                                    // zb.common.saveasdraft
  save: 'Save',                                                  // zb.common.save
  assemble: 'Assemble',                                          // zb.assembly.save
  saveConfirm: 'Save and Confirm',                               // zb.mp.saveconfirm
  deleteConfirm: 'Once you delete an assembly, it cannot be retrieved.',          // zb.assembly.delconfirm
  bulkDeleteConfirm: 'Once you delete the selected assemblies, they cannot be retrieved.', // zb.assembly.bulkdelete
  showPdf: 'Show PDF View',                                      // zb.common.showpdfview
};

/** Books' validation (zb.err.assembly.*); the composite and stock texts follow them. */
export const ASSEMBLY_ERRORS = {
  composite: 'Select a composite item',
  number: 'Enter an assembly number',                            // zb.err.assembly.no
  date: 'Select an assembly date',                               // zb.err.assembly.date
  qty: 'Enter the quantity you want to assemble',                // zb.err.assembly.qty.toassemble
  location: 'Select a location',
  stock: 'The available stock for this item is less than the total quantity required for this assembly.', // zb.assembly.qtyexceed.warn
};

/** Stand-ins: Books' toasts come back from its server. */
export const ASSEMBLY_TOASTS = {
  added: 'The assembly has been created.',
  updated: 'The assembly has been updated.',
  confirmed: 'The assembly has been marked as confirmed.',
  bundled: 'The items have been assembled.',
  deleted: 'The assembly has been deleted.',
  bulkDeleted: 'The selected assemblies have been deleted.',
};

export const nextReference = (rows: Assembly[]) => {
  const max = rows.reduce((m, a) => Math.max(m, Number(a.reference.replace(/\D/g, '')) || 0), 0);
  return `BUN-${String(max + 1).padStart(5, '0')}`;
};
