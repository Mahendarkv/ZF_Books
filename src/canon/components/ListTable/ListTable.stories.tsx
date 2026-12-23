import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListTable } from './ListTable';
import type { ListSort } from './ListTable';

interface Row { id: string; name: string; sku: string; rate: string; active: boolean }
const ROWS: Row[] = [
  { id: '1', name: 'Consulting Services', sku: '', rate: '₹11,000.00', active: true },
  { id: '2', name: 'Wireless Barcode Scanner', sku: 'WBS-201', rate: '₹4,500.00', active: true },
  { id: '3', name: 'Thermal Label Roll', sku: 'TLR-100', rate: '₹850.00', active: false },
];

/** Books' module list table — header band, bulk checkboxes, sort, a primary name link, muted inactive rows. */
const meta = {
  title: 'Components/ListTable', component: ListTable,
  parameters: { layout: 'padded' },
  args: { caption: 'Items', columns: [], rows: [], rowKey: () => '' },
} satisfies Meta<typeof ListTable>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ headless }: { headless?: boolean }) {
  const [sel, setSel] = useState<Set<string>>(new Set(['2']));
  const [sort, setSort] = useState<ListSort>({ columnId: 'name', direction: 'asc' });
  const [open, setOpen] = useState<string>();
  return (
    <ListTable<Row>
      caption="Items"
      columns={[
        { id: 'name', header: 'Name', sortable: true, primary: true, cell: (r) => r.name },
        { id: 'sku', header: 'SKU', sortable: true, cell: (r) => r.sku },
        { id: 'rate', header: 'Rate', align: 'end', sortable: true, cell: (r) => r.rate },
      ]}
      rows={ROWS}
      rowKey={(r) => r.id}
      selection={{ selected: sel, onChange: setSel, allLabel: 'Select all items', rowLabel: (r) => r.name }}
      sort={sort}
      onSortChange={setSort}
      onRowClick={(r) => setOpen(r.id)}
      activeKey={open}
      muted={(r) => !r.active}
      headless={headless}
      empty="There are no items."
    />
  );
}

export const Items: Story = { render: () => <Demo /> };
export const Headless: Story = { render: () => <Demo headless /> };
