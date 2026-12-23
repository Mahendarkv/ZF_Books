import type { Meta, StoryObj } from '@storybook/react-vite';
import { QuickCreateMenu } from './QuickCreateMenu';
import { Surface } from '../../primitives';

const glyph = <svg viewBox="0 0 16 16" fill="currentColor" className="block size-full" aria-hidden><circle cx="8" cy="8" r="6" /></svg>;
const items = (labels: string[]) => labels.map((l) => ({ id: l, label: l, onSelect: () => {} }));

/** Books' multi-column + menu. */
const meta = {
  title: 'Components/QuickCreateMenu', component: QuickCreateMenu,
  parameters: { layout: 'padded' },
  args: {
    sections: [
      { id: 'general', label: 'General', icon: glyph, items: items(['Add User', 'Item', 'Journal Entry', 'Log Time']) },
      { id: 'sales', label: 'Sales', icon: glyph, items: items(['Customer', 'Quotes', 'Delivery Challan', 'Invoices', 'Recurring Invoice', 'Sales Receipts', 'Retainer Invoices', 'Sales Order', 'Payment Links', 'Customer Payment', 'Credit Notes', 'Sales Contracts', 'Proforma Invoices']) },
      { id: 'purchases', label: 'Purchases', icon: glyph, items: items(['Vendor', 'Expenses', 'Bill', 'Purchase Order']) },
    ],
  },
} satisfies Meta<typeof QuickCreateMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Surface tone="default" border="divider" radius="md" pad={0} className="w-max shadow-dropdown">
      <QuickCreateMenu {...args} />
    </Surface>
  ),
};
