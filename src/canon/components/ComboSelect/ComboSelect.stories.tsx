import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComboSelect } from './ComboSelect';
import { Stack } from '../../primitives';

const DATES = [
  { value: 'dd/MM/yy', label: 'dd/MM/yy [ 07/12/26 ]', group: 'short' },
  { value: 'MM/dd/yyyy', label: 'MM/dd/yyyy [ 12/07/2026 ]', group: 'medium' },
  { value: 'dd/MM/yyyy', label: 'dd/MM/yyyy [ 07/12/2026 ]', group: 'medium' },
  { value: 'dd MMM yyyy', label: 'dd MMM yyyy [ 07 Dec 2026 ]', group: 'long' },
];

/** Books' auto-complete form select: a searchable list, groups, a typed value. */
const meta = {
  title: 'Components/ComboSelect', component: ComboSelect,
  parameters: { layout: 'padded' },
  args: { options: [], value: '', onChange: () => undefined },
} satisfies Meta<typeof ComboSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [fy, setFy] = useState('april');
  const [date, setDate] = useState('dd/MM/yyyy');
  const [ind, setInd] = useState('');
  return (
    <Stack gap={8} className="max-w-modal-sm h-modal-sm">
      <ComboSelect ariaLabel="Fiscal Year" value={fy} onChange={setFy}
        options={[['january', 'January - December'], ['april', 'April - March'], ['july', 'July - June']].map(([value, label]) => ({ value, label }))} />
      <ComboSelect ariaLabel="Date Format" value={date} onChange={setDate} options={DATES} />
      <ComboSelect ariaLabel="Industry" value={ind} onChange={setInd} creatable clearable
        options={['Agriculture', 'Consulting', 'Technology'].map((v) => ({ value: v, label: v }))} />
      <ComboSelect ariaLabel="Base Currency" value="INR" onChange={() => undefined} options={[{ value: 'INR', label: 'INR' }]} disabled />
    </Stack>
  );
}

export const Fields: Story = { render: () => <Demo /> };
