import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FieldInput } from './FieldInput';
import { Stack } from '../../primitives';

/** Books' `.form-control`: 34 tall, #D7D5E2, radius 6, a blue focus glow. */
const meta = {
  title: 'Components/FieldInput', component: FieldInput,
  parameters: { layout: 'padded' },
  args: { value: '', onChange: () => undefined },
} satisfies Meta<typeof FieldInput>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [v, setV] = useState('Meedium');
  const [note, setNote] = useState('');
  return (
    <Stack gap={8} className="max-w-modal-sm">
      <FieldInput value={v} onChange={setV} ariaLabel="Organization Name" />
      <FieldInput value="" onChange={() => undefined} placeholder="Website URL" ariaLabel="Website URL" />
      <FieldInput value="" onChange={() => undefined} placeholder="Organization Name" ariaLabel="Invalid" invalid />
      <FieldInput value="Chennai" onChange={() => undefined} ariaLabel="City" disabled />
      <FieldInput value={note} onChange={setNote} multiline placeholder="Max. 255 characters" ariaLabel="Remit-to address" />
    </Stack>
  );
}

export const States: Story = { render: () => <Demo /> };
