import type { Meta, StoryObj } from '@storybook/react-vite';
import { DashboardGrid, DashboardPanel } from './DashboardPanel';
import { Button } from '../Button/Button';
import { Select } from '../Select/Select';
import { Text } from '../../primitives';

/**
 * One widget on a dashboard: a titled band, a body, an optional footer — and
 * the grid they sit in (half or full row). Each panel is a named region.
 */
const meta = {
  title: 'Components/DashboardPanel', component: DashboardPanel,
  parameters: { layout: 'padded' },
  args: { title: '', children: null },
} satisfies Meta<typeof DashboardPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

const PERIODS = [
  { value: 'tfy', label: 'This Fiscal Year' },
  { value: 'pfy', label: 'Previous Fiscal Year' },
  { value: 'l12', label: 'Last 12 Months' },
];

/** The three header shapes Books uses: a "+ New" menu, a period select, nothing. */
export const Grid: Story = {
  render: () => (
    <DashboardGrid>
      <DashboardPanel title="Total Receivables" description="Current and overdue amount that you're yet to receive from customers"
        action={<Button emphasis="tertiary" size="sm" icon="plus-circle">New</Button>}>
        <Text size="body">Body</Text>
      </DashboardPanel>
      <DashboardPanel title="Total Payables" action={<Button emphasis="tertiary" size="sm" icon="plus-circle">New</Button>}>
        <Text size="body">A shorter body — the row still stretches both to one height.</Text>
      </DashboardPanel>
      <DashboardPanel span="full" title="Cash Flow"
        action={<Select options={PERIODS} value="tfy" onChange={() => undefined} ariaLabel="Cash flow period" />}>
        <Text size="body">A full-row panel.</Text>
      </DashboardPanel>
      <DashboardPanel title="Bank and Credit Cards" pad="none"
        footer={<Button emphasis="tertiary" size="sm">Show All Banks</Button>}>
        <Text size="body" className="block p-10">pad="none" — a table runs edge to edge; the footer holds the link.</Text>
      </DashboardPanel>
      <DashboardPanel title="Account Watchlist with a title long enough to need truncating before the control">
        <Text size="body">No control in the header.</Text>
      </DashboardPanel>
    </DashboardGrid>
  ),
};

/** Dark. */
export const Dark: Story = {
  ...Grid,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
