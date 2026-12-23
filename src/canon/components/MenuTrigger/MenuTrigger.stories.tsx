import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { MenuTrigger } from './MenuTrigger';
import { Menu } from '../Menu/Menu';

/** Books' settings gear: a glyph and a caret that turns over while its menu is open. */
const meta = {
  title: 'Components/MenuTrigger', component: MenuTrigger,
  parameters: { layout: 'centered' },
  args: { label: 'MCP settings', icon: 'settings' },
} satisfies Meta<typeof MenuTrigger>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live() {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <MenuTrigger ref={ref} label="MCP settings" icon="settings" open={open} onClick={() => setOpen((o) => !o)} />
      <Menu anchor={ref} open={open} onClose={() => setOpen(false)} align="end" label="MCP settings"
        entries={[
          { id: 'configure', label: 'Configure Access', onSelect: () => undefined },
          { id: 'disable', label: 'Disable', tone: 'danger', onSelect: () => undefined },
        ]} />
    </>
  );
}
export const WithMenu: Story = { render: () => <Live /> };
export const Open: Story = { args: { open: true } };
