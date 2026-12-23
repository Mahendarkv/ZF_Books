import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Popover } from './Popover';
import { DropdownList } from '../DropdownList/DropdownList';
import { Button } from '../Button/Button';
import { Inline } from '../../primitives';

/** Books' shared dropdown panel, anchored to its trigger and portalled out of the layout. */
const meta = {
  title: 'Components/Popover', component: Popover,
  parameters: { layout: 'padded' },
  args: { anchor: null, open: false, onClose: () => {}, label: 'Menu', children: null },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ placement, gap }: { placement: 'bottom-start' | 'bottom-end'; gap: 'near' | 'far' }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(true);
  return (
    <Inline justify={placement === 'bottom-end' ? 'end' : 'start'}>
      <Button ref={setEl} onClick={() => setOpen((o) => !o)}>Open</Button>
      <Popover anchor={el} open={open && Boolean(el)} onClose={() => setOpen(false)} label="Example" placement={placement} gap={gap}>
        <DropdownList label="Example" items={['Invoices', 'Bills', 'Expenses'].map((l) => ({ id: l, label: l, onSelect: () => setOpen(false) }))} />
      </Popover>
    </Inline>
  );
}

export const Start: Story = { render: () => <Demo placement="bottom-start" gap="near" /> };
export const EndFar: Story = { render: () => <Demo placement="bottom-end" gap="far" /> };
