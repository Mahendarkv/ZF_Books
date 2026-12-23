import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Flyout, FlyoutHeader } from './Flyout';
import { Button } from '../Button/Button';
import { Inline, Text } from '../../primitives';

/** Books' 400px right panel under the top bar, with its header. */
const meta = {
  title: 'Components/Flyout', component: Flyout,
  parameters: { layout: 'fullscreen' },
  args: { open: false, onClose: () => {}, label: 'Flyout', children: null },
} satisfies Meta<typeof Flyout>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ tone }: { tone: 'band' | 'soft' | 'plain' }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(true);
  return (
    <Inline justify="end" className="h-topbar px-10">
      <Button ref={setEl} onClick={() => setOpen((o) => !o)}>Toggle</Button>
      <Flyout open={open} onClose={() => setOpen(false)} label="Organizations" anchor={el} caret={tone}>
        <FlyoutHeader title="Organizations" tone={tone} onClose={() => setOpen(false)} />
        <Text className="p-10">Panel content.</Text>
      </Flyout>
    </Inline>
  );
}

export const Band: Story = { render: () => <Demo tone="band" /> };
export const Plain: Story = { render: () => <Demo tone="plain" /> };
export const Header: Story = {
  render: () => <FlyoutHeader title="Notifications" onClose={() => {}} />,
};
