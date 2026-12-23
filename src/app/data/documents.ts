/**
 * DOCUMENTS — Books' Documents module (zohobooks_web templates/documents*.hbs,
 * controllers/documents/*, mixins/controllers/documents/document_list.js +
 * entity-list.js, i18n en documents.properties), with the org's own files:
 *  · the four documents attached to the org's posted transactions — INV-000001,
 *    the ₹10,000.00 petty-cash expense and the two paid bills (KP/26-27/0412,
 *    SM-1187) — which Books lists under All Documents with "Associated to";
 *  · two filed in a user folder (Compliance);
 *  · one deleted earlier, in Trash.
 * The Files inbox starts empty (so it shows Books' intro), and so does Bank
 * Statements — the org has only cash accounts, nothing to auto-forward. Strings
 * are Books' verbatim. Uploads are client-side (object URLs) in this preview.
 */

export type DocKind = 'pdf' | 'image' | 'doc' | 'sheet' | 'other';

export interface DocAssociation {
  /** Books' `entity_formatted` — "Invoice", "Bill", "Expense". */
  entity: string;
  /** Books' `entity_name` — the transaction's number. */
  name: string;
  /** The canon section the link opens. */
  section: string;
}

export interface DocFile {
  id: string;
  /** Without the extension; Books renames the stem and keeps `.ext`. */
  name: string;
  ext: string;
  bytes: number;
  uploadedBy: string;
  /** DD/MM/YYYY, Books' org date format. */
  uploadedOn: string;
  /** For sorting by Uploaded On. */
  at: number;
  /** A user folder, or null. */
  folderId: string | null;
  /** Books' inboxes: the Files inbox, the Bank Statements inbox, or neither. */
  inbox: 'files' | 'statements' | null;
  associations: DocAssociation[];
  /** An object URL for a file uploaded in this session. */
  url: string | null;
  /** Deleted to Trash (`zb.document.trash`). */
  trashed: boolean;
  deletedOn?: string;
}

export interface DocFolder {
  id: string;
  name: string;
  /** Folder Permissions: "All users with permission to access documents." or Custom. */
  shared: 'all' | 'custom';
  users: string[];
}

export const ME_NAME = 'Jenner Dopeson';

const d = (dd: string) => { const [day, m, y] = dd.split('/').map(Number); return new Date(y, m - 1, day).getTime(); };

export const DOC_FOLDERS: DocFolder[] = [
  { id: 'fld-compliance', name: 'Compliance', shared: 'all', users: [] },
];

export const DOCUMENTS: DocFile[] = [
  {
    id: 'doc-inv-1', name: 'INV-000001', ext: 'pdf', bytes: 48_230, uploadedBy: ME_NAME, uploadedOn: '15/10/2026', at: d('15/10/2026'),
    folderId: null, inbox: null, associations: [{ entity: 'Invoice', name: 'INV-000001', section: 'invoices' }], url: null, trashed: false,
  },
  {
    id: 'doc-exp-1', name: 'Petty-cash-voucher-April', ext: 'jpg', bytes: 214_600, uploadedBy: ME_NAME, uploadedOn: '10/04/2026', at: d('10/04/2026'),
    folderId: null, inbox: null, associations: [{ entity: 'Expense', name: 'Other Expenses', section: 'expenses' }], url: null, trashed: false,
  },
  {
    id: 'doc-bill-1', name: 'KP-26-27-0412', ext: 'pdf', bytes: 96_410, uploadedBy: ME_NAME, uploadedOn: '08/06/2026', at: d('08/06/2026'),
    folderId: null, inbox: null, associations: [{ entity: 'Bill', name: 'KP/26-27/0412', section: 'bills' }], url: null, trashed: false,
  },
  {
    id: 'doc-bill-2', name: 'SM-1187', ext: 'pdf', bytes: 61_870, uploadedBy: ME_NAME, uploadedOn: '15/06/2026', at: d('15/06/2026'),
    folderId: null, inbox: null, associations: [{ entity: 'Bill', name: 'SM-1187', section: 'bills' }], url: null, trashed: false,
  },
  {
    id: 'doc-gst-cert', name: 'GST-Registration-Certificate', ext: 'pdf', bytes: 182_330, uploadedBy: ME_NAME, uploadedOn: '02/04/2026', at: d('02/04/2026'),
    folderId: 'fld-compliance', inbox: null, associations: [], url: null, trashed: false,
  },
  {
    id: 'doc-lease', name: 'Warehouse-Lease-Agreement', ext: 'docx', bytes: 73_900, uploadedBy: ME_NAME, uploadedOn: '03/04/2026', at: d('03/04/2026'),
    folderId: 'fld-compliance', inbox: null, associations: [], url: null, trashed: false,
  },
  {
    id: 'doc-old-quote', name: 'Quotation-draft-Meridian', ext: 'xlsx', bytes: 24_150, uploadedBy: ME_NAME, uploadedOn: '21/05/2026', at: d('21/05/2026'),
    folderId: null, inbox: 'files', associations: [], url: null, trashed: true, deletedOn: '22/05/2026',
  },
];

/* ── kinds and icons (document_list.js `documentTypeHash`) ─────────────────── */

const KIND: Record<string, DocKind> = {
  pdf: 'pdf', png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', bmp: 'image', webp: 'image', tif: 'image', tiff: 'image',
  doc: 'doc', docx: 'doc', txt: 'doc', rtf: 'doc', odt: 'doc',
  xls: 'sheet', xlsx: 'sheet', csv: 'sheet', ods: 'sheet',
};
export const kindOf = (ext: string): DocKind => KIND[ext.toLowerCase()] ?? 'other';

/** Books' multicolour `zfi-doc-*` marks, copied to public/illustrations/books/documents. */
const ICON_EXTS = new Set(['pdf', 'xls', 'xlsx', 'csv', 'docx', 'png', 'jpg', 'jpeg', 'gif', 'txt', 'zip', 'ppt', 'pptx']);
export const docIcon = (ext: string) => {
  const e = ext.toLowerCase();
  if (e === 'doc') return '/illustrations/books/documents/zfi-doc-word.svg';
  if (ICON_EXTS.has(e)) return `/illustrations/books/documents/zfi-doc-${e}.svg`;
  return kindOf(e) === 'image' ? '/illustrations/books/documents/zfi-image-icon.svg' : '/illustrations/books/documents/zfi-doc-txt.svg';
};

/** Books' `file_size_formatted`: "48.2 KB". */
export const formatSize = (bytes: number) => (bytes >= 1024 * 1024
  ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  : `${(bytes / 1024).toFixed(1)} KB`);

/** Books' accept list for the upload input (Images, PDF, Docs or Sheets). */
export const ACCEPT = '.pdf,.png,.jpg,.jpeg,.gif,.bmp,.doc,.docx,.txt,.rtf,.xls,.xlsx,.csv,.ods,.odt';
/** `@maxFileSize={{10485760}}` — 10 MB a file. */
export const MAX_BYTES = 10 * 1024 * 1024;

/* ── filters (document_list.js) ─────────────────────────────────────────────── */

export const DOC_FILTERS: { id: 'all' | DocKind; label: string; empty: string }[] = [
  { id: 'all', label: 'All', empty: 'No documents have been added' },
  { id: 'image', label: 'Images', empty: 'There are no images' },
  { id: 'pdf', label: 'PDF', empty: 'There are no PDF documents' },
  { id: 'doc', label: 'Docs', empty: 'No documents have been added' },
  { id: 'sheet', label: 'Sheets', empty: 'No documents have been added' },
];

export const DOC_SORTS = [
  { id: 'name', label: 'File Name' },
  { id: 'uploadedBy', label: 'Uploaded By' },
  { id: 'uploadedOn', label: 'Uploaded On' },
  { id: 'folder', label: 'Folder' },
];

/* ── "Add to" (entity-list.js) ──────────────────────────────────────────────── */

export type AddToEntry =
  | { id: string; label: string; create: string }
  | { id: string; label: string; pick: 'customer' | 'vendor' | 'account' }
  | { separator: true };

export const ADD_TO: AddToEntry[] = [
  { id: 'bill', label: 'New Bill', create: 'bills' },
  { id: 'expense', label: 'New Expense', create: 'expenses' },
  { id: 'po', label: 'New Purchase Order', create: 'purchase-orders' },
  { id: 'vc', label: 'New Vendor Credits', create: 'vendor-credits' },
  { separator: true },
  { id: 'customer', label: 'Customer', pick: 'customer' },
  { id: 'vendor', label: 'Vendor', pick: 'vendor' },
  { id: 'account', label: 'Account', pick: 'account' },
  { separator: true },
  { id: 'quote', label: 'New Quote', create: 'quotes' },
  { id: 'so', label: 'New Sales Order', create: 'sales-orders' },
  { id: 'invoice', label: 'New Invoice', create: 'invoices' },
];

/* ── strings (documents.properties, common.properties) ─────────────────────── */

export const DOC_STRINGS = {
  title: 'Documents',
  back: 'Back',
  all: 'All Documents',
  inboxes: 'INBOXES',
  files: 'Files',
  statements: 'Bank Statements',
  folders: 'Folders',
  trash: 'Trash',
  addFolder: 'Add New Folder',
  searchFolders: 'Search Folders',
  closeSearch: 'Close Search',
  noFolders: 'There are no folders.',
  createFolder: 'Create New Folder',
  upload: 'Upload File',
  fromDesktop: 'Attach From Desktop',
  fromCloud: 'Attach From Cloud',
  sortBy: 'Sort by',
  exportDetails: 'Export Document Details',
  filterBy: 'Filter By',
  fileType: 'File Type',
  addTo: 'Add to',
  moveTo: 'Move to',
  inbox: 'Inbox',
  newFolder: 'New Folder',
  editFolder: 'Edit Folder',
  removeSelection: 'Remove selection',
  closeFile: 'Close file',
  deleteFile: 'Delete file',
  rename: 'Rename',
  zoomIn: 'Zoom In',
  associatedTo: 'Associated to',
  noAssociated: 'There are no associated transactions',
  emptyTrash: 'Empty Trash',
  restoreAll: 'Restore All',
  restore: 'Restore',
  trashEmpty: 'No documents have been deleted',
  me: 'Me',
  folderName: 'Folder Name',
  folderPermissions: 'Folder Permissions',
  folderPublic: 'All users with permission to access documents.',
  folderCustom: 'Custom',
  customUsers: 'Custom Users',
  folderNote: 'By default, this folder is visible to all admins in Zoho Books.',
  folderNameEmpty: 'Folder name cannot be empty.',
  folderRoleEmpty: 'Please select a role or user.',
  deleteTitle: 'Delete Document',
  deleteConfirm: 'Are you sure about deleting the selected document(s)?',
  deleteFolderConfirm: 'Are you sure about deleting this folder?',
  cannotDelete: 'You cannot delete documents that have transactions associated with them.',
  trashConfirm: 'Are you sure you want to permanently delete the item(s) in the Trash?',
  // inbox-intro.hbs
  dragDrop: 'Drag & Drop Files Here',
  uploadHint: 'Upload your documents (Images, PDF, Docs or Sheets) here',
  choose: 'Choose files to upload',
  viaEmail: 'Upload Files via Email',
  configure: 'Configure email address',
  escape: 'to escape the process of uploading documents manually.',
  // statement-inbox/index.hbs
  stmtHeading: 'Auto-upload your bank statements from email',
  stmtSteps: ['Enable Auto-upload in Zoho Books', 'Set up auto-forwarding in your email', 'Add Statements to Bank'],
  enableNow: 'Enable Now',
  stmtHow: 'How do I auto-forward bank statements?',
  stmtWork: 'How does Bank Statements Inbox work?',
  stmtFlowAlt: 'An illustration of the bank statements inbox process. Bank statements can be auto-forwarded or manually uploaded into the system. The inbox displays key details such as file name, uploader, upload date, and suggested bank. Once processed, statements can be added to the bank.',
} as const;

/** Toasts. Books shows the server's `message`; these are its wording for each action. */
export const DOC_TOASTS = {
  uploaded: (n: number) => (n > 1 ? `${n} documents have been uploaded.` : 'The document has been uploaded.'),
  deleted: 'The document(s) have been moved to Trash.',
  restored: 'The document(s) have been restored.',
  purged: 'The document(s) have been deleted permanently.',
  renamed: 'The document has been renamed.',
  moved: 'The document(s) have been moved.',
  attached: 'The document has been attached.',
  folderCreated: 'Folder has been created.',
  folderUpdated: 'Folder has been updated.',
  folderDeleted: 'Folder has been deleted.',
  tooBig: 'The file size exceeds the maximum limit of 10 MB.',
  cloud: 'Attach From Cloud opens Books\' cloud picker (Zoho WorkDrive, Google Drive, Dropbox …), which is not part of this preview.',
  configure: 'Configure email address opens Books\' Mail-In settings, which are not part of this preview.',
  enable: 'Auto-upload needs Books\' statement-forwarding address, which is not part of this preview.',
} as const;
