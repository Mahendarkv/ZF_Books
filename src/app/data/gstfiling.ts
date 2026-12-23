/**
 * GST FILING — Books' Filing & Compliance → GST Filing for an org that has not
 * enabled direct filing (zohobooks_web templates/gstfiling-dashboard.hbs,
 * controllers/gstfiling-dashboard.js `taxReturns`, styles/gst-returns.scss
 * `.gst-offline-section`; the Enable Now dialog is templates/gst-direct-filing
 * .hbs → components/common/gst-online-filing-form.hbs).
 *
 * The summaries behind "Go to summary" are figured from the posted ledger in
 * screens/useAccounting.ts: INV-000001 (B2B, Kaveri Logistics, taxable
 * ₹11,000.00, IGST ₹122.00, Oct 2026) and the input tax on the two June bills
 * (IGST ₹2,898.45; CGST ₹96.30 + SGST ₹96.30).
 */

export interface TaxReturnCard {
  id: 'gstr3b' | 'gstr1';
  icon: string;
  title: string;
  /** The red return name after the title ("GSTR 1"). */
  returnType?: string;
  description: string;
}

export const TAX_RETURNS: TaxReturnCard[] = [
  { id: 'gstr3b', icon: '/illustrations/books/filing/gstr-3b.svg', title: 'GSTR-3B Summary', description: 'A consolidated monthly summary for July and August 2017' },
  { id: 'gstr1', icon: '/illustrations/books/filing/gstr-1.svg', title: 'Sales Return', returnType: 'GSTR 1', description: 'GSTR summary based on your sales of goods and captials for current month' },
];

export interface FilingSettings {
  username: string;
  reportingPeriod: 'monthly' | 'quarterly';
  qrmp: boolean;
  firstReturn: string;   // 'YYYY-MM'
  approval: boolean;
}

export const DEFAULT_FILING: FilingSettings = { username: '', reportingPeriod: 'monthly', qrmp: false, firstReturn: '2026-11', approval: false };

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The return periods of FY 2026-27 up to the current month, newest first. */
export const RETURN_MONTHS = Array.from({ length: 9 }, (_, i) => {
  const m = 3 + i; // Apr 2026 … Dec 2026
  return { value: `2026-${String(m + 1).padStart(2, '0')}`, label: `${MON[m]} 2026` };
}).reverse();

export const monthLabel = (ym: string) => RETURN_MONTHS.find((m) => m.value === ym)?.label ?? ym;

/** GSTR-3B's tables (the GSTN form's own numbering). */
export const GSTR3B_ROWS = {
  outward: {
    title: '3.1 Details of Outward Supplies and inward supplies liable to reverse charge',
    rows: [
      { id: 'a', label: '(a) Outward taxable supplies (other than zero rated, nil rated and exempted)' },
      { id: 'b', label: '(b) Outward taxable supplies (zero rated)' },
      { id: 'c', label: '(c) Other outward supplies (Nil rated, exempted)' },
      { id: 'd', label: '(d) Inward supplies (liable to reverse charge)' },
      { id: 'e', label: '(e) Non-GST outward supplies' },
    ],
  },
  itc: {
    title: '4. Eligible ITC',
    rows: [
      { id: 'A', label: '(A) ITC Available (whether in full or part)' },
      { id: 'A1', label: '(1) Import of goods' },
      { id: 'A2', label: '(2) Import of services' },
      { id: 'A3', label: '(3) Inward supplies liable to reverse charge (other than 1 & 2 above)' },
      { id: 'A4', label: '(4) Inward supplies from ISD' },
      { id: 'A5', label: '(5) All other ITC' },
      { id: 'B', label: '(B) ITC Reversed' },
      { id: 'C', label: '(C) Net ITC Available (A) – (B)' },
      { id: 'D', label: '(D) Ineligible ITC' },
    ],
  },
  exempt: {
    title: '5. Values of exempt, nil-rated and non-GST inward supplies',
    rows: [
      { id: 'gst', label: 'From a supplier under composition scheme, Exempt and Nil rated supply' },
      { id: 'nongst', label: 'Non GST supply' },
    ],
  },
};

/** GSTR-1's sections (the GSTN form's table numbers in brackets). */
export const GSTR1_SECTIONS = [
  { id: 'b2b', label: 'B2B Invoices - 4A, 4B, 4C, 6B, 6C' },
  { id: 'b2cl', label: 'B2C(Large) Invoices - 5A, 5B' },
  { id: 'b2cs', label: 'B2C(Small) Details - 7' },
  { id: 'cdnr', label: 'Credit/Debit Notes(Registered) - 9B' },
  { id: 'cdnur', label: 'Credit/Debit Notes(Unregistered) - 9B' },
  { id: 'exp', label: 'Exports Invoices - 6A' },
  { id: 'nil', label: 'Nil Rated, Exempted and Non GST Supplies - 8' },
  { id: 'at', label: 'Tax Liability (Advances Received) - 11A(1), 11A(2)' },
  { id: 'hsn', label: 'HSN-wise summary of outward supplies - 12' },
  { id: 'doc', label: 'Documents Issued - 13' },
] as const;

export type Gstr1Section = (typeof GSTR1_SECTIONS)[number]['id'];

export const GST_COPY = {
  title: 'GST Filing',
  notEnabledLead: 'You have not enabled ',
  notEnabledBold: 'GST filing option',
  notEnabledTail: ' in Zoho Books',
  enableNow: 'Enable Now',
  summary: 'GSTR Summary',
  goToSummary: 'Go to summary',
  settingsTitle: 'Direct Filing Settings',
  gstin: 'GSTIN',
  username: 'GSTN Username',
  usernameHelp: 'Username issued by the GSTN is mandatory to file returns directly from Zoho Books.',
  usernameEmpty: 'Please enter the GSTN Username.',
  reportingPeriod: 'Reporting Period',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  qrmp: 'QRMP Scheme',
  qrmpDesc: 'Enable the Quarterly Return Filing and Monthly Payment of Taxes (QRMP) scheme for my business',
  firstReturn: 'Generate First Tax Return From',
  approval: 'GST Filing Approval',
  approvalEnable: 'Enable approval process for filing GST Returns',
  approvalHelp: 'Enabling this option allows users to submit GST Returns to admins for their approval. Unapproved returns cannot be submitted to the GSTN.',
  notes: 'Notes',
  noteApi: 'You have to enable the API access in the GSTN portal.',
  noteFiling: 'Once Zoho Books is connected with the GSTN, any user with Push Transactions or File Returns permission can push or file the GST returns.',
  saved: 'Direct filing settings have been saved.',
  enabledLead: 'Direct filing is set up for GSTIN',
  editSettings: 'Edit Settings',
  period: 'Period',
  description: 'Description',
  taxableValue: 'Taxable Value',
  integrated: 'Integrated Tax',
  central: 'Central Tax',
  state: 'State/UT Tax',
  cess: 'Cess',
  section: 'Section',
  count: 'No. of Transactions',
  total: 'Total',
  invoiceNumber: 'Invoice#',
  invoiceDate: 'Invoice Date',
  customerName: 'Customer Name',
  placeOfSupply: 'Place of Supply',
  noTransactions: 'There are no transactions for this section in the selected period.',
  baseCurrencyNote: 'Amount is displayed in your base currency',
  back: 'Back to GST Filing',
};
