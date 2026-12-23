import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { LogoTabs } from './LogoTabs';
import { Text } from '../../primitives';

/** "Set up in your AI client": logo tabs with a sliding bar. */
const meta = {
  title: 'Components/LogoTabs', component: LogoTabs,
  parameters: { layout: 'padded' },
  args: { label: '', items: [], value: '', onChange: () => undefined, children: null },
} satisfies Meta<typeof LogoTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

const A = '/illustrations/books/mcp';
const ITEMS = [
  { id: 'claude', label: 'Claude Desktop', logo: `${A}/claude-icon.svg` },
  { id: 'cursor', label: 'Cursor', logo: `${A}/cursor.svg` },
  { id: 'windsurf', label: 'Windsurf', logo: `${A}/windsurf.svg` },
  { id: 'vscode', label: 'VS Code', logo: `${A}/vscode.svg` },
];
function Live() {
  const [v, setV] = useState('claude');
  return (
    <div className="max-w-side-panel-sm">
      <LogoTabs label="Set up in your AI client" items={ITEMS} value={v} onChange={setV}>
        <Text size="body">Steps for {ITEMS.find((i) => i.id === v)?.label}.</Text>
      </LogoTabs>
    </div>
  );
}
export const Default: Story = { render: () => <Live /> };
