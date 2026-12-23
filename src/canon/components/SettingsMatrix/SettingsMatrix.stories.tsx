import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress, Select, Text, Toggle } from '@canon';
import { SettingsMatrix } from './SettingsMatrix';

const MODELS = [
  { group: 'Zia', value: 'zia-internal', label: 'Internal LLM' },
  { group: 'OpenAI', value: 'gpt-4o', label: 'GPT 4.0' },
  { group: 'OpenAI', value: 'opus-3', label: 'Opus 3.0' },
  { group: 'Anthropic', value: 'sonnet', label: 'Claude Sonnet' },
];

const COLUMNS = [
  { id: 'model', header: 'AI Assistant + Model' },
  { id: 'usage', header: 'Usage Limits' },
  { id: 'status', header: 'Status' },
];

function Demo() {
  const [model, setModel] = useState('opus-3');
  const [on, setOn] = useState(true);
  return (
    <SettingsMatrix
      label="AI feature preferences"
      columns={COLUMNS}
      rows={[{
        id: 'ask-zia',
        title: 'Ask Zia',
        description: 'Ask Zia is a conversational assistant that helps you complete tasks using your natural language input.',
        cells: {
          model: <Select options={MODELS} value={model} onChange={setModel} ariaLabel="Model for Ask Zia" />,
          usage: <Progress value={24} label="1,200 of 5,000 requests used" tone="success" />,
          status: <Toggle checked={on} onCheckedChange={setOn} label="Ask Zia enabled" />,
        },
      }]}
    />
  );
}

const meta: Meta<typeof SettingsMatrix> = {
  title: 'Components/SettingsMatrix',
  component: SettingsMatrix,
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof SettingsMatrix>;

/** One row, every column filled. */
export const Default: Story = { render: () => <Demo /> };

/**
 * The grouped select is the point of this page: the AI assistant is a heading,
 * its models are the options, and a rule separates one assistant from the next.
 * Open it — the headings are `role="presentation"`, so no arrow key lands on them.
 */
export const GroupedModels: Story = { render: () => <Demo /> };

/** A locked row — WhatsApp cannot choose its model, so the select is disabled. */
export const LockedRow: Story = {
  render: () => (
    <SettingsMatrix
      label="AI feature preferences"
      columns={COLUMNS}
      rows={[{
        id: 'whatsapp',
        title: 'WhatsApp Zia Agent',
        description: 'Finance management just got easier and smarter. Manage your books anytime, anywhere with Zia Agent.',
        cells: {
          model: <Select options={MODELS} value="zia-internal" onChange={() => undefined} disabled ariaLabel="Model" />,
          usage: <Progress value={31} label="310 of 1,000 requests used" tone="success" />,
          status: <Toggle checked onCheckedChange={() => undefined} label="WhatsApp enabled" />,
        },
        note: (
          <Text size="body-sm" tone="secondary">
            This feature is enabled for 25 users.
          </Text>
        ),
      }]}
    />
  ),
};

/** Over the limit — the bar turns `danger`. The threshold is the page's call, not the component's. */
export const OverLimit: Story = {
  render: () => (
    <SettingsMatrix
      label="AI feature preferences"
      columns={COLUMNS}
      rows={[{
        id: 'speech',
        title: 'Speech Assistant',
        description: 'Use voice input in English to ask questions or perform actions in Ask Zia, and create transactions in Co Create.',
        cells: {
          model: <Select options={MODELS} value="gpt-4o" onChange={() => undefined} ariaLabel="Model" />,
          usage: <Progress value={92} label="460 of 500 requests used" tone="danger" />,
          status: <Toggle checked={false} onCheckedChange={() => undefined} label="Speech enabled" />,
        },
      }]}
    />
  ),
};

/** Dark. §2.9.9 — two components were invisible in Dark and every screenshot hid it. */
export const Dark: Story = {
  render: () => <div data-theme="dark" className="p-10 bg-surface-canvas"><Demo /></div>,
};
