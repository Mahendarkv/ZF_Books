import type { Meta, StoryObj } from '@storybook/react-vite';
import { AreaChart } from './AreaChart';

/**
 * One quantity over time — Books' Cash Flow. Hover anywhere over a month; the
 * crosshair snaps to it. A negative balance hangs below the zero line.
 */
const meta = {
  title: 'Components/AreaChart', component: AreaChart,
  parameters: { layout: 'padded' },
  args: { data: [], format: (n: number) => String(n), label: '', seriesLabel: '' },
  decorators: [(Story) => <div className="max-w-integration-card"><Story /></div>],
} satisfies Meta<typeof AreaChart>;
export default meta;
type Story = StoryObj<typeof meta>;

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const MONTHS = ['Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027'];
const BAL = [420000, 515000, 488000, 610000, 742000, 690000, 805000, 918000, 870000, 995000, 1062000, 1148000];

export const CashFlow: Story = {
  args: {
    label: 'Cash balance by month, this fiscal year', seriesLabel: 'Cash balance', format: inr.format,
    data: MONTHS.map((m, i) => ({ label: m, value: BAL[i] })),
  },
};

/** Below zero — Books' own screenshot opens the year at ₹-13,26,201.79. */
export const Negative: Story = {
  args: { ...CashFlow.args, data: MONTHS.map((m, i) => ({ label: m, value: -1326201 + i * 140000 })) },
};

/** Flat — no movement in the period; the line sits on zero. */
export const Flat: Story = {
  args: { ...CashFlow.args, data: MONTHS.map((m) => ({ label: m, value: 0 })) },
};

/** Narrow — month labels thin out rather than collide. */
export const Narrow: Story = {
  ...CashFlow,
  decorators: [(Story) => <div className="max-w-modal-sm"><Story /></div>],
};

export const Dark: Story = {
  ...CashFlow,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas max-w-integration-card"><Story /></div>],
};
