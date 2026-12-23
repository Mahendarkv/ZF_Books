import type { Meta, StoryObj } from '@storybook/react-vite';
import { DonutChart } from './DonutChart';

/**
 * A whole in a few named parts — Books' Top Expenses (md) and the per-project
 * billed/unbilled ring (sm). The legend carries every exact amount.
 */
const meta = {
  title: 'Components/DonutChart', component: DonutChart,
  parameters: { layout: 'padded' },
  args: { slices: [], format: (n: number) => String(n), label: '' },
  decorators: [(Story) => <div className="max-w-modal-md"><Story /></div>],
} satisfies Meta<typeof DonutChart>;
export default meta;
type Story = StoryObj<typeof meta>;

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const TopExpenses: Story = {
  args: {
    label: 'Top expenses, this fiscal year', format: inr.format,
    centre: { caption: 'All Expenses', value: '₹4,82,150' },
    slices: [
      { id: 'rent', label: 'Rent Expense', value: 180000, slot: 1 },
      { id: 'salaries', label: 'Salaries and Employee Wages', value: 142500, slot: 2 },
      { id: 'travel', label: 'Travel Expense', value: 71200, slot: 3 },
      { id: 'it', label: 'IT and Internet Expenses', value: 54450, slot: 4 },
      { id: 'other', label: 'Other Expenses', value: 34000, slot: 5 },
    ],
  },
};

/** One account only — a full ring, no gap. */
export const Single: Story = {
  args: { ...TopExpenses.args, centre: { caption: 'All Expenses', value: '₹1,80,000' }, slices: [{ id: 'rent', label: 'Rent Expense', value: 180000, slot: 1 }] },
};

/** Nothing recorded — the track alone. */
export const Empty: Story = {
  args: { ...TopExpenses.args, centre: { caption: 'All Expenses', value: '₹0' }, slices: TopExpenses.args!.slices!.map((s) => ({ ...s, value: 0 })) },
};

/** `sm` — the Projects row ring: billed against unbilled hours, no legend. */
export const Small: Story = {
  args: { size: 'sm', label: 'Hours, billed and unbilled', format: (n: number) => `${n} h`, slices: [
    { id: 'billed', label: 'Billed', value: 32, slot: 1 },
    { id: 'unbilled', label: 'Unbilled', value: 14, slot: 5 },
  ] },
};

export const Dark: Story = {
  ...TopExpenses,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas max-w-modal-md"><Story /></div>],
};
