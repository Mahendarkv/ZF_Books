import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReportChart } from './ReportChart';
import type { ChartKind } from './ReportChart';

/** A report's Chart View. */
const meta = {
  title: 'Components/ReportChart', component: ReportChart,
  parameters: { layout: 'padded' },
  args: {
    label: 'Profit and Loss chart', kind: 'bar', onKindChange: () => undefined, data: [], format: (v: number) => String(v), onTargetChange: () => undefined,
    x: { value: 'Project', options: ['Project', 'Month'], onChange: () => undefined },
    y: { value: 'Cost of Goods Sold', options: ['Cost of Goods Sold', 'Operating Income'], onChange: () => undefined },
  },
} satisfies Meta<typeof ReportChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoData: Story = {};

function Demo() {
  const [kind, setKind] = useState<ChartKind>('bar');
  const [target, setTarget] = useState<number | undefined>(8000);
  const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  return (
    <ReportChart label="Operating Income by month" kind={kind} onKindChange={setKind} target={target} onTargetChange={setTarget}
      format={(v) => v.toLocaleString('en-IN')}
      x={{ value: 'Month', options: ['Month'], onChange: () => undefined }}
      y={{ value: 'Operating Income', options: ['Operating Income'], onChange: () => undefined }}
      data={months.map((m, i) => ({ label: `${m} 2026`, value: i === 6 ? 11000 : i === 2 ? 4200 : 0 }))} />
  );
}
export const ByMonth: Story = { render: () => <Demo /> };
