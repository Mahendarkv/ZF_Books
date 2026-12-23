/**
 * DRE CONSOLE — types, copy and the mock seed behind the Deluge Settings page
 * and the Connections pages. The seed stands in for the DRE API;
 * `screens/useDre.ts` is the only consumer, so swapping it for real endpoints is
 * a one-file change.
 */

export type OrgRole = 'admin' | 'user';
export interface OrgMember { id: string; name: string; email: string; role: OrgRole }

export interface Org {
  id: string;
  name: string;
  adminId: string;
  members: OrgMember[];
}

export type VerificationStatus = 'pending' | 'verified';
export interface VerifiedEmail { email: string; name: string; status: VerificationStatus; sentAt: number | null; primary?: boolean }

export type ConnectionHealth = 'connected' | 'revoked';

export interface Connection {
  id: string;
  name: string;
  /** The Deluge handle — what `connection : "…"` takes. */
  linkName: string;
  service: string;
  scopes: string[];
  /** Who created it, kept for ever. The owner can change; the creator cannot. */
  createdBy: string;
  /** Who may modify it. Null when that member left the org. */
  ownerId: string | null;
  formerOwnerName: string | null;
  health: ConnectionHealth;
  loginUserCredentials: boolean;
}

export const SEED_ORG: Org = {
  id: '71982800',
  name: 'Dunder Mifflin pvt Ltd',
  adminId: 'u1',
  members: [
    { id: 'u1', name: 'Mahendar', email: 'mahendar@dundermifflin.example', role: 'admin' },
    { id: 'u2', name: 'Priya Raman', email: 'priya@dundermifflin.example', role: 'admin' },
    { id: 'u3', name: 'Arjun Nair', email: 'arjun@dundermifflin.example', role: 'user' },
    { id: 'u4', name: 'Divya Menon', email: 'divya@dundermifflin.example', role: 'user' },
  ],
};

export const SEED_EMAILS: VerifiedEmail[] = [
  { email: 'mahendar@dundermifflin.example', name: 'Mahendar', status: 'verified', sentAt: null, primary: true },
  { email: 'accounts@dundermifflin.example', name: 'Accounts', status: 'verified', sentAt: null },
];

const conn = (id: string, name: string, linkName: string, service: string, ownerId: string, createdBy: string, scopes: string[], health: ConnectionHealth = 'connected'): Connection =>
  ({ id, name, linkName, service, scopes, createdBy, ownerId, formerOwnerName: null, health, loginUserCredentials: true });

export const SEED_CONNECTIONS: Connection[] = [
  conn('c1', 'Payroll', 'payroll', 'Zoho Payroll', 'u1', 'Mahendar', ['zohopayroll.employee.Update', 'zohopayroll.forms.all', 'ZohoPayroll.employee.READ', 'ZohoPayroll.employee.UPDATE']),
  conn('c2', 'CRM Deals', 'crm_deals', 'Zoho CRM', 'u2', 'Priya Raman', ['ZohoCRM.modules.deals.ALL']),
  conn('c3', 'Projects', 'projects', 'Zoho Projects', 'u3', 'Arjun Nair', ['ZohoProjects.projects.READ']),
  conn('c4', 'Bigin Contacts', 'bigin_contacts', 'Bigin', 'u3', 'Arjun Nair', ['ZohoBigin.modules.contacts.ALL'], 'revoked'),
  conn('c5', 'Directory', 'directory', 'Zoho Directory', 'u4', 'Divya Menon', ['ZohoDirectory.users.READ']),
];

export const RESEND_COOLDOWN_MS = 30_000;

export const USAGE_ROWS = [
  { name: 'Deluge Webhook', total: 75000, used: 0 },
  { name: 'Invoke URL', total: 250000, used: 0 },
  { name: 'Send Mail', total: 10000, used: 0 },
] as const;

export const DRE_COPY = {
  title: 'Deluge Settings',
  tabs: { console: 'Console', usage: 'Usage Details' },
  usage: {
    heading: 'Deluge Components Usage (per Day)',
    caption: 'Deluge components usage per day',
    cols: { name: 'Component Name', total: 'Total', used: 'Used', remaining: 'Remaining' },
  },
  org: {
    detailsTitle: 'Organization',
    detailsIntro: 'The organization Deluge runs as, and the admin who manages it.',
    id: 'Organization ID',
    name: 'Organization Name',
    nameRequired: 'Enter an organization name.',
    admin: 'Admin User',
    adminHelp: 'Only a user who is an admin in Zoho Books can be made the Deluge admin.',
    adminPlaceholder: 'Select an admin',
    adminNow: (n: string) => `${n} is the admin for this organization.`,
    save: 'Save Changes',
    cancel: 'Cancel',
    saved: 'Organization details updated.',
    confirmTitle: 'Reassign admin?',
    confirmBody: (from: string, to: string) => `${from} will stop being the admin and ${to} will take over. This takes effect immediately.`,
    confirm: 'Reassign Admin',
    membersTitle: 'Members',
    memberCols: { name: 'Name', email: 'Email', role: 'Role', actions: 'Actions' },
    adminTag: 'Admin',
    memberTag: 'User',
    remove: 'Remove from org',
    cannotRemoveAdmin: 'Reassign the admin before removing this user.',
    removeTitle: (name: string) => `Remove ${name}?`,
    removeNoConnections: 'This user owns no connections.',
    removeWithConnections: (n: number) => `This user owns ${n} connection${n === 1 ? '' : 's'}. Choose who they should belong to from now on.`,
    removeOwner: 'Reassign connections to',
    removeConfirm: 'Remove User',
    removed: (name: string) => `${name} has been removed.`,
    removedReassigned: (name: string, n: number) => `${name} has been removed and ${n} connection${n === 1 ? '' : 's'} reassigned.`,
  },
  email: {
    title: 'Verified Email Addresses',
    intro: 'These addresses are verified with DRE and can be used to send mail from Deluge. Add another address and we send it a verification mail.',
    label: 'Add Email Address',
    placeholder: 'name@company.com',
    add: 'Send Verification Mail',
    resend: 'Resend',
    remove: 'Remove',
    invalid: 'Enter a valid email address.',
    duplicate: 'That address is already on the list.',
    sent: (email: string) => `Verification mail sent to ${email}.`,
    failed: 'DRE could not send the mail. Try again.',
    simulate: 'Mark verified',
    status: { pending: 'Pending', verified: 'Verified' },
    cols: { email: 'Email Address', status: 'Status', actions: 'Actions' },
    cooldown: (s: number) => `Resend in ${s}s`,
    empty: 'No addresses yet.',
    removed: (e: string) => `${e} removed.`,
  },
  connections: {
    title: 'My Connections',
    cols: { name: 'Connection', service: 'Service', owner: 'Owner', status: 'Status', actions: 'Actions' },
    caption: 'Connections in this organization',
    ownerRemoved: 'Owner removed',
    formerOwner: (n: string) => `Was ${n}`,
    connected: 'Connected',
    revoked: 'Revoked',
    viewingAs: 'Viewing as',
    youOwn: 'You',
    changeOwner: 'Change Owner',
    viewOnly: 'Only the owner can modify this connection.',
    viewOnlyBadge: 'View only',
    bulkUpdate: (n: number) => `Change owner of ${n} selected`,
    banner: (n: number) => `${n} connection${n === 1 ? ' has' : 's have'} no owner because the user who owned ${n === 1 ? 'it was' : 'them were'} removed. An admin can assign a new owner.`,
    modalTitle: 'Change connection owner',
    modalBody: (names: string) => `The new owner will be the only person who can modify: ${names}. Everyone invited can still use ${names.includes(',') ? 'them' : 'it'}.`,
    newOwner: 'New owner',
    ownerPlaceholder: 'Select a user',
    save: 'Assign Owner',
    cancel: 'Cancel',
    updated: (n: number) => `${n} connection${n === 1 ? '' : 's'} updated.`,
    empty: 'No connections yet.',
    back: 'Back to My Connections',
    createdBy: (n: string) => `Created by ${n}`,
    revoke: 'Revoke',
    reconnect: 'Reconnect',
    revokedToast: (n: string) => `${n} revoked.`,
    summary: 'Connection Summary',
    f: { name: 'Connection Name', service: 'Service Name', link: 'Connection Link Name', status: 'Status', scopes: 'Scopes', login: 'Credentials of Login User?', owner: 'Owner' },
    yes: 'Yes', no: 'No',
    sample: 'Sample Code',
    copy: 'Copy',
    copied: 'Code copied.',
  },
} as const;

export type ServiceKind = 'default' | 'custom';
export interface Service { id: string; name: string; kind: ServiceKind; icon: 'sales' | 'items' | 'apps' | 'users' | 'bank' | 'build' | 'documents' | 'configure' | 'reports' | 'timesheets' | 'payroll' | 'inventory' }

/** The service picker's roster, in the order the Books page shows. Names only — no brand art is in the canon yet. */
export const SERVICES: Service[] = [
  { id: 'payroll', name: 'Zoho Payroll', kind: 'default', icon: 'payroll' },
  { id: 'catalyst', name: 'Catalyst by Zoho', kind: 'default', icon: 'build' },
  { id: 'alarmsone', name: 'AlarmsOne', kind: 'default', icon: 'reports' },
  { id: 'bigin', name: 'Bigin', kind: 'default', icon: 'sales' },
  { id: 'fsm', name: 'Zoho FSM', kind: 'default', icon: 'inventory' },
  { id: 'booking', name: 'Zoho Booking', kind: 'default', icon: 'timesheets' },
  { id: 'iot', name: 'Zoho IOT', kind: 'default', icon: 'configure' },
  { id: 'revacc', name: 'Zoho Revacc', kind: 'default', icon: 'bank' },
  { id: 'books', name: 'Zoho Books', kind: 'default', icon: 'documents' },
  { id: 'directory', name: 'Zoho Directory', kind: 'default', icon: 'users' },
  { id: 'one', name: 'Zoho One', kind: 'default', icon: 'apps' },
  { id: 'crm', name: 'Zoho CRM', kind: 'default', icon: 'sales' },
  { id: 'projects', name: 'Zoho Projects', kind: 'default', icon: 'items' },
  { id: 'endpoint', name: 'Endpoint Central', kind: 'default', icon: 'configure' },
  { id: 'qntrl', name: 'Qntrl', kind: 'default', icon: 'build' },
  { id: 'rest', name: 'REST API (OAuth 2.0)', kind: 'custom', icon: 'build' },
  { id: 'apikey', name: 'API Key', kind: 'custom', icon: 'configure' },
];

export const CURRENT_USER_ID = 'u1';

export const OVERVIEW_COPY = {
  title: 'Connections',
  newConnection: 'New Connection',
  whatTitle: 'What are Connections?',
  whatBody: 'Connections are used to authenticate requests that are sent to third party services and can be used in the functions. To get the required information from the third party service into your Zoho Books, you need to create a connection that integrates your Zoho Books with third party service and then write a function that lets you execute this connection whenever necessary.',
  viewMine: 'View My Connections',
  typesTitle: 'Types of Connections',
  preTitle: 'Pre Defined Connections',
  preBody: 'Pre Defined connections are the third party services that Zoho Books is already connected with. You will just have to enter the basic details required to set up the connection. The pre defined connections will be found in the Default Service section.',
  customTitle: 'Custom Connections',
  customBody: 'If you want to connect with other third party services that are not listed under the Default Service category, you can create it in the Custom Service section. You will have to enter specific details such as the Authentication Type, Authentication specific details and Connection Name of the application that has to be connected.',
  viewAll: 'View All',
  note: 'To use the connection that you have created, copy and paste the code snippet from the connection details page into the function editor and replace it with the appropriate values.',
} as const;

export const CREATE_COPY = {
  title: 'Create Connection',
  intro: "Provide the connection details for the required service and click 'Create and Connect'. In the next step, you will need to authenticate with your login details in order to utilize the connection.",
  rail: { connections: 'Connections', mine: 'My Connections', system: 'System Connections', services: 'Services', def: 'Default Services', custom: 'Custom Services' },
  step1: '1. Pick Your Service',
  step2: '2. Connection Details',
  search: 'Search services',
  sortLabel: 'Sort A to Z',
  serviceName: 'Service Name',
  connName: 'Connection Name',
  owner: 'Connection Owner',
  ownerHelp: 'The member this connection runs as. If they leave the organization, an admin can reassign it from My Connections.',
  create: 'Create And Connect',
  cancel: 'Cancel',
  created: (n: string) => `${n} connection created.`,
  pickFirst: 'Pick a service to enter its details.',
} as const;

export const FUNCTION_COPY = {
  title: 'New Function',
  name: 'Function Name', description: 'Description', module: 'Module', language: 'Programming Language',
  hint: 'Enter a script to create a custom task that you want to perform in Zoho Books.',
  links: { status: 'Custom Execution Status', usage: 'View Deluge Components Usage', connections: 'Connections' },
  connModalTitle: 'Insert a connection',
  connModalBody: 'Pick a connection to add its call to your script.',
  connNoOwner: 'Owner removed — reassign it before using it in a function.',
  connInserted: (n: string) => `Inserted ${n}.`,
  save: 'Save', cancel: 'Cancel',
  nameRequired: 'Enter a function name.',
  saved: 'Function saved.',
  palette: [
    { group: 'Basic', items: [
      { label: 'set variable', code: 'myVar = "";' },
      { label: 'add comment', code: '// comment' },
      { label: 'info', code: 'info "message";' },
    ] },
    { group: 'Condition', items: [
      { label: 'if', code: 'if ( condition )\n{\n}' },
      { label: 'else if', code: 'else if ( condition )\n{\n}' },
      { label: 'else', code: 'else\n{\n}' },
    ] },
    { group: 'Notifications', items: [
      { label: 'send mail', code: 'sendmail\n[\n  from: zoho.adminuserid\n  to: "name@company.com"\n  subject: "Subject"\n  message: "Body"\n]' },
      { label: 'post to chat', code: 'zoho.cliq.postToUser("name", "message");' },
    ] },
  ],
} as const;

export const CONSOLE_COPY = {
  profileTitle: 'Deluge Admin',
  profileIntro: 'The organization Deluge runs as, and the admin who manages it. Edit the details or hand the admin role to another Books admin.',
  edit: 'Edit Profile',
  editTitle: 'Edit Deluge Profile',
  fields: { org: 'Organization Name', orgId: 'Organization ID', admin: 'Admin User', email: 'Admin Email', role: 'Role' },
  roleAdmin: 'Deluge Admin',
  adminHelp: 'Only a user who is an admin in Zoho Books can be the Deluge admin.',
  emailsTitle: 'Verified Email Addresses',
  emailsIntro: 'Add the addresses your functions may send from. Each one gets a verification mail from DRE and is usable once it shows Verified.',
  addEmail: 'Add Email',
  addTitle: 'Add Email Address',
  addBody: 'We send a verification mail to this address through DRE. Open the link in it to finish.',
  nameLabel: 'Name',
  namePlaceholder: 'Accounts Team',
  nameHelp: 'Shown as the sender name in the From line.',
  nameRequired: 'Enter a name.',
  addLabel: 'Email Address',
  sendVerification: 'Send Verification Mail',
  primary: 'Primary',
  cols: { name: 'Name', email: 'Email Address', status: 'Status' },
  noteLead: 'Note:',
  note: 'Verified email addresses can be used as the sender for function notifications. When a script sends mail, or a notification is triggered from the script, the From address must be one of the verified addresses above.',
} as const;

export const OVERLAY_COPY = {
  title: 'Connections',
  close: 'Close',
  rail: { connections: 'Connections', mine: 'My Connections', system: 'System Connections', services: 'Services', def: 'Default Services', custom: 'Custom Services' },
  listTitle: 'My Connections',
  listIntro: 'Connections created by you and the administrators of your organization are listed here. You can let other users of your organization utilize your connections. Changes made to such connections will also affect the users who utilize them.',
  create: 'Create Connection',
  search: 'Search connections',
  sort: 'Sort by name',
  systemEmpty: 'There are no system connections in this organization.',
  more: 'More actions',
  delete: 'Delete',
} as const;
