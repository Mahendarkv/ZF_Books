/**
 * SETTINGS → AI INTEGRATION → AI AGENTS and → SETUP, from Books
 * (zohobooks_web templates/settings/ai/ziaagents, setup.hbs; the agents and
 * their states are Books' own fixture, mirage/fixtures/zia-agents.js, with its
 * history, zia-agent-history-meta.js / zia-agent-histories.js). Strings are
 * Books' i18n, verbatim.
 */

const ILL = '/illustrations/books/ai';

export type DeployType = 'digitalemployee' | 'userauth' | 'useroauth';

export interface AgentModelChoice { id: string; label: string }

export interface AiAgent {
  id: string;
  /** Books' templateName — its `data-test-title`. */
  templateName: string;
  name: string;
  description: string;
  deployed: boolean;
  status: 'active' | 'inactive';
  /** How it was deployed; `useroauth` needs authorising before it runs. */
  deploymentType?: DeployType;
  authorized?: boolean;
  /** Requests waiting for a person (`pending_manual_intervention`). */
  pending: number;
  supportsSchedule: boolean;
  schedule?: AgentSchedule;
  sampleDocument?: string;
  deployTypes: DeployType[];
  vendors: AgentModelChoice[];
  models: Record<string, AgentModelChoice[]>;
  vendor?: string;
  model?: string;
}

export interface AgentSchedule {
  /** Books shows the raw `repetition_type` — "daily". */
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  excludeWeekends: boolean;
  start: string;
}

const ZIA = { vendors: [{ id: '4', label: 'Zia' }], models: { 4: [{ id: '57', label: 'Internal LLM' }] } };

export const AI_AGENTS: AiAgent[] = [
  {
    id: '305099000000139015', templateName: 'zohobooks_estimate_discount_agent',
    name: 'Estimate Discount Agent',
    description: 'Handles estimate rejections by suggesting a discount and updating the estimate based on user input.',
    deployed: true, status: 'active', deploymentType: 'digitalemployee', authorized: true,
    pending: 3, supportsSchedule: false,
    deployTypes: ['digitalemployee', 'useroauth'], ...ZIA, vendor: '4', model: '57',
  },
  {
    id: '347859000000141015', templateName: 'zohobooks_overdue_invoice_schedule_agent',
    name: 'Overdue Invoice Agent',
    description: 'Automates overdue invoices—groups by customer, sends reminders, and returns clear responses.',
    deployed: true, status: 'active', deploymentType: 'digitalemployee', authorized: true,
    pending: 0, supportsSchedule: true,
    deployTypes: ['digitalemployee', 'useroauth'], ...ZIA, vendor: '4', model: '57',
  },
  {
    id: 'zohobooks_estimate_follow_up_agent', templateName: 'zohobooks_estimate_follow_up_agent',
    name: 'Estimate Follow Up Agent',
    description: 'Sends estimate emails with fetched details and personalized content.',
    deployed: false, status: 'inactive',
    pending: 0, supportsSchedule: false, sampleDocument: 'estimate_follow_up_agent_content.txt',
    deployTypes: ['digitalemployee', 'useroauth'], ...ZIA,
  },
];

/** Every agent's art — Books maps each template to `zp-custom-accounts`. */
export const AGENT_ICON = `${ILL}/zp-custom-accounts.svg`;
export const WARNING_ICON = `${ILL}/warning-orange.svg`;

export const AGENTS_COPY = {
  deployed: 'Deployed',
  active: 'Active',
  inactive: 'Inactive',
  viewDetails: 'View Details',
  authorise: 'Authorise',
  authorising: 'Authorising...',
  undeploy: 'Undeploy',
  more: 'More',
  editPreference: 'Edit Preference',
  reauthorise: 'Re-authorise',
  deploy: 'Deploy',
  deploying: 'Deploying',
  pending: (n: number) => `${n} requests are pending to be reviewed.`,
  viewRequests: 'View Requests',
  frequency: 'Frequency',
  newSchedule: 'New Schedule',
  editSchedule: 'Edit schedule',
  deleteSchedule: 'Delete schedule',
  defaultDocument: 'Default Document',
  /** Toasts. */
  preferenceUpdated: 'Preference updated successfully',
  statusUpdated: (status: string) => `Agent has been marked as ${status}.`,
  configurationDeleted: 'Configuration deleted successfully',
  scheduleSaved: 'Schedule saved successfully',
  scheduleDeleted: 'Schedule deleted successfully',
  messageSent: 'Agent action message sent successfully',
  /** Undeploy confirmation. */
  undeployTitle: 'Undeploy agent?',
  undeployMessage: 'Undeploying this agent will remove its configured preferences and stop any ongoing executions. The agent will remain available and can be deployed again whenever required.',
  cancel: 'Cancel',
};

export const DEPLOY_COPY = {
  title: 'Agent Deployment',
  editTitle: 'Edit Agent Preference',
  confirm: 'Deploy Agent',
  editConfirm: 'Update Preference',
  next: 'Next',
  back: 'Go Back',
  steps: { preference: 'Deploy Preference', provider: 'AI Provider Selection' },
  choosePreference: 'Choose a Deploy preference for your Agents.',
  chooseProvider: 'Choose a Provider preference for your Agents.',
  provider: 'AI Provider',
  model: 'Switch Model',
};

export const DEPLOY_OPTIONS: { value: DeployType; title: string; description: string }[] = [
  {
    value: 'digitalemployee',
    title: 'Digital Employee Deployment',
    description: 'The agent gets its own dedicated "robot user" account (Digital User). All actions it takes happen under that synthetic identity - not tied to any real person. Good for background automations where no human is actively involved.',
  },
  {
    value: 'userauth',
    title: 'User Authorization Deployment',
    description: "The agent runs as whoever clicks the button to invoke it. Each invocation uses that specific user's credentials. Good for on-demand actions where you want the agent to only do what the invoking user is already allowed to do.",
  },
  {
    value: 'useroauth',
    title: 'OAuth Token Deployment',
    description: "The agent is authorized once by whoever deploys it (via OAuth consent flow). After that, every invocation uses that deployer's credentials - regardless of who triggers it. It's a middle ground: not a fake robot account, but also not per-invoker auth.",
  },
];

/** Books' custom scheduler, as the agent schedule dialog uses it. */
export const SCHEDULE_COPY = {
  frequency: 'Frequency',
  runEvery: 'Scheduled task will be executed every',
  excludeWeekends: 'Exclude weekends',
  executeOn: 'Execute task on',
  start: 'Start Date & Time',
  save: 'Save',
  frequencies: [
    { id: 'daily', label: 'Daily', unit: 'Day(s)' },
    { id: 'weekly', label: 'Weekly', unit: 'Week(s)' },
    { id: 'monthly', label: 'Monthly', unit: 'Month(s)' },
    { id: 'yearly', label: 'Yearly', unit: 'Year(s)' },
  ],
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

/** An agent's history: columns from the meta, rows from the histories. */
export const AGENT_HISTORY = {
  title: 'Details',
  columns: [
    { id: 'estimate_id', label: 'Estimate ID' },
    { id: 'estimate_number', label: 'Estimate Number' },
    { id: 'customer_name', label: 'Customer Name' },
    { id: 'customer_email', label: 'Customer Email' },
    { id: 'total_amount', label: 'Estimate Total Amount' },
    { id: 'agent_status', label: 'Agent Status' },
  ],
  rows: [
    {
      id: '305099000000294459',
      status: 'Pending' as const,
      inputs: { estimate_number: 'QT-000017', total_amount: '560', customer_name: 'Avan' } as Record<string, string>,
      result: [{ message: 'Avan’s estimate was rejected. Apply 2% discount (₹11.20) or add a custom one?' }],
    },
  ],
  empty: 'There are no details',
  modalTitle: 'Agent Execution History',
  modalDescription: 'The agent has executed with the following result. Please review and click Proceed to continue, or enter new details below to modify the outcome.',
  placeholder: 'Please share the details to move forward',
  proceed: 'Proceed',
};

export const DOCUMENT_PREVIEW = (agent: string) => `This is a sample document preview for ${agent}`;

/* ── Setup: bring your own key ─────────────────────────────────────────── */

export interface AiVendor {
  id: 'openai' | 'anthropic' | 'google_ai';
  name: string;
  logo: string;
  helpUrl: string;
  enabled: boolean;
}

export const AI_VENDORS: AiVendor[] = [
  { id: 'openai', name: 'OpenAI', logo: `${ILL}/open-ai.svg`, helpUrl: 'https://platform.openai.com/settings/organization/api-keys', enabled: false },
  { id: 'anthropic', name: 'Anthropic', logo: `${ILL}/claude-icon.svg`, helpUrl: 'https://console.anthropic.com/', enabled: false },
  { id: 'google_ai', name: 'GeminiAI', logo: `${ILL}/gemini.svg`, helpUrl: 'https://aistudio.google.com/app/api-keys', enabled: false },
];

export const SETUP_COPY = {
  intro: 'With Zia already powering your business with AI enhancements, Zoho Books now lets you connect your preferred AI provider and use their models to process your data with added flexibility.',
  byok: 'Connect by bringing your own key',
  description: (vendor: string) => `Connect your ${vendor} account using your API key to let Zoho Books use ${vendor}'s capabilities for improved responses.`,
  active: 'Active',
  setupNow: 'Setup Now',
  editKey: 'Edit API Key',
  delete: 'Delete',
  configureAgent: 'Configure Agent',
  more: 'More',
  infoTitle: 'Before you proceed',
  infoDesc: (vendor: string) => `This feature uses an external service (${vendor} API). Kindly avoid sharing any confidential or personal information.`,
  infoData: 'You are responsible for the data you choose to share. Zoho Books does not assume responsibility for any information shared through this feature.',
  infoTerms: 'To learn how your data is used, kindly refer to the AI Terms and Conditions which you can review and accept from the AI Preferences page in Settings.',
  proceed: 'Proceed',
  cancel: 'Cancel',
  connectTitle: (vendor: string) => `Connect with ${vendor}`,
  apiKey: 'API Key',
  apiKeyPlaceholder: 'Enter key',
  findKey: 'Learn how to find your API key',
  connectNow: 'Connect Now',
  deleteConfirm: 'Are you sure you want to delete the API key?',
  /** Books shows the server's reply here; these stand in for it. */
  saved: (vendor: string) => `${vendor} API key has been saved.`,
  deleted: 'API key has been deleted.',
};

export const CLAUDE_AGENT_COPY = {
  title: 'Claude Agent',
  setupTitle: 'Get Started with Claude Agents',
  setupDescription: 'Enable Claude Agent to create custom agent actions. After creating an agent action, associate it with a workflow action in a Workflow Rule to run it automatically when the configured conditions are met.',
  enable: 'Enable',
  enabled: 'Claude Agents Enabled successfully.',
  empty: 'No agents found.',
  back: 'Back to Setup',
};
