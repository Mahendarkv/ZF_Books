import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState } from './EmptyState';
import { Button } from '../Button/Button';

/**
 * What a place is FOR, before anything is in it — centred, on a measure,
 * ending in the one action that fills it.
 *
 * Marks are brand marks on `surface/plate`, which does not flip with the pane:
 * check the Dark story, where a flipping plate would erase a dark mark.
 */
const meta = {
  title: 'Components/EmptyState', component: EmptyState,
  parameters: { layout: 'padded' },
  args: { title: '' },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

const mark = (src: string, alt: string) => (
  <img src={src} alt={alt} width={40} height={40} className="size-full" />
);

/** Settings > AI Integration > MCP Client, while MCP is off. */
export const McpOff: Story = {
  args: {
    marks: [
      mark('/brand/zoho/books.svg', 'Zoho Books'),
      mark('/brand/ai/anthropic.svg', 'Claude'),
      mark('/brand/ai/gemini.svg', 'Gemini'),
      mark('/brand/ai/openai.svg', 'ChatGPT'),
    ],
    title: 'Bring Zoho Books into your AI assistant',
    description: 'Enable MCP access so tools like Claude and Gemini can securely read your books and take actions, right from the chat.',
    checklist: [
      'Ask about invoices, bills and reports in plain language',
      'Create and update records — only with your approval',
      'Works with Claude, Gemini, Cursor and any MCP-compatible client',
    ],
    action: <Button>Enable MCP Connection</Button>,
  },
};

/** Title and action only — the minimum. */
export const Minimal: Story = {
  args: { title: 'No reporting tags yet', action: <Button>New Reporting Tag</Button> },
};

/** The longest realistic copy: the description wraps on the 560 measure, not the page's width. */
export const Overflow: Story = {
  args: {
    ...McpOff.args,
    title: 'Bring Zoho Books, Zoho Inventory and Zoho Billing into every AI assistant your team uses',
    description: 'Enable MCP access so tools like Claude, Gemini, ChatGPT, Cursor, Windsurf and VS Code can securely read your books, reconcile transactions, draft invoices and fetch reports — right from the chat, with every change waiting for your approval.',
  },
};

/** Dark — the plates stay light under marks that carry their own colour. */
export const Dark: Story = {
  ...McpOff,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
