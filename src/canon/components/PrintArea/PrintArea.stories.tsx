import type { Meta, StoryObj } from '@storybook/react-vite';
import { PrintArea } from './PrintArea';
import { ReportSheet } from '../ReportSheet/ReportSheet';

/**
 * The report alone, for paper. Hidden on screen — use the toolbar's print
 * emulation (or Ctrl/⌘ P) to see it; `autoPrint` is off here so the story
 * does not open the print dialog on load.
 */
const meta = {
  title: 'Components/PrintArea', component: PrintArea,
  parameters: { layout: 'padded' },
  args: { open: true, autoPrint: false, children: null },
} satisfies Meta<typeof PrintArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ProfitAndLoss: Story = {
  render: (args) => (
    <>
      <p className="m-0 text-body">The print copy below shows only in print.</p>
      <PrintArea {...args}>
        <ReportSheet org="Meedium" title="Profit and Loss" basis="Accrual" period="From 01/04/2026 To 31/03/2027"
          columns={[{ label: 'Account' }, { label: 'Total', align: 'end' }]}
          rows={[{ kind: 'section', label: 'Operating Income' }, { kind: 'account', cells: ['Sales', '11,000.00'] }, { kind: 'grand', cells: ['Net Profit/Loss', '11,000.00'] }]} />
      </PrintArea>
    </>
  ),
};
