import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart } from './BarChart';

/**
 * A few series across categories, grouped — Books' Income and Expense.
 * Hover a month: the band lights and the readout lists both series.
 */
const meta = {
  title: 'Components/BarChart', component: BarChart,
  parameters: { layout: 'padded' },
  args: { categories: [], series: [], format: (n: number) => String(n), label: '' },
  decorators: [(Story) => <div className="max-w-integration-card"><Story /></div>],
} satisfies Meta<typeof BarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

export const IncomeExpense: Story = {
  args: {
    label: 'Income and expense by month, this fiscal year', format: inr.format, categories: MONTHS,
    series: [
      { id: 'income', label: 'Income', slot: 1, values: [312000, 284000, 356000, 401000, 388000, 342000, 455000, 472000, 398000, 431000, 466000, 512000] },
      { id: 'expense', label: 'Expense', slot: 5, values: [221000, 236000, 248000, 262000, 239000, 271000, 288000, 301000, 276000, 294000, 309000, 322000] },
    ],
  },
};

/** Six months — wider bands; the columns stay capped at 24. */
export const SixMonths: Story = {
  args: { ...IncomeExpense.args, categories: MONTHS.slice(6), series: IncomeExpense.args!.series!.map((s) => ({ ...s, values: s.values.slice(6) })) },
};

/** No data recorded — the axis holds at zero, nothing is drawn. */
export const Empty: Story = {
  args: { ...IncomeExpense.args, series: IncomeExpense.args!.series!.map((s) => ({ ...s, values: s.values.map(() => 0) })) },
};

export const Dark: Story = {
  ...IncomeExpense,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas max-w-integration-card"><Story /></div>],
};
