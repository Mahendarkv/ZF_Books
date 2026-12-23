import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CardNav } from './CardNav';

const g = <svg viewBox="0 0 16 16" className="block size-full" fill="currentColor" aria-hidden><rect x="2" y="3" width="12" height="10" rx="2" /></svg>;

/** Books' Reports Center left card: views, then the folder group. */
const meta = {
  title: 'Components/CardNav', component: CardNav,
  parameters: { layout: 'padded' },
  args: { label: 'Reports', items: [], onSelect: () => undefined },
} satisfies Meta<typeof CardNav>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [cur, setCur] = useState('home');
  return (
    <div className="h-dvh flex">
      <CardNav label="Reports" currentId={cur} onSelect={setCur}
        items={['Home', 'Favorites', 'Shared Reports', 'My Reports', 'Scheduled Reports'].map((l) => ({ id: l === 'Home' ? 'home' : l, label: l, icon: g }))}
        group={{ title: 'Folder', items: ['Business Overview', 'Sales', 'Inventory', 'Receivables'].map((l) => ({ id: l, label: l, icon: g })) }} />
    </div>
  );
}
export const Reports: Story = { render: () => <Demo /> };

function ReorderDemo() {
  const [folders, setFolders] = useState(['Business Overview', 'Sales', 'Inventory', 'Receivables']);
  const [on, setOn] = useState(true);
  return (
    <div className="h-dvh flex">
      <CardNav label="Reports" currentId="home" onSelect={() => undefined}
        items={[{ id: 'home', label: 'Home', icon: g }]}
        group={{
          title: 'Folder',
          items: folders.map((l) => ({ id: l, label: l, icon: g })),
          reorder: on ? {
            onMove: (from, to) => setFolders((f) => { const n = [...f]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return n; }),
            onSave: () => setOn(false),
            onCancel: () => setOn(false),
          } : undefined,
        }} />
    </div>
  );
}
/** Books' Reorder Folders: drag the tiles (or Alt + ↑ / ↓), then Save. */
export const ReorderFolders: Story = { render: () => <ReorderDemo /> };

/** A custom folder's ⋯ (Edit / Delete), shown on hover or focus. */
export const FolderAction: Story = {
  render: () => (
    <div className="h-dvh flex">
      <CardNav label="Reports" currentId="home" onSelect={() => undefined} items={[{ id: 'home', label: 'Home', icon: g }]}
        group={{ title: 'Folder', items: [{ id: 'mine', label: 'Quarter close', icon: g, action: <button type="button" aria-label="Quarter close options">⋯</button> }] }} />
    </div>
  ),
};
