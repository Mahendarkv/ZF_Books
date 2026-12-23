import type { ReactNode } from 'react';
import { Text } from '@canon';

/**
 * SETTINGS → AI INTEGRATION → MCP. Every string is Books' own, verbatim, from
 * the zoho_mcp branch of zohobooks_web (app/i18n/en/settings.properties and
 * home.properties), with {{serviceName}} resolved to Zoho Books. Changing the
 * copy here without changing it there makes the canon describe a product that
 * does not exist.
 */

const PRODUCT = 'Zoho Books';

/** Books' MCP art, copied from zohobooks_web app/styles/svgs/books (zb-mcp-*, claude-icon, zb-cursor…). */
const MCP_ART = '/illustrations/books/mcp';

/** Bold inside a step, as Books' <b>. The size matches the step's own text. */
const b = (t: string, size: 'body' | 'body-sm' = 'body') => (
  <Text as="strong" size={size} weight="semibold">{t}</Text>
);

/* ── the MCP card on the Features tab ────────────────────────────────────── */

export const MCP_CARD = {
  heading: 'Configure MCP Server Access Permission',
  title: 'MCP Client Server',
  activeTitle: 'MCP Client',
  description: `Model Context Protocol (MCP) lets AI tools like Claude connect to your ${PRODUCT} organization. Once enabled, connected tools can view your transactions, contacts, and reports, and help you analyze business performance and complete accounting tasks. You can control whether they can create, update, or delete records, or disable MCP at any time.`,
  claudeTitle: 'Connect with Claude Connector',
  claudeDescription: `Connect Claude to your ${PRODUCT} organization and use its tools to manage your accounting data with natural language.`,
  claudeCta: 'Connect with Claude',
  setupHeader: 'How to Setup',
  setupTime: '2 min',
  setupTools: '50+ tools',
  coachTitle: 'Turn on MCP access first',
  coachDescription: `Switch on MCP to let Claude connect to your ${PRODUCT} organization. You'll choose what Claude can access next.`,
  coachOk: 'Ok, got it',
};

/** The connector's listing on Claude — what "Connect with Claude" opens. */
export const CLAUDE_CONNECTOR_URL = 'https://claude.com/marketplace/connectors/zoho-books';

/* ── permissions ─────────────────────────────────────────────────────────── */

export type McpPermission = 'read' | 'write' | 'delete';

export const MCP_PERMISSIONS: { value: McpPermission; label: string; description: string; tag?: string; locked?: boolean }[] = [
  { value: 'read', label: 'Read', tag: 'Always on', locked: true, description: "View your organization's transactions, contacts, and reports." },
  { value: 'write', label: 'Create and Update', description: 'Create transactions, record payments, and update existing records.' },
  { value: 'delete', label: 'Delete', description: 'Delete records from your organization.' },
];

export const MCP_ENABLE = {
  title: 'Enable MCP to Connect Claude',
  description: `To connect Claude to ${PRODUCT}, first enable MCP for this organization. MCP lets Claude work with your ${PRODUCT} data. Choose what Claude can do.`,
  legend: 'MCP Permissions',
  note: 'You can change this access anytime in Settings › AI Integration.',
  cta: 'Enable MCP',
};

/**
 * Settings' own names for the access levels (mcp-connection service,
 * `zb.sett.ai.mcp.access.*`) — the card's ticks, and the Enable / Edit dialogs
 * opened from Settings. Home's enable dialog keeps its friendlier names
 * (MCP_PERMISSIONS above).
 */
export const MCP_ACCESS: { value: McpPermission; label: string; description: string; tag?: string; locked?: boolean }[] = [
  { value: 'read', label: 'Read / Get', tag: 'Always on', locked: true, description: 'Allow MCP clients to read and retrieve records from the organization.' },
  { value: 'write', label: 'Create / Update', description: 'Allow MCP clients to create new records and modify existing ones.' },
  { value: 'delete', label: 'Delete', description: 'Allow MCP clients to permanently remove records. Deleted data may not be recoverable.' },
];

/** Settings' Enable and Edit dialogs (Settings::Ai::McpEnableModal). */
export const MCP_SETTINGS_ENABLE = {
  title: 'Enabling MCP Connection',
  description: `By enabling the MCP in ${PRODUCT}, you are allowing MCP clients to connect to your organization with the following access.`,
  cta: 'Enable',
};

export const MCP_EDIT = {
  title: 'Edit MCP Access',
  description: `Choose what MCP clients such as Claude can do in your ${PRODUCT} organization.`,
  cta: 'Save',
};

export const MCP_ACCESS_COPY = {
  legend: 'Access permissions',
  note: 'Changes apply to every MCP client connected to this organization.',
  updated: 'MCP access has been updated.',
};

export const MCP_DISABLE = {
  title: 'Disable MCP Access?',
  description: `Are you sure you want to disable MCP access? MCP clients will no longer be able to connect to your ${PRODUCT} organization.`,
  cta: 'Disable MCP Access',
};

/* ── "How to Setup" — the Claude connector, seven steps ──────────────────── */

export const CLAUDE_SETUP_STEPS: { id: string; children: ReactNode }[] = [
  { id: '1', children: <>Log into your {b('Claude')} account.</> },
  { id: '2', children: <>Click {b('Customize')} on the left sidebar.</> },
  { id: '3', children: <>In the Customize Claude page, click {b('Connectors')} on the left sidebar.</> },
  { id: '4', children: <>Click the {b('+ icon')} next to Connectors, and select {b('Browse connectors')} from the dropdown.</> },
  { id: '5', children: <>In the Directory pop-up, search for {PRODUCT} and select it.</> },
  { id: '6', children: <>Click {b('Connect')} next to {PRODUCT}.</> },
  { id: '7', children: <>In the Install {PRODUCT} pop-up, select the region where your account is hosted, and click {b('Continue')}.</> },
];

/* ── the MCP Client tab, off ─────────────────────────────────────────────── */

export const MCP_CLIENT_OFF = {
  title: `Bring ${PRODUCT} into your AI assistant`,
  description: 'Enable MCP access so tools like Claude and Gemini can securely read your books and take actions, right from the chat.',
  benefits: [
    'Ask about invoices, bills and reports in plain language',
    'Create and update records — only with your approval',
    'Works with Claude, Gemini, Cursor and any MCP-compatible client',
  ],
  cta: 'Enable MCP Connection',
  howHeader: 'How to Connect',
  videoHeader: 'Video tutorials',
};

export const HOW_TO_CONNECT: { id: string; children: ReactNode }[] = [
  { id: '1', children: <>Click {b('Enable MCP Connection')}.</> },
  { id: '2', children: <>Review your {b('AI agent permissions')} and click {b('Enable')}.</> },
  { id: '3', children: <>Choose {b('Claude Connector')} or {b('Zoho MCP')}.</> },
  { id: '4', children: <>Copy your {b('MCP Server URL')} from the Integration page and configure your AI client.</> },
  { id: '5', children: <>Connect your AI agent to {PRODUCT}.</> },
  { id: '6', children: <>Use {b('Zoho MCP Connectors')} to create invoices, record payments, and fetch reports.</> },
];

export interface McpVideo {
  id: string;
  title: string;
  description: string;
  duration: string;
  /** The thumbnail's wash: Books' `.mcp-v2-thumb-claude` / `-zoho-mcp`. */
  theme: 'claude' | 'mcp';
  /** Marks for the thumbnail. */
  marks: { src: string; alt: string }[];
}

/** Durations are Books' placeholders too — its controller notes the final videos are not published yet. */
export const MCP_VIDEOS: McpVideo[] = [
  {
    id: 'claude-connector', title: 'Connect via Claude Connector', duration: '3:24', theme: 'claude',
    description: `Access 50+ tools with the ${PRODUCT} Claude Connector`,
    marks: [{ src: `${MCP_ART}/claude-icon.svg`, alt: 'Claude' }, { src: `${MCP_ART}/books-logo.svg`, alt: PRODUCT }],
  },
  {
    id: 'zoho-mcp', title: 'Connect via Zoho MCP', duration: '4:10', theme: 'mcp',
    description: 'Build your own server or use predefined ones',
    marks: [{ src: `${MCP_ART}/zoho-mcp-logo.svg`, alt: 'Zoho MCP' }, { src: `${MCP_ART}/books-logo.svg`, alt: PRODUCT }],
  },
];

/* ── the MCP Client tab, on ──────────────────────────────────────────────── */

export const MCP_CLIENT_ON = {
  apiUsage: 'See API Usage',
  disable: 'Disable MCP Access',
  claudeCta: 'Use Claude Connector',
  serversHeader: 'Connect with Zoho MCP',
  serversDescription: `A collection of MCP servers that provide a secure bridge for AI agents to access ${PRODUCT}.`,
  seeAll: 'See all MCP servers',
  install: 'Install',
  viewMore: 'View more',
  createTitle: 'Create your own Zoho MCP Server',
  createHighlight: 'own Zoho MCP',
  createDescription: 'Select the tools and access you need for your server using Zoho MCP.',
  createCta: 'Explore Zoho MCP',
};

export type McpClientId = 'claude' | 'vscode' | 'windsurf' | 'cursor';

/** The details panel's client tabs, in Books' order (mcp-server-details.ts setupClients). */
export const MCP_CLIENTS: { id: McpClientId; name: string; logo: string; canInstall: boolean }[] = [
  { id: 'claude', name: 'Claude Desktop', logo: `${MCP_ART}/claude-icon.svg`, canInstall: false },
  { id: 'cursor', name: 'Cursor', logo: `${MCP_ART}/cursor.svg`, canInstall: true },
  { id: 'windsurf', name: 'Windsurf', logo: `${MCP_ART}/windsurf.svg`, canInstall: true },
  { id: 'vscode', name: 'VS Code', logo: `${MCP_ART}/vscode.svg`, canInstall: true },
];

/** A server card's Install menu (mcp-client.ts installClients). */
export const INSTALL_CLIENTS: McpClientId[] = ['vscode', 'windsurf', 'cursor'];

/** Per-client set-up. `url: true` puts the server's URL, with a copy button, under that step. */
export const MCP_CLIENT_STEPS: Record<McpClientId, { id: string; title: string; description: string; url?: boolean }[]> = {
  claude: [
    { id: '1', title: 'Open Claude Desktop MCP Configuration', description: 'Open Claude Desktop and go to Settings → Connectors.' },
    { id: '2', title: 'Add MCP Server as Connector', url: true, description: 'Click "Add custom connector" at the bottom of the section. And add the below URL as the connector\'s remote MCP server URL with a relevant server name.' },
    { id: '3', title: 'Connect to MCP', description: 'Once the MCP is added, wait till the MCP server is listed and click on "Connect". It\'ll open the authorization page. Give consent and connect to the MCP.' },
    { id: '4', title: 'Finish configuration', description: 'MCP is now configured as a connector and can be used with Claude. To ensure the connector is available for your prompts, click the "+" icon in the prompt input box and verify that the added connector is enabled.' },
  ],
  vscode: [
    { id: '1', title: 'Open VS Code Command Palette', description: 'Open VS Code, open the Command Palette, and run "MCP: Add Server".' },
    { id: '2', title: 'Add MCP Server', url: true, description: 'Select "HTTP" as the server type and add the below URL as the server URL with a relevant server name.' },
    { id: '3', title: 'Connect to MCP', description: 'Start the server from the MCP servers list and complete the authorization when prompted to connect to the MCP.' },
  ],
  windsurf: [
    { id: '1', title: 'Open Windsurf MCP Settings', description: 'Open Windsurf and go to Settings → Cascade → MCP Servers, and click "Manage MCPs".' },
    { id: '2', title: 'Add MCP Server', url: true, description: 'Click "View raw config" and add the below URL as the server URL with a relevant server name.' },
    { id: '3', title: 'Connect to MCP', description: 'Save the configuration and refresh the MCP servers list. Complete the authorization when prompted to connect to the MCP.' },
  ],
  cursor: [
    { id: '1', title: 'Open Cursor MCP Settings', description: 'Open Cursor and go to Settings → Cursor Settings → MCP.' },
    { id: '2', title: 'Add MCP Server', url: true, description: 'Click "Add new global MCP server" and add the below URL as the server\'s remote URL with a relevant server name.' },
    { id: '3', title: 'Connect to MCP', description: 'Save the configuration and enable the server. Complete the authorization when prompted to connect to the MCP.' },
  ],
};

export interface McpServer {
  id: string;
  name: string;
  description: string;
  /** Books' own server mark (zb-mcp-server-*), and its tile's hue. */
  icon: string;
  tone: 'blue' | 'orange' | 'green' | 'purple';
  url: string;
  tools: number;
  capabilities: string[];
}

export const MCP_SERVERS: McpServer[] = [
  {
    id: 'accountant_management', name: 'Accountant Management System', icon: `${MCP_ART}/server-accountant.svg`, tone: 'blue', tools: 10,
    description: 'Manage accountants, their roles, permissions, and access across your accounting workflows.',
    url: 'https://<accountant-management-server>.zohomcp.in/mcp/<key>/message',
    capabilities: ['Accountants', 'Roles', 'Permissions', 'Client access', 'Audit trail', 'Invitations'],
  },
  {
    id: 'financial_overview', name: 'Books Financial Overview', icon: `${MCP_ART}/server-financial.svg`, tone: 'orange', tools: 12,
    description: "Get a quick view of your organization's financial health, including cash flow, receivables, payables, and key reports.",
    url: 'https://<financial-overview-server>.zohomcp.in/mcp/<key>/message',
    capabilities: ['Cash flow', 'Receivables', 'Payables', 'Profit & Loss', 'Balance sheet', 'Aging reports', 'Trial balance', 'Budgets'],
  },
  {
    id: 'transactions', name: 'Books Transactions & Creation', icon: `${MCP_ART}/server-transactions.svg`, tone: 'green', tools: 15,
    description: 'Create and manage transactions such as invoices, bills, expenses, and payments directly from your AI agent.',
    url: 'https://<transactions-server>.zohomcp.in/mcp/<key>/message',
    capabilities: ['Invoices', 'Bills', 'Expenses', 'Payments', 'Credit notes', 'Sales orders', 'Purchase orders'],
  },
  {
    id: 'custom_modules', name: 'Custom Module Customisation', icon: `${MCP_ART}/server-custom-modules.svg`, tone: 'purple', tools: 8,
    description: 'Read and manage records in your custom modules, and keep their fields and data in sync with your workflows.',
    url: 'https://<custom-modules-server>.zohomcp.in/mcp/<key>/message',
    capabilities: ['Read records', 'Create records', 'Update records', 'Field mapping', 'Search records', 'Bulk sync'],
  },
];

export const MCP_DETAILS = {
  subtitle: 'MCP Server',
  urlLabel: 'Server URL',
  urlHint: 'Share this URL only with AI clients you trust.',
  copy: 'Copy',
  copyUrl: 'Copy URL',
  copied: 'Copied',
  /** zb.form.clipboard.success — the toast after any copy. */
  copiedToast: 'Successfully Copied',
  capabilitiesHeader: 'What this server can do',
  setupHeader: 'Set up in your AI client',
  install: (client: string) => `Install in ${client}`,
  close: 'Close',
  /** Books shows four capability tags, then "+N more". */
  visibleCapabilities: 4,
};
