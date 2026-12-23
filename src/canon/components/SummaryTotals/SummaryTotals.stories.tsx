import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SummaryTotals } from './SummaryTotals';

/** The grey totals box under a sales transaction's item table. */
const fmt = (n: number) => `${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Demo() {
  const [discount, setDiscount] = useState('5');
  const [adjustment, setAdjustment] = useState('0');
  const sub = 9640;
  const off = (sub * (Number(discount) || 0)) / 100;
  const tax = ((sub - off) * 9) / 100;
  const adj = Number(adjustment) || 0;
  return (
    <SummaryTotals
      subTotal={fmt(sub)}
      discount={{ value: discount, onChange: setDiscount, amount: `-${fmt(off)}` }}
      taxes={[{ label: 'CGST9 (9%)', amount: fmt(tax) }, { label: 'SGST9 (9%)', amount: fmt(tax) }]}
      adjustment={{ value: adjustment, onChange: setAdjustment, amount: fmt(adj) }}
      total={fmt(sub - off + 2 * tax + adj)}
    />
  );
}

const meta = {
  title: 'Components/SummaryTotals', component: SummaryTotals,
  parameters: { layout: 'padded' },
  args: { subTotal: '0.00', total: '0.00' },
} satisfies Meta<typeof SummaryTotals>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Demo /> };
export const Empty: Story = {};
