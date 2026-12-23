import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CheckboxGroup } from './CheckboxGroup';
import type { CheckboxGroupOption } from './CheckboxGroup';
import { Stack, Text } from '../../primitives';

/**
 * Several independent answers to one question — `RadioGroup`'s sibling.
 *
 * **It is a `<fieldset>`**, so a screen reader reads the legend before each
 * option: "MCP Permissions, group. Delete, checkbox, not checked." Without it,
 * Delete is permission for nothing in particular.
 *
 * **The value comes back in the options' order**, never the click order.
 */
const meta = {
  title: 'Components/CheckboxGroup', component: CheckboxGroup,
  parameters: { layout: 'padded' },
  args: { label: 'Choice', options: [], value: [], onChange: () => {} },
} satisfies Meta<typeof CheckboxGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The permission list from Settings > AI Integration > Enable MCP. */
const PERMISSIONS: CheckboxGroupOption[] = [
  {
    value: 'read', label: 'Read', tag: 'Always on', disabled: true,
    description: "View your organization's transactions, contacts, and reports.",
  },
  {
    value: 'write', label: 'Create and Update',
    description: 'Create transactions, record payments, and update existing records.',
  },
  { value: 'delete', label: 'Delete', description: 'Delete records from your organization.' },
];

function Live(p: { framed?: boolean; cards?: boolean; disabled?: boolean; hideLabel?: boolean; options?: CheckboxGroupOption[] }) {
  const [v, setV] = useState(['read']);
  return (
    <Stack gap={6} className="max-w-modal-sm">
      <CheckboxGroup
        label="MCP Permissions"
        options={p.options ?? PERMISSIONS}
        value={v}
        onChange={setV}
        framed={p.framed}
        cards={p.cards}
        disabled={p.disabled}
        hideLabel={p.hideLabel}
      />
      <Text size="caption" tone="tertiary">value: [{v.join(', ')}]</Text>
    </Stack>
  );
}

/** Framed — one bordered list, a rule between rows. What the MCP modal uses. */
export const Framed: Story = { render: () => <Live framed /> };

/** Cards — each option its own card; a ticked one tints. Books' enable-MCP dialog on Home. */
export const Cards: Story = {
  render: () => <Live cards options={PERMISSIONS.map((o) => (o.value === 'read' ? { ...o, disabled: false, locked: true } : o))} />,
};

/** Unframed — rows on whitespace, for short labels with no descriptions. */
export const Plain: Story = {
  render: () => (
    <Live options={[
      { value: 'email', label: 'Email' },
      { value: 'sms', label: 'SMS' },
      { value: 'push', label: 'Push notification' },
    ]} />
  ),
};

/** The whole group disabled — every row, including the tag, steps back. */
export const Disabled: Story = { render: () => <Live framed disabled /> };

/** Legend hidden — only when a heading beside the group already asks the question. */
export const HiddenLegend: Story = { render: () => <Live framed hideLabel /> };

/** The longest realistic content: a description that wraps, and a tag. */
export const Overflow: Story = {
  render: () => (
    <Live framed options={[
      ...PERMISSIONS,
      {
        value: 'admin', label: 'Manage users, roles and organization settings', tag: 'Admins only',
        description: 'Invite and remove users, change their roles, and update organization-level settings such as currency, fiscal year and tax registration — everything an administrator can do.',
      },
    ]} />
  ),
};

/** Dark. §2.9.9 — two components were invisible in Dark and every screenshot hid it. */
export const Dark: Story = {
  render: () => <Live framed />,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
