import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TokenSelect } from './TokenSelect';
import type { TokenOption } from './TokenSelect';

const USERS: TokenOption[] = [
  { value: 'u1', label: 'Jenner Dopeson', description: 'jenner@meedium.in', group: 'Users' },
  { value: 'u2', label: 'Priya Raman', description: 'priya@meedium.in', group: 'Users' },
  { value: 'u3', label: 'Arjun Mehta', description: 'arjun@meedium.in', group: 'Users' },
];

/** Books' multi-select with chips — Email Recipients, the share picker. */
const meta = {
  title: 'Components/TokenSelect', component: TokenSelect,
  parameters: { layout: 'padded' },
  args: { options: USERS, value: [], onChange: () => undefined, placeholder: 'Select Users', ariaLabel: 'Email Recipients' },
} satisfies Meta<typeof TokenSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  return <div className="max-w-field-md"><TokenSelect options={USERS} value={value} onChange={setValue} placeholder="Select Users" ariaLabel="Email Recipients" /></div>;
}
export const Recipients: Story = { render: () => <Demo initial={['u1']} /> };
export const Empty: Story = { render: () => <Demo initial={[]} /> };

function InlineDemo({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <p>
      Service Quote of{' '}
      <TokenSelect inline options={USERS} value={value} onChange={setValue} placeholder="--------" ariaLabel="Layouts" />
      {' '}will be converted into Service Invoice.
    </p>
  );
}
/** `inline` — a blank in a sentence: dashed underline, chips with ×, caret inside. */
export const InlineBlank: Story = { render: () => <InlineDemo initial={[]} /> };
export const InlineChosen: Story = { render: () => <InlineDemo initial={['u1', 'u2']} /> };
