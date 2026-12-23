import type { Meta, StoryObj } from '@storybook/react-vite';
import { DocumentPreview } from './DocumentPreview';

/** The PDF view of a quote or sales order, with its corner status ribbon. */
const meta = {
  title: 'Components/DocumentPreview', component: DocumentPreview,
  parameters: { layout: 'padded' },
  args: {
    ribbon: { label: 'Sent', tone: 'open' },
    org: { name: 'Meedium', lines: ['Tamil Nadu', 'India', 'GSTIN 33AAJCM7781K1ZQ'] },
    title: 'Quote',
    number: '# QT-000002',
    billTo: { name: 'Meridian Textiles', lines: ['14 Mill Road', 'Mumbai Maharashtra 400013', 'India'] },
    meta: [
      { label: 'Quote Date', value: '20/11/2026' },
      { label: 'Expiry Date', value: '20/12/2026' },
      { label: 'Place Of Supply', value: 'Maharashtra' },
    ],
    lines: [
      { key: '1', name: 'Barcode Scanner', description: 'Handheld 1D/2D scanner', qty: '2.00', rate: '4,500.00', amount: '9,000.00' },
      { key: '2', name: 'Item Labels (roll)', qty: '2.00', rate: '320.00', amount: '640.00' },
    ],
    totals: [
      { label: 'Sub Total', value: '9,640.00' },
      { label: 'Discount(5%)', value: '(-) 482.00' },
      { label: 'IGST18 (18%)', value: '1,648.44' },
      { label: 'Total', value: '₹10,806.44', strong: true },
    ],
    notes: 'Looking forward for your business.',
  },
} satisfies Meta<typeof DocumentPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Quote: Story = {};
export const Draft: Story = { args: { ribbon: { label: 'Draft', tone: 'draft' } } };
export const Void: Story = { args: { ribbon: { label: 'Void', tone: 'void' }, title: 'Sales Order', number: 'Sales Order# SO-00004' } };
export const PurchaseOrder: Story = {
  args: {
    ribbon: { label: 'Issued', tone: 'open' },
    title: 'Purchase Order',
    number: '# PO-00001',
    billToLabel: 'Vendor Address',
    billTo: { name: 'Kavery Packaging', lines: ['Plot 14, Bommasandra Industrial Area', 'Bengaluru Karnataka 560099', 'India', 'GSTIN 29AABCK7781P1ZQ'] },
    deliverTo: { label: 'Deliver To', name: 'Meedium', lines: ['Tamil Nadu', 'India'] },
  },
};
