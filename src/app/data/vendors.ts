/**
 * Books' Purchases → Vendors — sample vendors for this org (Meedium, Chennai)
 * and Books' option lists, the Vendors twin of data/customers.ts (Books builds
 * both from one contacts module: templates/contacts/*, contact_type "vendor").
 *
 * The org's books hold no bill (Home's Total Payables is ₹0.00 and its one
 * expense, ₹10,000.00 of Other Expenses through Petty Cash, has no vendor), so
 * every vendor's payables and unused credits are 0. Kavery Packaging and Sundar
 * Metalworks are the preferred vendors data/items.ts already names; the others
 * give each view and column something to show (one unregistered, one inactive).
 *
 * Strings are Books' own (app/i18n/en): zb.common.vendor, zb.con.payables
 * "Payables", zb.con.outstandingpayables "Outstanding Payables", zb.rep.sos
 * "Source of Supply", zb.person.bankdetails "Bank Details", zb.con.firstvendor
 * "Every purchase starts with a vendor", plus the shared contact strings of
 * data/customers.ts. Views and columns are Books' server-side defaults.
 */
import type { Address, ContactPerson } from './customers';

export interface BankAccount {
  key: string;
  holder: string;
  bank: string;
  account: string;
  ifsc: string;
}

export interface Vendor {
  id: string;
  salutation: string;
  firstName: string;
  lastName: string;
  company: string;
  displayName: string;
  email: string;
  workPhone: string;
  mobile: string;
  language: string;
  gstTreatment: string;
  gstin: string;
  sourceOfSupply: string;
  pan: string;
  msme: boolean;
  currency: string;
  openingBalance: string;
  paymentTerms: string;
  tds: string;
  portal: boolean;
  billing: Address;
  shipping: Address;
  contactPersons: ContactPerson[];
  bankAccounts: BankAccount[];
  remarks: string;
  payables: number;
  unusedCredits: number;
  active: boolean;
  createdOn: string;
}

const addr = (street1: string, city: string, state: string, pin: string, phone = ''): Address => ({
  attention: '', country: 'India', street1, street2: '', city, state, pin, phone, fax: '',
});
const none = (): Address => ({ attention: '', country: 'India', street1: '', street2: '', city: '', state: '', pin: '', phone: '', fax: '' });

export const VENDORS: Vendor[] = [
  {
    id: 'ven-kavery', salutation: 'Mr.', firstName: 'Prakash', lastName: 'Gowda', company: 'Kavery Packaging Pvt. Ltd.',
    displayName: 'Kavery Packaging', email: 'orders@kaverypackaging.in', workPhone: '080-2839 4410', mobile: '98861 20441',
    language: 'English', gstTreatment: 'business_gst', gstin: '29AABCK7781P1ZQ', sourceOfSupply: 'KA', pan: 'AABCK7781P', msme: true,
    currency: 'INR', openingBalance: '', paymentTerms: 'net_15', tds: '', portal: false,
    billing: addr('Plot 14, Bommasandra Industrial Area', 'Bengaluru', 'Karnataka', '560099', '080-2839 4410'),
    shipping: addr('Plot 14, Bommasandra Industrial Area', 'Bengaluru', 'Karnataka', '560099'),
    contactPersons: [{ key: 'vp-1', salutation: 'Ms.', firstName: 'Lakshmi', lastName: 'Rao', email: 'accounts@kaverypackaging.in', workPhone: '080-2839 4412', mobile: '' }],
    bankAccounts: [{ key: 'ba-1', holder: 'Kavery Packaging Pvt. Ltd.', bank: 'Canara Bank', account: '0412101009876', ifsc: 'CNRB0000412' }],
    remarks: '', payables: 0, unusedCredits: 0, active: true, createdOn: '02/10/2026',
  },
  {
    id: 'ven-sundar', salutation: 'Mr.', firstName: 'Sundar', lastName: 'Rajan', company: 'Sundar Metalworks',
    displayName: 'Sundar Metalworks', email: 'sundar@sundarmetalworks.com', workPhone: '0422-257 3301', mobile: '94431 55870',
    language: 'English', gstTreatment: 'business_gst', gstin: '33AAGFS4410H1Z5', sourceOfSupply: 'TN', pan: 'AAGFS4410H', msme: false,
    currency: 'INR', openingBalance: '', paymentTerms: 'net_30', tds: '', portal: true,
    billing: addr('7/42, Avinashi Road, Peelamedu', 'Coimbatore', 'Tamil Nadu', '641004'),
    shipping: addr('7/42, Avinashi Road, Peelamedu', 'Coimbatore', 'Tamil Nadu', '641004'),
    contactPersons: [], bankAccounts: [], remarks: '', payables: 0, unusedCredits: 0, active: true, createdOn: '02/10/2026',
  },
  {
    id: 'ven-nilgiri', salutation: 'Ms.', firstName: 'Revathi', lastName: 'Menon', company: 'Nilgiri Components Pvt Ltd',
    displayName: 'Nilgiri Components Pvt Ltd', email: 'sales@nilgiricomponents.in', workPhone: '0423-244 1180', mobile: '',
    language: 'English', gstTreatment: 'business_gst', gstin: '33AACCN5521L1Z2', sourceOfSupply: 'TN', pan: 'AACCN5521L', msme: true,
    currency: 'INR', openingBalance: '', paymentTerms: 'net_45', tds: '', portal: false,
    billing: addr('12, Coonoor Road', 'Ooty', 'Tamil Nadu', '643001'), shipping: none(),
    contactPersons: [], remarks: '', payables: 0, unusedCredits: 0, active: true, createdOn: '18/10/2026',
    bankAccounts: [{ key: 'ba-1', holder: 'Nilgiri Components Pvt Ltd', bank: 'State Bank of India', account: '38810022417', ifsc: 'SBIN0000821' }],
  },
  {
    id: 'ven-deccan', salutation: 'Mr.', firstName: 'Imran', lastName: 'Siddiqui', company: 'Deccan Logistics',
    displayName: 'Deccan Logistics', email: 'billing@deccanlogistics.co.in', workPhone: '040-2754 9902', mobile: '',
    language: 'English', gstTreatment: 'business_gst', gstin: '36AAFFD9012C1Z7', sourceOfSupply: 'TS', pan: 'AAFFD9012C', msme: false,
    currency: 'INR', openingBalance: '', paymentTerms: 'due_on_receipt', tds: '', portal: false,
    billing: addr('Survey No. 42, Shamshabad', 'Hyderabad', 'Telangana', '501218'), shipping: none(),
    contactPersons: [], bankAccounts: [], remarks: '', payables: 0, unusedCredits: 0, active: true, createdOn: '05/11/2026',
  },
  {
    id: 'ven-coromandel', salutation: 'Mr.', firstName: 'Ganesh', lastName: 'Iyer', company: 'Coromandel Office Supplies',
    displayName: 'Coromandel Office Supplies', email: 'ganesh@coromandelsupplies.in', workPhone: '044-2434 8812', mobile: '',
    language: 'English', gstTreatment: 'business_none', gstin: '', sourceOfSupply: 'TN', pan: '', msme: false,
    currency: 'INR', openingBalance: '', paymentTerms: 'due_on_receipt', tds: '', portal: false,
    billing: addr('31, Ranganathan Street, T. Nagar', 'Chennai', 'Tamil Nadu', '600017'), shipping: none(),
    contactPersons: [], bankAccounts: [], remarks: 'Stationery supplier — not used since the office move.', payables: 0, unusedCredits: 0,
    active: false, createdOn: '01/10/2026',
  },
];

export const vendorOf = (id: string) => VENDORS.find((v) => v.id === id);
export const VENDOR_OPTIONS = VENDORS.filter((v) => v.active).map((v) => ({ value: v.id, label: v.displayName }));

export const VENDOR_VIEWS = [
  { id: 'all', label: 'All Vendors' },
  { id: 'active', label: 'Active Vendors' },
  { id: 'crm', label: 'CRM Vendors' },
  { id: 'duplicate', label: 'Duplicate Vendors' },
  { id: 'inactive', label: 'Inactive Vendors' },
  { id: 'msme', label: 'MSME Registered Vendors' },
  { id: 'portal-enabled', label: 'Vendor Portal Enabled' },
  { id: 'portal-disabled', label: 'Vendor Portal Disabled' },
];

/** Books' India TDS sections a vendor can default to. */
export const TDS_SECTIONS = [
  { value: '194C-1', label: 'Payment of contractors for Others [2%]' },
  { value: '194C-2', label: 'Payment of contractors HUF/Indiv [1%]' },
  { value: '194J', label: 'Professional Fees [10%]' },
  { value: '194H', label: 'Commission or Brokerage [5%]' },
  { value: '194I', label: 'Rent on land or furniture etc [10%]' },
];

export const VENDOR_COPY = {
  newVendor: 'New Vendor',
  editVendor: 'Edit Vendor',
  vendor: 'Vendor',
  displayName: 'Vendor Display Name',
  displayNameHelp: 'This name will be displayed on all the transactions you create for this vendor.',
  language: 'Vendor Language',
  sourceOfSupply: 'Source of Supply',
  msme: 'MSME Registered?',
  msmeHelp: 'This vendor is MSME registered',
  tds: 'TDS',
  bankDetails: 'Bank Details',
  accountHolder: 'Account Holder Name',
  bankName: 'Bank Name',
  accountNumber: 'Account Number',
  ifsc: 'IFSC',
  addBank: 'Add New Bank',
  enablePortalHelp: 'Allow portal access for this vendor',
  importVendors: 'Import Vendors',
  exportVendors: 'Export Vendors',
  emptyTitle: 'Every purchase starts with a vendor',
  emptyMessage: 'Create and manage your vendors, all in one place.',
  emptyAction: 'Create New Vendor',
  noData: 'There are no vendors.',
  payables: 'Payables',
  outstanding: 'Outstanding Payables',
  vendorId: 'Vendor ID',
  noCustomFields: 'Start adding custom fields for your vendors by going to Settings ➡ Preferences ➡ Customers and Vendors. You can also refine the address format of your vendors from there.',
  // validation + toasts (Books' server messages are not in the source; these are stand-ins)
  nameEmpty: 'Enter the Display Name of your vendor.',
  gstinEmpty: 'Enter the GSTIN/UIN of your vendor.',
  sosEmpty: 'Select the source of supply.',
  bankInvalid: 'Enter the Account Number and IFSC of each bank account.',
  added: 'The vendor has been added.',
  updated: 'The vendor has been updated.',
  deleted: 'The vendor has been deleted.',
  bulkDeleted: 'The selected vendors have been deleted.',
  deleteConfirm: 'Are you sure you want to delete this vendor?',
};
