import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PricingItemEditor } from './PricingItemEditor';
import type { PricingItem } from './PricingItemEditor';

/** Books' item table on a Sales Contract: unit or volume pricing per item. */
const ITEMS = [
  { value: 'scanner', label: 'Wireless Barcode Scanner' },
  { value: 'labels', label: 'Thermal Label Roll' },
  { value: 'consult', label: 'Consulting Services' },
];
const UNITS = ['box', 'hrs', 'pcs', 'kg', 'nos'].map((u) => ({ value: u, label: u }));
const FILL: Record<string, { unit: string; price: string }> = {
  scanner: { unit: 'pcs', price: '4500.00' }, labels: { unit: 'box', price: '850.00' }, consult: { unit: 'hrs', price: '11000.00' },
};

function Demo({ invalid = false }: { invalid?: boolean }) {
  const [items, setItems] = useState<PricingItem[]>([
    {
      key: 'a', itemId: 'scanner', description: 'Handheld 1D/2D scanner', unit: 'pcs', method: 'volume',
      tiers: [
        { key: 'a1', start: '1', end: '10', price: '4500.00' },
        { key: 'a2', start: '11', end: '50', price: '4200.00' },
        { key: 'a3', start: '51', end: '', price: '3900.00' },
      ],
    },
    { key: 'b', itemId: 'labels', description: '', unit: 'box', method: 'unit', tiers: [{ key: 'b1', start: '1', end: '1', price: '850.00' }] },
    { key: 'c', itemId: '', description: '', unit: '', method: 'unit', tiers: [{ key: 'c1', start: '1', end: '1', price: '' }] },
  ]);
  return (
    <PricingItemEditor
      items={items}
      onChange={setItems}
      itemOptions={ITEMS}
      unitOptions={UNITS}
      onPickItem={(id) => FILL[id] ?? {}}
      invalidKeys={invalid ? new Set(['c']) : undefined}
      invalidPrices={invalid ? new Set(['c1']) : undefined}
      onBulkAdd={() => undefined}
    />
  );
}

const meta = {
  title: 'Components/PricingItemEditor', component: PricingItemEditor,
  parameters: { layout: 'padded' },
  args: { items: [], onChange: () => undefined, itemOptions: ITEMS, unitOptions: UNITS },
} satisfies Meta<typeof PricingItemEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Demo /> };
export const MissingItemAndPrice: Story = { render: () => <Demo invalid /> };
