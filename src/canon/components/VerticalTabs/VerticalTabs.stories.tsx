import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { VerticalTabs } from './VerticalTabs';
import { Stack, Text } from '../../primitives';

/** Books' "See What You Can Do" list: a headed column of choices, the open one's content beside it. */
const meta = {
  title: 'Components/VerticalTabs', component: VerticalTabs,
  parameters: { layout: 'padded' },
  args: { label: '', items: [], value: '', onChange: () => undefined, children: null },
} satisfies Meta<typeof VerticalTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = [
  { id: 'dashboard', label: 'Build a Custom Dashboard', icon: 'reports' as const },
  { id: 'ask', label: 'Ask About Your Finances', icon: 'mail' as const },
  { id: 'transaction', label: 'Create Transactions', icon: 'documents' as const },
  { id: 'overdue', label: 'Track Overdue Invoices', icon: 'bell' as const },
  { id: 'cashflow', label: 'Understand Your Cash Flow', icon: 'search' as const },
  { id: 'quote', label: 'Turn Customer Emails into Quotes', icon: 'edit' as const },
  { id: 'expenses', label: 'Spot Unusual Expenses', icon: 'alert-triangle' as const },
];

function Live() {
  const [v, setV] = useState('dashboard');
  const item = ITEMS.find((i) => i.id === v)!;
  return (
    <div className="max-w-modal-xl border border-border-divider rounded-lg overflow-hidden">
      <VerticalTabs label="What You Can Do" items={ITEMS} value={v} onChange={setV}>
        <Stack gap={3}>
          <Text as="h3" size="subheading" weight="semibold">{item.label}</Text>
          <Text size="body" tone="secondary">The open idea's preview and description go here. Up, Down, Home and End move between ideas.</Text>
        </Stack>
      </VerticalTabs>
    </div>
  );
}
export const Default: Story = { render: () => <Live /> };
export const Dark: Story = {
  render: () => <Live />,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-default"><Story /></div>],
};
