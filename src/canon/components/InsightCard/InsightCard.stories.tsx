import type { Meta, StoryObj } from '@storybook/react-vite';
import { InsightCard } from './InsightCard';
import { AgingBar } from '../AgingBar/AgingBar';

const dot = <svg viewBox="0 0 16 16" className="block size-full" fill="currentColor" aria-hidden><circle cx="8" cy="8" r="6" /></svg>;

/** One of Zia's Summary report cards. `animated` is off here so it shows at once. */
const meta = {
  title: 'Components/InsightCard', component: InsightCard,
  parameters: { layout: 'padded' },
  args: {
    icon: dot, title: 'Total Receivables Insights',
    description: 'I reviewed your Total Receivables to highlight how quickly your customers are paying and where your cash inflows stand.',
    period: 'This Year', periodIcon: dot, chartTitle: 'Total Receivables', insightsIcon: dot,
    bulb: '/illustrations/books/home/pagetips-color.svg', animated: false,
    chart: <AgingBar label="Total Receivables by age" segments={[
      { id: 'current', label: 'Current', value: 0, tone: 'current' },
      { id: 'overdue', label: 'Overdue', value: 11122, tone: 'overdue' },
    ]} />,
    insights: [
      ['Your total ', { text: 'Receivables', as: 'strong' }, ' are ', { text: '₹11,122.00', as: 'strong' }, ', and ', { text: '100%', as: 'negative' }, ' of it is overdue.'],
      ['No customer payments have been recorded since ', { text: 'April 2026', as: 'date' }, '.'],
    ],
    more: { label: 'More Insights', onSelect: () => undefined },
  },
} satisfies Meta<typeof InsightCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receivables: Story = {};
