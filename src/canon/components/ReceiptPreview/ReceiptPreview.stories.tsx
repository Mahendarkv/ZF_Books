import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReceiptPreview } from './ReceiptPreview';

/** Books' payment receipt sheet on a payment's details page. */
const meta = {
  title: 'Components/ReceiptPreview', component: ReceiptPreview,
  parameters: { layout: 'padded' },
  args: {
    org: { name: 'Meedium', lines: ['Tamil Nadu', 'India', 'GSTIN 33AAJCM7781K1ZQ'] },
    details: [
      { label: 'Payment Date', value: '07/12/2026' },
      { label: 'Reference Number', value: 'UTR 4471 2290' },
      { label: 'Payment Mode', value: 'Bank Transfer' },
      { label: 'Amount Received In Words', value: 'Indian Rupee Eleven Thousand One Hundred Twenty-Two Only' },
    ],
    amount: { label: 'Amount Received', value: '₹11,122.00' },
    receivedFrom: { label: 'Received From', name: 'Kaveri Logistics', lines: ['Bengaluru', 'Karnataka 560058', 'India'] },
    paymentFor: {
      title: 'Payment for',
      columns: ['Invoice Number', 'Invoice Date', 'Invoice Amount', 'Payment Amount'],
      rows: [{ key: 'inv-1', cells: ['INV-000001', '15/10/2026', '₹11,122.00', '₹11,122.00'] }],
    },
  },
} satisfies Meta<typeof ReceiptPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Paid: Story = { args: { ribbon: { label: 'Paid', tone: 'success' } } };

export const WithOverPayment: Story = {
  args: {
    amount: { label: 'Amount Received', value: '₹12,000.00' },
    footer: [{ label: 'Over Payment', value: '₹878.00' }],
  },
};
