/**
 * The features the AI Integration → Preferences tab configures, and the models
 * they can be pointed at.
 *
 * Copy is from Figma 284:880 verbatim, including its own punctuation. No JSX,
 * so this stays a plain module.
 */

/*  ── THE MODEL LIST IS FLAT, AND GROUPED BY ADJACENCY ──────────────────────
    `Select` emits a heading wherever `group` changes and a rule above every
    heading but the first, so the order here IS the order in the list. Keep an
    assistant's models together; splitting them would render its name twice,
    which is the honest result of the array rather than a bug.

    This is the merge the Preferences page is about: the mock had an ASSISTANT
    select and a MODEL select side by side, which let a user pick a pair that
    does not exist. One list of real pairs cannot.  */
export interface AiModelOption {
  value: string;
  label: string;
  group: string;
  /** The line under the field once chosen — what this model is good at. */
  blurb: string;
}

export const AI_MODELS: AiModelOption[] = [
  {
    group: 'Zia', value: 'zia-internal', label: 'Internal LLM',
    blurb: 'Runs inside Zoho. No data leaves your organisation.',
  },
  {
    group: 'OpenAI', value: 'openai-gpt-4o', label: 'GPT 4.0',
    blurb: 'Ideal for structured business data and transactional workflows.',
  },
  {
    group: 'OpenAI', value: 'openai-opus-3', label: 'Opus 3.0',
    blurb: 'Most capable model for complex reasoning, analysis and multi-step tasks.',
  },
  {
    group: 'Anthropic', value: 'anthropic-sonnet', label: 'Claude Sonnet',
    blurb: 'Best for document analysis, summarization and intelligent insights.',
  },
  {
    group: 'GeminiAI', value: 'gemini-pro', label: 'Gemini Pro',
    blurb: 'Great for multi-channel support and customer interactions.',
  },
];

export interface AiFeature {
  id: string;
  title: string;
  description: string;
  model: string;
  enabled: boolean;
  /** Requests consumed and allowed. PER FEATURE, not per model — see below. */
  used: number;
  limit: number;
  /**
   * The model cannot be changed for this feature. Figma draws WhatsApp's
   * model greyed with no caret; merged into one control, that is a disabled
   * select rather than a missing one — the user still needs to see WHICH
   * model is running, they just cannot change it.
   */
  locked?: boolean;
  /** The inline strip under the description. */
  note?: { users: number };
}

/*  USAGE LIMITS ARE PER FEATURE, NOT PER MODEL — and the mock settles it: five
    rows show 5,000 / 2,000 / 1,000 / 500 / 1,000 against the SAME model. A
    limit that followed the model would make those five numbers one number.  */
export const AI_FEATURES: AiFeature[] = [
  {
    id: 'ask-zia',
    title: 'Ask Zia',
    description:
      'Ask Zia is a conversational assistant that helps you complete tasks using your natural language input.',
    model: 'openai-opus-3', enabled: true, used: 1200, limit: 5000,
  },
  {
    id: 'zia-invoice-insights',
    title: 'Zia Invoice Insights',
    description:
      'Get insightful, actionable summaries for invoices to identify high-risk customers, overdue amounts, and send bulk payment reminders instantly.',
    model: 'anthropic-sonnet', enabled: true, used: 850, limit: 2000,
  },
  {
    id: 'co-create',
    title: 'Co Create',
    description:
      'The CoCreate AI Agent lets you create transactions that include Quotes, Sales Orders, Invoices, and Credit Notes easily using simple prompts.',
    model: 'openai-gpt-4o', enabled: true, used: 420, limit: 1000,
  },
  {
    id: 'speech-assistant',
    title: 'Speech Assistant',
    description:
      'Use voice input in English to ask questions or perform actions in Ask Zia, and create transactions in Co Create.',
    model: 'openai-gpt-4o', enabled: false, used: 120, limit: 500,
  },
  {
    id: 'whatsapp-zia-agent',
    title: 'WhatsApp Zia Agent',
    description:
      'Finance management just got easier and smarter, Manage your books anytime, anywhere with Zia Agent',
    model: 'zia-internal', enabled: true, used: 310, limit: 1000,
    locked: true,
    note: { users: 25 },
  },
];

/*  GREEN UNTIL IT MATTERS, THEN RED. Two tones, as asked — and the threshold
    is the page's decision rather than `Progress`'s, which only knows a number.

    80 is the line because a usage meter's job is to warn before the wall, not
    to report hitting it: at 80% of a 500-request month there are 100 left,
    which is time to act. Every row in the mock is under 45, so nothing turns
    red there — the red state is reachable in Storybook's `OverLimit` story.  */
export const USAGE_DANGER_AT = 80;
