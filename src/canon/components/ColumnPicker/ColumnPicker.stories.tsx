import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColumnPicker } from './ColumnPicker';
import type { ColumnOption } from './ColumnPicker';

const COLUMNS: ColumnOption[] = [
  { id: 'account', label: 'Account', group: 'Reports', locked: true },
  { id: 'code', label: 'Account Code', group: 'Reports' },
  { id: 'total', label: 'Total', group: 'Reports', locked: true },
  { id: 'ytd', label: 'Year To Date', group: 'Reports' },
];

/** Books' Show / Hide Columns — available and selected lists, drag or Alt + ↑ / ↓ to reorder. */
const meta = {
  title: 'Components/ColumnPicker', component: ColumnPicker,
  parameters: { layout: 'padded' },
  args: { columns: COLUMNS, selected: ['account', 'code', 'total'], onChange: () => undefined },
} satisfies Meta<typeof ColumnPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [selected, setSelected] = useState(['account', 'code', 'total']);
  return <ColumnPicker columns={COLUMNS} selected={selected} onChange={setSelected} />;
}
export const ProfitAndLoss: Story = { render: () => <Demo /> };
