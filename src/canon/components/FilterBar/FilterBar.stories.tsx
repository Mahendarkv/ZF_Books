import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterBar, FilterChip } from './FilterBar';
import { ToolButton } from '../ToolButton/ToolButton';

/** A report's filter row. */
const meta = {
  title: 'Components/FilterBar', component: FilterBar,
  parameters: { layout: 'fullscreen' },
  args: { children: null },
} satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ProfitAndLoss: Story = {
  render: () => (
    <FilterBar more={{ label: 'More Filters', onClick: () => undefined }} run={<ToolButton tone="primary" label="Run Report" />}>
      <FilterChip field={{ text: 'Date Range', label: 'Date filter', onOpen: () => undefined }} value={{ text: 'This Year', label: 'Date range', onOpen: () => undefined }} />
      <FilterChip prefix="Report Basis" wide value={{ text: 'Accrual', label: 'Report basis', onOpen: () => undefined }} />
    </FilterBar>
  ),
};
