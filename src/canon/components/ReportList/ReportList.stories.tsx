import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReportList } from './ReportList';
import type { ReportListRow } from './ReportList';

const ROWS: ReportListRow[] = [
  { id: 'pl', name: 'Profit and Loss', folder: 'Business Overview', createdBy: 'System Generated', lastVisited: '07/08/2025 11:39 AM', favourite: false },
  { id: 'bs', name: 'Balance Sheet', folder: 'Business Overview', createdBy: 'System Generated', favourite: true },
  { id: 'sc', name: 'Sales by Customer', folder: 'Sales', createdBy: 'System Generated', favourite: false },
];

/** Books' "All Reports" card. */
const meta = {
  title: 'Components/ReportList', component: ReportList,
  parameters: { layout: 'padded' },
  args: { title: 'All Reports', rows: ROWS, showFolder: true, onOpen: () => undefined, onToggleFavourite: () => undefined },
} satisfies Meta<typeof ReportList>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [rows, setRows] = useState(ROWS);
  return <ReportList title="All Reports" rows={rows} showFolder onOpen={() => undefined}
    onToggleFavourite={(id) => setRows((r) => r.map((x) => (x.id === id ? { ...x, favourite: !x.favourite } : x)))} />;
}
export const AllReports: Story = { render: () => <Demo /> };
export const Empty: Story = { args: { title: 'Favorites', rows: [], empty: "You haven't marked any reports as a favorite." } };
