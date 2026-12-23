import type { Meta, StoryObj } from '@storybook/react-vite';
import { StackedBar } from './StackedBar';
import { Button } from '../Button/Button';

/**
 * One whole split into parts — Books' Total Receivables / Payables bar. The
 * legend carries the amounts; hover and the accessible name carry the shares.
 */
const meta = {
  title: 'Components/StackedBar', component: StackedBar,
  parameters: { layout: 'padded' },
  args: { segments: [], format: (n: number) => String(n), label: '' },
  decorators: [(Story) => <div className="max-w-modal-md"><Story /></div>],
} satisfies Meta<typeof StackedBar>;
export default meta;
type Story = StoryObj<typeof meta>;

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const fmt = (n: number) => inr.format(n);
const more = <Button emphasis="tertiary" size="sm" icon="caret-down" label="Overdue by age" />;

export const Receivables: Story = {
  args: {
    label: 'Total unpaid invoices by age', format: fmt,
    segments: [
      { id: 'current', label: 'Current', value: 286400, slot: 1 },
      { id: 'overdue', label: 'Overdue', value: 91400, slot: 5, trailing: more },
    ],
  },
};

/** All overdue — Books' screenshot: ₹0.00 current, ₹11,122.00 overdue. Zero parts draw nothing. */
export const AllOverdue: Story = {
  args: { ...Receivables.args, segments: [
    { id: 'current', label: 'Current', value: 0, slot: 1 },
    { id: 'overdue', label: 'Overdue', value: 11122, slot: 5, trailing: more },
  ] },
};

/** Nothing owed — the empty track, as Books shows "Total Unpaid Bills ₹0.00". */
export const Empty: Story = {
  args: { ...Receivables.args, segments: [
    { id: 'current', label: 'Current', value: 0, slot: 1 },
    { id: 'overdue', label: 'Overdue', value: 0, slot: 5 },
  ] },
};

export const Dark: Story = {
  ...Receivables,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas max-w-modal-md"><Story /></div>],
};
