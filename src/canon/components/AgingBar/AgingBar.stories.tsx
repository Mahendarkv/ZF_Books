import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgingBar } from './AgingBar';

const inr = (v: number) => `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

/** Books' receivables / payables comparator with its legend. */
const meta = {
  title: 'Components/AgingBar', component: AgingBar,
  parameters: { layout: 'padded' },
  args: {
    label: 'Total Receivables by age', format: inr,
    segments: [
      { id: 'current', label: 'Current', value: 4200, tone: 'current' },
      { id: 'overdue', label: 'Overdue', value: 11122, tone: 'overdue' },
    ],
  },
  decorators: [(Story) => <div className="max-w-modal-sm"><Story /></div>],
} satisfies Meta<typeof AgingBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receivables: Story = {};
export const Empty: Story = {
  args: { label: 'Total Payables by age', segments: [
    { id: 'current', label: 'Current', value: 0, tone: 'current' },
    { id: 'overdue', label: 'Overdue', value: 0, tone: 'overdue' },
  ] },
};
