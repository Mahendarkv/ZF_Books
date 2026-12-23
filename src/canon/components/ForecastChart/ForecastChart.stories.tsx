import type { Meta, StoryObj } from '@storybook/react-vite';
import { ForecastChart } from './ForecastChart';

const ACTUAL = [
  { label: 'Apr 2026', value: -10000 }, { label: 'May 2026', value: 0 }, { label: 'Jun 2026', value: 0 },
  { label: 'Jul 2026', value: 0 }, { label: 'Aug 2026', value: 0 }, { label: 'Sep 2026', value: 0 },
  { label: 'Oct 2026', value: 10940 }, { label: 'Nov 2026', value: 0 }, { label: 'Dec 2026', value: 0 },
];
const FORECAST = [
  { label: 'Dec 2026', value: 0 }, { label: 'Jan 2027', value: 0 }, { label: 'Feb 2027', value: 0 }, { label: 'Mar 2027', value: 0 },
];
const inr = (v: number) => `₹${v.toLocaleString('en-IN')}`;

/** Books' Zia line chart: actuals solid, forecast dashed, no y-axis. Hover for values. */
const meta = {
  title: 'Components/ForecastChart', component: ForecastChart,
  parameters: { layout: 'padded' },
  args: { label: 'Forecasted Net Profit/Loss', actual: ACTUAL, forecast: FORECAST, format: inr },
  decorators: [(Story) => <div className="max-w-modal-sm p-bs-3 bg-zia-panel rounded-xlg border border-solid border-zia-edge"><Story /></div>],
} satisfies Meta<typeof ForecastChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NetProfit: Story = {};
