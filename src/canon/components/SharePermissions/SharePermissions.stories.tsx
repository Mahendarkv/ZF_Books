import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SharePermissions } from './SharePermissions';
import type { ShareEntry, SharedWith } from './SharePermissions';

const USERS = [
  { id: 'u1', name: 'Jenner Dopeson', email: 'jenner@meedium.in' },
  { id: 'u2', name: 'Priya Raman', email: 'priya@meedium.in' },
];
const ROLES = [{ id: 'r1', name: 'Admin' }, { id: 'r2', name: 'Staff' }];

/** Books' Share Report body — Only Me / Selected Users and Roles / Everyone, and the access table. */
const meta = {
  title: 'Components/SharePermissions', component: SharePermissions,
  parameters: { layout: 'padded' },
  args: { sharedWith: 'onlyme', onSharedWithChange: () => undefined, users: USERS, roles: ROLES, entries: [], onEntriesChange: () => undefined },
} satisfies Meta<typeof SharePermissions>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ initial, start }: { initial: SharedWith; start: ShareEntry[] }) {
  const [sharedWith, setSharedWith] = useState<SharedWith>(initial);
  const [entries, setEntries] = useState<ShareEntry[]>(start);
  return <SharePermissions sharedWith={sharedWith} onSharedWithChange={setSharedWith} users={USERS} roles={ROLES} entries={entries} onEntriesChange={setEntries} />;
}
export const OnlyMe: Story = { render: () => <Demo initial="onlyme" start={[]} /> };
export const SelectedUsers: Story = { render: () => <Demo initial="selected" start={[{ id: 'u2', kind: 'user', permission: 'export' }, { id: 'r2', kind: 'role', permission: 'view' }]} /> };
