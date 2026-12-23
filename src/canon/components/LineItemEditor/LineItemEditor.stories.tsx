import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { LineItemEditor } from './LineItemEditor';
import type { LineItem } from './LineItemEditor';

/** Books' editable item table on a sales transaction (quote, sales order, invoice). */
const ITEMS = [
  { value: 'scanner', label: 'Barcode Scanner' },
  { value: 'labels', label: 'Item Labels (roll)' },
  { value: 'consult', label: 'Consulting (hour)' },
];
const TAXES = [
  { value: 'GST18', label: 'GST18 [18%]', group: 'Tax Group' },
  { value: 'IGST18', label: 'IGST18 [18%]', group: 'Tax' },
];
const RATES: Record<string, string> = { scanner: '4500.00', labels: '320.00', consult: '2500.00' };
const fmt = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** A bill books each row to an account (Books' purchase item table). */
const ACCOUNTS = [
  { value: 'Inventory Asset', label: 'Inventory Asset', group: 'Stock' },
  { value: 'Cost of Goods Sold', label: 'Cost of Goods Sold', group: 'Cost Of Goods Sold' },
  { value: 'Office Supplies', label: 'Office Supplies', group: 'Expense' },
];

function Demo({ invalid = false, discount = false, accounts = false }: { invalid?: boolean; discount?: boolean; accounts?: boolean }) {
  const [items, setItems] = useState<LineItem[]>([
    {
      key: 'a', itemId: 'scanner', description: 'Handheld 1D/2D scanner', qty: '2.00', rate: '4500.00', discount: '0', tax: 'GST18',
      ...(accounts ? { account: 'Inventory Asset' } : {}),
    },
    { key: 'b', itemId: '', description: '', qty: '1.00', rate: '0.00', discount: '0', tax: '' },
  ]);
  return (
    <LineItemEditor
      items={items}
      onChange={setItems}
      itemOptions={ITEMS}
      taxOptions={TAXES}
      onPickItem={(id) => ({ rate: RATES[id] ?? '0.00', tax: 'GST18' })}
      showDiscount={discount}
      accountOptions={accounts ? ACCOUNTS : undefined}
      format={fmt}
      invalidKeys={invalid ? new Set(['b']) : undefined}
    />
  );
}

const meta = {
  title: 'Components/LineItemEditor', component: LineItemEditor,
  parameters: { layout: 'padded' },
  args: { items: [], onChange: () => undefined, itemOptions: ITEMS, taxOptions: TAXES, format: fmt },
} satisfies Meta<typeof LineItemEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Demo /> };
export const WithDiscount: Story = { render: () => <Demo discount /> };
export const MissingItem: Story = { render: () => <Demo invalid /> };
/** A bill's item table: each row is booked to an account (ACCOUNT column). */
export const WithAccount: Story = { render: () => <Demo accounts /> };
