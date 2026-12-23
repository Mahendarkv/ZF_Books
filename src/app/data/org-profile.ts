/**
 * SETTINGS → ORGANIZATION → PROFILE and BRANDING — Books' strings (zohobooks_web
 * app/i18n/en/*.properties, resolved for a Books India org) and the reference
 * org's values ("Meedium"). Option lists Books loads from its server
 * (/meta/industries, /meta/timezones, /meta/dateformats, the edition's
 * languages) use Books' own fixture where one exists (mirage/fixtures/
 * industries.js) and Zoho's documented sets otherwise.
 */

export interface OrgAddress {
  attention: string;
  street1: string;
  street2: string;
  city: string;
  pin: string;
  state: string;
  phone: string;
  fax: string;
}

export interface OrgField { id: string; label: string; value: string }

export interface OrgProfileForm {
  name: string;
  industry: string;
  location: string;
  address: OrgAddress;
  website: string;
  currency: string;
  fiscalYear: string;
  reportBasis: string;
  language: string;
  timeZone: string;
  dateFormat: string;
  separator: string;
  companyId: string;
  fields: OrgField[];
}

export const ORG = {
  id: '60034781205',
  contactName: 'Jenner Dopeson',
  contactEmail: 'jenner@meedium.in',
  hasTransactions: true,
};

export const INITIAL_PROFILE: OrgProfileForm = {
  name: 'Meedium',
  industry: 'Technology',
  location: 'India',
  address: {
    attention: '', street1: '', street2: '', city: 'Chennai', pin: '600001', state: 'Tamil Nadu', phone: '', fax: '',
  },
  website: '',
  currency: 'INR',
  fiscalYear: 'april',
  reportBasis: 'accrual',
  language: 'en',
  timeZone: 'Asia/Calcutta',
  dateFormat: 'dd/MM/yyyy',
  separator: '/',
  companyId: '',
  fields: [{ id: 'f1', label: '', value: '' }],
};

/** Books' strings, verbatim (service name "Zoho Books", customer "customer"). */
export const PROFILE_COPY = {
  title: 'Organization Profile',
  idLabel: 'ID',
  helpVideo: 'Set up your organization',
  /** Books links the channel when no per-module video is configured. */
  helpVideoUrl: 'https://www.youtube.com/channel/UC12OzqYu2z-D6mVJCTjQvwg',
  logoHeading: 'Organization Logo',
  uploadLogo: 'Upload Your Organization Logo',
  logoHelp: 'This logo will be displayed in transaction PDFs  and email notifications.',
  logoSize: ['Preferred Image Dimensions: 240 x 240 pixels @ 72 DPI', 'Supported Files: jpg, jpeg, png, gif, bmp', 'Maximum File Size: 1MB'],
  removeLogo: 'Remove Logo',
  deleteLogoTitle: 'Delete Organization Logo?',
  deleteLogoMessage: "Once deleted, your organization's logo will be removed from all your transactions in Zoho Books and email notifications. It will only be displayed on transaction PDFs that were already downloaded or sent.",
  delete: 'Delete',
  cancel: 'Cancel',
  save: 'Save',
  proceed: 'Proceed',
  name: 'Organization Name',
  industry: 'Industry',
  industryHelp: "Select your industry type to help us fine-tune your experience. If you can't find your industry type from the list of options, you can input your own.",
  location: 'Organization Location',
  address: 'Organization Address',
  addressHelp: "You can display your organization's address in your preferred style. Edit it in Settings > Preferences > General.",
  addressFormat: 'Organization Address Format',
  editAddress: 'Edit address',
  attention: 'Attention',
  addressLabel: 'Address',
  street1: 'Street 1',
  street2: 'Street 2',
  city: 'City',
  pin: 'Pin Code',
  state: 'State/Union Territory *',
  phone: 'Phone',
  fax: 'Fax Number',
  editAddressTitle: 'Edit Organization Address',
  updateAddressTitle: 'Update Organization Address',
  updateNew: 'Update New Transactions',
  updateNewDescription: 'This option will change the organization address only in transactions you create from now on.',
  updateAll: 'Update All Transactions',
  updateAllDescription: 'This option will change the organization address in all your existing and future transactions.',
  savePreference: 'Save Preference',
  addressWarn: 'This action would update the new address in all the previous transactions. Would you like to proceed further?',
  website: 'Website URL',
  contact: 'Primary Contact',
  sender: 'Sender',
  emailFlow: 'Emails Are Sent Through',
  emailPreferences: 'Configure Email Preferences',
  senderAddress: 'Email address of sender',
  baseCurrency: 'Base Currency',
  baseCurrencyHelp: 'Your transactions and financial reports will be shown in the base currency.',
  baseCurrencyLocked: "You can't change the base currency as there are transactions recorded in your organization.",
  fiscalYear: 'Fiscal Year',
  reportBasis: 'Report Basis',
  language: 'Organization Language',
  languageHelp: 'Any change in the language will not be reflected in Accounts, Email Templates, Template Customizations, Payment Modes and Default tax Rates. These will still remain in the language selected during this organization’s setup.',
  timeZone: 'Time Zone',
  timeZoneWarn: 'Future transactions will reflect the new time zone. Please note that the date in the existing transactions might also be changed based on the timezone difference.',
  dateFormat: 'Date Format',
  dateSeparator: 'Date separator',
  companyId: 'Company ID',
  additionalFields: 'Additional Fields',
  labelName: 'Label Name',
  value: 'Value',
  newField: 'New Field',
  addressInfo: 'You can include the Company ID and additional fields in your organization address which will be displayed in your transaction PDFs. Configure this by selecting the required placeholders in your',
  addressInfoLink: 'Organization Address Format.',
  privacy: 'Privacy Policy',
  privacyUrl: 'https://www.zoho.com/privacy.html',
  /** mirage/endpoints/all.js:15157 — the server's reply to a profile save. */
  saved: 'Your organization profile has been saved',
};

/** Client-side stand-ins: Books validates on the server and shows its reply. */
export const PROFILE_ERRORS = {
  name: 'Please enter the Organization Name.',
  industry: 'Please select the Industry.',
  state: 'Please select the State/Union Territory.',
  website: 'Please enter a valid Website URL.',
};

export const BRANDING_COPY = {
  title: 'Branding',
  logoHeading: 'Organization Logo',
  includeZoho: "I'd like to keep Zoho branding for this organization",
  includeZohoNotes: 'Retain non-obtrusive Zoho Branding, which will be visible to your customers in places like transactional emails and PDFs.',
  noteLabel: 'Note:',
  themesNote: 'These preferences will be applied across Zoho Finance apps, including the customer and vendor portals.',
  /** mirage/endpoints/settings.js:4690 — the server's reply to a theme change. */
  themeSaved: 'Theme preference has been saved.',
  /** Stand-ins: Books shows its server's reply to these. */
  logoUploaded: 'Your organization logo has been uploaded.',
  logoRemoved: 'Your organization logo has been removed.',
  preferenceSaved: 'Your preference has been saved.',
};

/** mirage/fixtures/industries.js — Books' industry list, in order. */
export const INDUSTRIES = [
  'Agency or Sales House', 'Agriculture', 'Art and Design', 'Automotive', 'Construction', 'Consulting',
  'Consumer Packaged Goods', 'Education', 'Engineering', 'Entertainment', 'Financial Services',
  'Food Services (Restaurants/Fast Food)', 'Gaming', 'Government', 'Health Care', 'Interior Design',
  'Internal', 'Legal', 'Manufacturing', 'Marketing', 'Mining and Logistics', 'Non-Profit',
  'Publishing and Web Media', 'Real Estate', 'Retail (E-Commerce and Offline)', 'Services', 'Technology',
  'Telecommunications', 'Travel/Hospitality', 'Web Designing', 'Web Development', 'Writers',
];

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

/** app/utils/common/settings.js `fiscalYear`. */
export const FISCAL_YEARS = [
  ['january', 'January - December'], ['february', 'February - January'], ['march', 'March - February'],
  ['april', 'April - March'], ['may', 'May - April'], ['june', 'June - May'], ['july', 'July - June'],
  ['august', 'August - July'], ['september', 'September - August'], ['october', 'October - September'],
  ['november', 'November - October'], ['december', 'December - November'],
].map(([value, label]) => ({ value, label }));

/** constants.ts TAX_BASIS (zb.org.tax.accural / zb.org.tax.cash). */
export const REPORT_BASIS = [
  { value: 'accrual', label: 'Accrual', description: 'You owe tax as of invoice date' },
  { value: 'cash', label: 'Cash', description: 'You owe tax upon payment receipt' },
];

/** The languages a Books India org offers (the edition's supported codes). */
export const LANGUAGES = [
  ['en', 'English'], ['hi', 'हिन्दी'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['ml', 'മലയാളം'],
  ['kn', 'ಕನ್ನಡ'], ['mr', 'मराठी'], ['gu', 'ગુજરાતી'], ['bn', 'বাংলা'],
].map(([value, label]) => ({ value, label }));

/** Books' /meta/timezones format: "(GMT 5:30) India Standard Time (Asia/Calcutta)". */
export const TIME_ZONES = [
  ['Pacific/Honolulu', '(GMT -10:00) Hawaii Standard Time (Pacific/Honolulu)'],
  ['America/Los_Angeles', '(GMT -8:00) Pacific Standard Time (America/Los_Angeles)'],
  ['America/Chicago', '(GMT -6:00) Central Standard Time (America/Chicago)'],
  ['America/New_York', '(GMT -5:00) Eastern Standard Time (America/New_York)'],
  ['Europe/London', '(GMT 0:00) Greenwich Mean Time (Europe/London)'],
  ['Europe/Berlin', '(GMT 1:00) Central European Time (Europe/Berlin)'],
  ['Asia/Dubai', '(GMT 4:00) Gulf Standard Time (Asia/Dubai)'],
  ['Asia/Karachi', '(GMT 5:00) Pakistan Time (Asia/Karachi)'],
  ['Asia/Calcutta', '(GMT 5:30) India Standard Time (Asia/Calcutta)'],
  ['Asia/Kathmandu', '(GMT 5:45) Nepal Time (Asia/Kathmandu)'],
  ['Asia/Dhaka', '(GMT 6:00) Bangladesh Time (Asia/Dhaka)'],
  ['Asia/Singapore', '(GMT 8:00) Singapore Time (Asia/Singapore)'],
  ['Asia/Tokyo', '(GMT 9:00) Japan Standard Time (Asia/Tokyo)'],
  ['Australia/Sydney', '(GMT 10:00) Australian Eastern Standard Time (Australia/Sydney)'],
].map(([value, label]) => ({ value, label }));

/** Zoho's date formats in Books' three groups; the example is today in that format. */
export const DATE_FORMATS: { value: string; group: string; separated: boolean }[] = [
  { value: 'MM/dd/yy', group: 'short', separated: true },
  { value: 'dd/MM/yy', group: 'short', separated: true },
  { value: 'yy/MM/dd', group: 'short', separated: true },
  { value: 'MM/dd/yyyy', group: 'medium', separated: true },
  { value: 'dd/MM/yyyy', group: 'medium', separated: true },
  { value: 'yyyy/MM/dd', group: 'medium', separated: true },
  { value: 'dd MMM yyyy', group: 'long', separated: false },
  { value: 'dd MMMM yyyy', group: 'long', separated: false },
  { value: 'MMMM dd, yyyy', group: 'long', separated: false },
  { value: 'EEE, MMMM dd, yyyy', group: 'long', separated: false },
  { value: 'EEEE, MMMM dd, yyyy', group: 'long', separated: false },
  { value: 'MMM dd, yyyy', group: 'long', separated: false },
  { value: 'yyyy MM dd', group: 'long', separated: false },
];

export const DATE_SEPARATORS = ['/', '-', '.'].map((v) => ({ value: v, label: v }));

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Render `pattern` for `date` — enough of Java's SimpleDateFormat for these sets. */
export function formatDatePattern(pattern: string, date: Date, separator = '/'): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const map: Record<string, string> = {
    yyyy: String(date.getFullYear()),
    yy: String(date.getFullYear()).slice(-2),
    MMMM: MONTHS[date.getMonth()],
    MMM: MONTHS[date.getMonth()].slice(0, 3),
    MM: pad(date.getMonth() + 1),
    dd: pad(date.getDate()),
    EEEE: DAYS[date.getDay()],
    EEE: DAYS[date.getDay()].slice(0, 3),
  };
  return pattern
    .replace(/yyyy|yy|MMMM|MMM|MM|dd|EEEE|EEE/g, (t) => map[t])
    .replace(/\//g, separator);
}
