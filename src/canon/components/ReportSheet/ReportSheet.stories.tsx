import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReportSheet } from './ReportSheet';

/** A report's body: the title block and Books' statement table. */
const meta = {
  title: 'Components/ReportSheet', component: ReportSheet,
  parameters: { layout: 'padded' },
  args: {
    org: 'Meedium', title: 'Profit and Loss', basis: 'Accrual', period: 'From 01/04/2026 To 31/03/2027',
    columns: [{ label: 'Account' }, { label: 'Account Code', align: 'center' }, { label: 'Total', align: 'end' }],
    rows: [
      { kind: 'section', label: 'Operating Income' },
      { kind: 'account', cells: ['Sales', '', '11,000.00'], depth: 1 },
      { kind: 'total', cells: ['Total for Operating Income', '', '11,000.00'] },
      { kind: 'section', label: 'Cost of Goods Sold' },
      { kind: 'total', cells: ['Total for Cost of Goods Sold', '', '0.00'] },
      { kind: 'grand', cells: ['Gross Profit', '', '11,000.00'] },
      { kind: 'section', label: 'Operating Expense' },
      { kind: 'account', cells: ['Other Expenses', '', '10,000.00'], depth: 1 },
      { kind: 'total', cells: ['Total for Operating Expense', '', '10,000.00'] },
      { kind: 'grand', cells: ['Net Profit/Loss', '', '1,000.00'] },
    ],
  },
} satisfies Meta<typeof ReportSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ProfitAndLoss: Story = {};
export const EmptyTable: Story = {
  args: { title: 'Payments Received', basis: undefined, layout: 'table', rows: [], columns: [{ label: 'Payment Number' }, { label: 'Date' }, { label: 'Amount', align: 'end' }] },
};
