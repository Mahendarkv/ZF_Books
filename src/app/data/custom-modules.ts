/** Settings → Custom Modules' field data types (CreateCustomModuleModal's list). */
export type CmDataType = 'text-single' | 'text-multi' | 'email' | 'phone' | 'number' | 'decimal' | 'date' | 'picklist';

/** A module's field — what its record list, details and form are generated from. */
export interface CmField {
  id: string;
  label: string;
  dataType: CmDataType;
  required?: boolean;
  /** A picklist's values. */
  options?: string[];
  /** Shown as a column in the record list (Books' default view columns). */
  showInList?: boolean;
}

export interface CustomModule {
  id: string;
  name: string;
  pluralName: string;
  description: string;
  /** The nav entry that opens the module's records (Custom Modules → …). */
  navId?: string;
  /** The record-name field first, then the rest, in form order. */
  fields?: CmField[];
}

export const CUSTOM_MODULES: CustomModule[] = [
  {
    id: 'delivery',
    name: 'Delivery',
    pluralName: 'Deliveries',
    description: 'Track the delivery of invoiced goods to customers.',
    navId: 'custom-one',
    fields: [
      { id: 'name', label: 'Delivery Name', dataType: 'text-single', required: true, showInList: true },
      { id: 'customer', label: 'Customer Name', dataType: 'picklist', required: true, showInList: true,
        options: ['Kaveri Logistics', 'Meridian Textiles', 'Anantha Foods', 'Trisha Konar', 'Payal Jewellers'] },
      { id: 'date', label: 'Delivery Date', dataType: 'date', required: true, showInList: true },
      { id: 'invoice', label: 'Invoice Number', dataType: 'text-single', showInList: true },
      { id: 'status', label: 'Delivery Status', dataType: 'picklist', required: true, showInList: true,
        options: ['Scheduled', 'In Transit', 'Delivered', 'Returned'] },
      { id: 'packages', label: 'Number of Packages', dataType: 'number', showInList: true },
      { id: 'phone', label: 'Contact Phone', dataType: 'phone' },
      { id: 'email', label: 'Contact Email', dataType: 'email' },
      { id: 'address', label: 'Delivery Address', dataType: 'text-multi' },
      { id: 'notes', label: 'Notes', dataType: 'text-multi' },
    ],
  },
  {
    id: 'department',
    name: 'Department',
    pluralName: 'Departments',
    description: 'Track transactions by the department that raised them.',
  },
  {
    id: 'region',
    name: 'Region',
    pluralName: 'Regions',
    description: 'Group transactions by sales region.',
  },
  {
    id: 'brand',
    name: 'Brand',
    pluralName: 'Brands',
    description: 'Tag transactions by product brand.',
  },
  {
    id: 'customer-segment',
    name: 'Customer Segment',
    pluralName: 'Customer Segments',
    description: 'Classify customers into segments for reporting.',
  },
  {
    id: 'warehouse',
    name: 'Warehouse',
    pluralName: 'Warehouses',
    description: 'Track inventory by warehouse location.',
  },
];
