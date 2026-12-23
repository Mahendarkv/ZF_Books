import type { Meta, StoryObj } from '@storybook/react-vite';
import { CapabilityTags } from './CapabilityTags';

/** What a server can do: four ticked chips, then "+N more". */
const meta = {
  title: 'Components/CapabilityTags', component: CapabilityTags,
  parameters: { layout: 'padded' },
  args: { items: ['Cash flow', 'Receivables', 'Payables', 'Profit & Loss', 'Balance sheet', 'Aging reports', 'Trial balance', 'Budgets'] },
} satisfies Meta<typeof CapabilityTags>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { decorators: [(Story) => <div className="max-w-side-panel-sm"><Story /></div>] };
export const Short: Story = { args: { items: ['Invoices', 'Bills'] } };
