/**
 * Books' Sales → Customers — sample data for this org (Meedium, Chennai) and
 * Books' option lists.
 *
 * Kaveri Logistics is the customer behind the org's one invoice, INV-000001 for
 * ₹11,122.00 (data/reports.ts:289), so its receivables are that invoice; its
 * place of supply is Karnataka, which is why that invoice carries IGST. The
 * others are a small, plausible book of customers (one individual, one inactive)
 * so every view and column of Books' list has something to show.
 *
 * Strings are Books' own (app/i18n/en): zb.cus.type "{{customer}} Type",
 * zb.org.contact "Primary Contact", zb.con.salutation, zb.person.firstname /
 * lastname, zb.con.comname "Company Name", zb.common.dispname "Display Name",
 * zb.cus.dispname.help, zb.person.emailid "Email Address", zb.person.workphone,
 * zb.common.mobile, zb.con.otherdetails, zb.common.gst.treatment, zb.rep.pos
 * "Place of Supply", zb.home.openingbal, zb.portal.enable, zb.document.title,
 * zb.common.attention / zb.common.pincode / zb.common.fax, zb.con.copyadd,
 * zb.person.add, zb.contact.remarks + zb.com.internaluse, zb.con.name.empty,
 * zb.person.email.errormsg; the list menu zb.con.importCustomers /
 * exportCustomers / importPersons / exportPersons, zb.common.export.currentview,
 * zb.sett.preferences, zb.refresh.list, zb.cv.reset.colsize; bulk
 * zb.con.bulkfieldupdate, zb.common.markasactive / markasinactive, zb.con.merge.
 * Views and columns are Books' server-side defaults.
 */

export interface Address {
  attention: string;
  country: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  pin: string;
  phone: string;
  fax: string;
}

export interface ContactPerson {
  key: string;
  salutation: string;
  firstName: string;
  lastName: string;
  email: string;
  workPhone: string;
  mobile: string;
}

export interface Customer {
  id: string;
  type: 'business' | 'individual';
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
  placeOfSupply: string;
  pan: string;
  taxPreference: 'taxable' | 'exempt';
  currency: string;
  openingBalance: string;
  paymentTerms: string;
  portal: boolean;
  billing: Address;
  shipping: Address;
  contactPersons: ContactPerson[];
  remarks: string;
  receivables: number;
  unusedCredits: number;
  active: boolean;
  createdOn: string;
}

export const blankAddress = (): Address => ({
  attention: '', country: 'India', street1: '', street2: '', city: '', state: '', pin: '', phone: '', fax: '',
});

const addr = (street1: string, city: string, state: string, pin: string, phone = ''): Address => ({
  attention: '', country: 'India', street1, street2: '', city, state, pin, phone, fax: '',
});

export const CUSTOMERS: Customer[] = [
  {
    id: 'cus-kaveri', type: 'business', salutation: 'Mr.', firstName: 'Karthik', lastName: 'Raman', company: 'Kaveri Logistics Pvt. Ltd.',
    displayName: 'Kaveri Logistics', email: 'karthik@kaverilogistics.in', workPhone: '080-4123 5566', mobile: '98450 12345',
    language: 'English', gstTreatment: 'business_gst', gstin: '29AABCK4521F1Z8', placeOfSupply: 'KA', pan: 'AABCK4521F',
    taxPreference: 'taxable', currency: 'INR', openingBalance: '', paymentTerms: 'due_on_receipt', portal: false,
    billing: addr('42, 3rd Cross, Peenya Industrial Area', 'Bengaluru', 'Karnataka', '560058', '080-4123 5566'),
    shipping: addr('42, 3rd Cross, Peenya Industrial Area', 'Bengaluru', 'Karnataka', '560058'),
    contactPersons: [{ key: 'cp-1', salutation: 'Ms.', firstName: 'Divya', lastName: 'Nair', email: 'accounts@kaverilogistics.in', workPhone: '080-4123 5567', mobile: '' }],
    remarks: '', receivables: 11122, unusedCredits: 0, active: true, createdOn: '01/10/2026',
  },
  {
    id: 'cus-meridian', type: 'business', salutation: 'Ms.', firstName: 'Ananya', lastName: 'Desai', company: 'Meridian Textiles',
    displayName: 'Meridian Textiles', email: 'ananya@meridiantextiles.com', workPhone: '022-2650 1180', mobile: '',
    language: 'English', gstTreatment: 'business_gst', gstin: '27AAFCM2210K1Z3', placeOfSupply: 'MH', pan: 'AAFCM2210K',
    taxPreference: 'taxable', currency: 'INR', openingBalance: '', paymentTerms: 'net_30', portal: true,
    billing: addr('Unit 7, Kamala Mills Compound', 'Mumbai', 'Maharashtra', '400013'),
    shipping: addr('Unit 7, Kamala Mills Compound', 'Mumbai', 'Maharashtra', '400013'),
    contactPersons: [], remarks: '', receivables: 0, unusedCredits: 0, active: true, createdOn: '12/10/2026',
  },
  {
    id: 'cus-anantha', type: 'business', salutation: 'Mr.', firstName: 'Suresh', lastName: 'Krishnan', company: 'Anantha Foods',
    displayName: 'Anantha Foods', email: 'suresh@ananthafoods.in', workPhone: '044-2815 3301', mobile: '94440 22110',
    language: 'English', gstTreatment: 'business_gst', gstin: '33AAKFA9087M1Z2', placeOfSupply: 'TN', pan: 'AAKFA9087M',
    taxPreference: 'taxable', currency: 'INR', openingBalance: '', paymentTerms: 'net_15', portal: false,
    billing: addr('18, Anna Salai, Teynampet', 'Chennai', 'Tamil Nadu', '600018'),
    shipping: addr('18, Anna Salai, Teynampet', 'Chennai', 'Tamil Nadu', '600018'),
    contactPersons: [], remarks: '', receivables: 0, unusedCredits: 0, active: true, createdOn: '20/10/2026',
  },
  {
    id: 'cus-trisha', type: 'individual', salutation: 'Ms.', firstName: 'Trisha', lastName: 'Konar', company: '',
    displayName: 'Trisha Konar', email: 'trisha.konar@gmail.com', workPhone: '', mobile: '98300 44567',
    language: 'English', gstTreatment: 'consumer', gstin: '', placeOfSupply: 'WB', pan: '',
    taxPreference: 'taxable', currency: 'INR', openingBalance: '', paymentTerms: 'due_on_receipt', portal: false,
    billing: addr('5B, Lake Gardens', 'Kolkata', 'West Bengal', '700045'), shipping: blankAddress(),
    contactPersons: [], remarks: '', receivables: 0, unusedCredits: 0, active: true, createdOn: '02/11/2026',
  },
  {
    id: 'cus-payal', type: 'business', salutation: 'Mrs.', firstName: 'Payal', lastName: 'Shah', company: 'Payal Jewellers',
    displayName: 'Payal Jewellers', email: 'payal@payaljewellers.in', workPhone: '079-2640 7781', mobile: '',
    language: 'English', gstTreatment: 'business_gst', gstin: '24AAHFP6612Q1Z9', placeOfSupply: 'GJ', pan: 'AAHFP6612Q',
    taxPreference: 'taxable', currency: 'INR', openingBalance: '', paymentTerms: 'net_30', portal: false,
    billing: addr('C.G. Road, Navrangpura', 'Ahmedabad', 'Gujarat', '380009'), shipping: blankAddress(),
    contactPersons: [], remarks: 'Paused orders for the season.', receivables: 0, unusedCredits: 0, active: false, createdOn: '05/10/2026',
  },
];

export const CUSTOMER_VIEWS = [
  { id: 'all', label: 'All Customers' },
  { id: 'active', label: 'Active Customers' },
  { id: 'crm', label: 'CRM Customers' },
  { id: 'duplicate', label: 'Duplicate Customers' },
  { id: 'inactive', label: 'Inactive Customers' },
  { id: 'portal-enabled', label: 'Customer Portal Enabled' },
  { id: 'portal-disabled', label: 'Customer Portal Disabled' },
  { id: 'overdue', label: 'Overdue Customers' },
  { id: 'unpaid', label: 'Unpaid Customers' },
];

export const SALUTATIONS = ['Mr.', 'Mrs.', 'Ms.', 'Miss.', 'Dr.'].map((s) => ({ value: s, label: s }));

export const GST_TREATMENTS = [
  { value: 'business_gst', label: 'Registered Business - Regular', hint: 'Business that is registered under GST' },
  { value: 'business_registered_composition', label: 'Registered Business - Composition', hint: 'Business that is registered under the Composition Scheme in GST' },
  { value: 'business_none', label: 'Unregistered Business', hint: 'Business that has not been registered under GST' },
  { value: 'consumer', label: 'Consumer', hint: 'A customer who is a regular consumer' },
  { value: 'overseas', label: 'Overseas', hint: 'Persons with whom you do import or export of supplies outside India' },
  { value: 'business_sez', label: 'Special Economic Zone', hint: 'Business (Unit) that is located in a Special Economic Zone (SEZ) of India or a SEZ Developer' },
  { value: 'deemed_export', label: 'Deemed Export', hint: 'Supply of goods to an Export Oriented Unit or against Advanced Authorization/Export Promotion Capital Goods.' },
  { value: 'tax_deductor', label: 'Tax Deductor', hint: 'State/Central government departments or establishments that deduct TDS under GST' },
  { value: 'sez_developer', label: 'SEZ Developer', hint: 'A person/organisation who owns at least 26% of the equity in creating business units in a Special Economic Zone (SEZ)' },
];
export const gstTreatmentLabel = (v: string) => GST_TREATMENTS.find((g) => g.value === v)?.label ?? '';
export const needsGstin = (v: string) => ['business_gst', 'business_registered_composition', 'business_sez', 'deemed_export', 'tax_deductor', 'sez_developer'].includes(v);

/** Books' place-of-supply list: "[TN] - Tamil Nadu". */
export const STATES: { code: string; name: string }[] = [
  ['AN', 'Andaman and Nicobar Islands'], ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'], ['AS', 'Assam'], ['BR', 'Bihar'],
  ['CH', 'Chandigarh'], ['CG', 'Chhattisgarh'], ['DN', 'Dadra and Nagar Haveli and Daman and Diu'], ['DL', 'Delhi'], ['GA', 'Goa'],
  ['GJ', 'Gujarat'], ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JK', 'Jammu and Kashmir'], ['JH', 'Jharkhand'],
  ['KA', 'Karnataka'], ['KL', 'Kerala'], ['LA', 'Ladakh'], ['LD', 'Lakshadweep'], ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'],
  ['MN', 'Manipur'], ['ML', 'Meghalaya'], ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OD', 'Odisha'], ['OT', 'Other Territory'],
  ['PY', 'Puducherry'], ['PB', 'Punjab'], ['RJ', 'Rajasthan'], ['SK', 'Sikkim'], ['TN', 'Tamil Nadu'], ['TS', 'Telangana'],
  ['TR', 'Tripura'], ['UP', 'Uttar Pradesh'], ['UK', 'Uttarakhand'], ['WB', 'West Bengal'],
].map(([code, name]) => ({ code, name }));
export const PLACE_OPTIONS = STATES.map((s) => ({ value: s.code, label: `[${s.code}] - ${s.name}` }));
export const placeLabel = (code: string) => PLACE_OPTIONS.find((p) => p.value === code)?.label ?? '';
/** The org's own state — an intra-state sale carries CGST + SGST, any other IGST. */
export const ORG_STATE = 'TN';

export const PAYMENT_TERMS = [
  { value: 'net_15', label: 'Net 15' }, { value: 'net_30', label: 'Net 30' }, { value: 'net_45', label: 'Net 45' },
  { value: 'net_60', label: 'Net 60' }, { value: 'due_end_of_month', label: 'Due end of the month' },
  { value: 'due_end_of_next_month', label: 'Due end of next month' }, { value: 'due_on_receipt', label: 'Due on Receipt' },
];
export const paymentTermLabel = (v: string) => PAYMENT_TERMS.find((p) => p.value === v)?.label ?? '';

export const LANGUAGES = ['English', 'हिन्दी', 'தமிழ்', 'తెలుగు', 'ಕನ್ನಡ', 'മലയാളം', 'मराठी', 'ગુજરાતી', 'বাংলা']
  .map((l) => ({ value: l, label: l }));

export const CUSTOMER_COPY = {
  newCustomer: 'New Customer',
  editCustomer: 'Edit Customer',
  customerType: 'Customer Type',
  business: 'Business',
  individual: 'Individual',
  primaryContact: 'Primary Contact',
  salutation: 'Salutation',
  firstName: 'First Name',
  lastName: 'Last Name',
  company: 'Company Name',
  displayName: 'Display Name',
  displayNameHelp: 'This name will be displayed on all the transactions you create for this customer.',
  email: 'Email Address',
  phone: 'Phone',
  workPhone: 'Work Phone',
  mobile: 'Mobile',
  language: 'Customer Language',
  otherDetails: 'Other Details',
  address: 'Address',
  contactPersons: 'Contact Persons',
  customFields: 'Custom Fields',
  reportingTags: 'Reporting Tags',
  remarks: 'Remarks',
  remarksHelp: '(For Internal Use)',
  gstTreatment: 'GST Treatment',
  gstin: 'GSTIN / UIN',
  placeOfSupply: 'Place of Supply',
  pan: 'PAN',
  taxPreference: 'Tax Preference',
  taxable: 'Taxable',
  taxExempt: 'Tax Exempt',
  currency: 'Currency',
  currencyValue: 'INR- Indian Rupee',
  openingBalance: 'Opening Balance',
  paymentTerms: 'Payment Terms',
  enablePortal: 'Enable Portal?',
  enablePortalHelp: 'Allow portal access for this customer',
  documents: 'Documents',
  uploadFile: 'Upload File',
  uploadHelp: 'You can upload a maximum of 10 files, 10MB each',
  billing: 'Billing Address',
  shipping: 'Shipping Address',
  copyBilling: 'Copy billing address',
  attention: 'Attention',
  country: 'Country/Region',
  street1: 'Street 1',
  street2: 'Street 2',
  city: 'City',
  state: 'State',
  pin: 'Pin Code',
  fax: 'Fax Number',
  addPerson: 'Add Contact Person',
  noCustomFields: 'Start adding custom fields for your customers by going to Settings ➡ Preferences ➡ Customers and Vendors. You can also refine the address format of your customers from there.',
  noTags: 'You\'ve not created any Reporting Tags.\nStart creating reporting tags by going to More Settings ➡ Reporting Tags',
  // list
  import: 'Import',
  export: 'Export',
  importCustomers: 'Import Customers',
  importPersons: 'Import Contact Persons',
  exportCustomers: 'Export Customers',
  exportPersons: 'Export Contact Persons',
  exportView: 'Export Current View',
  preferences: 'Preferences',
  refresh: 'Refresh List',
  resetColumns: 'Reset Column Width',
  bulkUpdate: 'Bulk Update',
  markActive: 'Mark as Active',
  markInactive: 'Mark as Inactive',
  merge: 'Merge',
  emptyTitle: 'Business is no fun without people.',
  emptyMessage: 'Create and manage your contacts, all in one place.',
  emptyAction: 'Create New Customer',
  importFile: 'Import File',
  noData: 'There are no customers.',
  // details
  overview: 'Overview',
  comments: 'Comments',
  transactions: 'Transactions',
  mails: 'Mails',
  statement: 'Statement',
  newTransaction: 'New Transaction',
  paymentDue: 'Payment due period',
  receivables: 'Receivables',
  outstanding: 'Outstanding Receivables',
  unusedCredits: 'Unused Credits',
  recordInfo: 'Record Info',
  customerId: 'Customer ID',
  createdOn: 'Created On',
  createdBy: 'Created By',
  source: 'Source',
  portalStatus: 'Portal Status',
  portalDisabled: 'Disabled',
  portalEnabled: 'Enabled',
  noComments: 'No comments yet.',
  addComment: 'Add Comment',
  noMails: 'No emails sent.',
  // validation + toasts (Books' server messages are not in the source; these are stand-ins)
  nameEmpty: 'Enter the Display Name of your customer.',
  emailInvalid: 'Enter a valid email address that does not exceed 60 characters.',
  gstinEmpty: 'Enter the GSTIN/UIN of your customer.',
  posEmpty: 'Select the place of supply.',
  personEmail: 'Enter a valid Email Address for Contact Persons.',
  added: 'The customer has been added.',
  updated: 'The customer has been updated.',
  deleted: 'The customer has been deleted.',
  bulkDeleted: 'The selected customers have been deleted.',
  activated: 'The contact has been marked as active.',
  deactivated: 'The contact has been marked as inactive.',
  deleteConfirm: 'Are you sure you want to delete this customer?',
};
