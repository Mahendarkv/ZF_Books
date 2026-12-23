import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Icon } from '../../icons/Icon';
import { ModuleNav } from './ModuleNav';
import type { ModuleNavEntry } from './ModuleNav';

/** The dark column a module puts in place of the main sidebar — Books' Documents nav. */
const glyph = (name: Parameters<typeof Icon>[0]['name']) => <Icon name={name} size="sm" />;

const entries: ModuleNavEntry[] = [
  { type: 'divider', id: 'd0' },
  { id: 'all', label: 'All Documents', icon: glyph('documents') },
  { type: 'divider', id: 'd1' },
  { type: 'header', id: 'inboxes', label: 'INBOXES' },
  { id: 'files', label: 'Files', icon: glyph('upload'), badge: 2 },
  { id: 'statements', label: 'Bank Statements', icon: glyph('bank') },
  { type: 'divider', id: 'd2' },
  {
    type: 'header', id: 'folders', label: 'Folders', tall: true,
    actions: [
      { label: 'Search Folders', icon: <Icon name="search" size="sm" />, onSelect: () => undefined },
      { label: 'Add New Folder', icon: <Icon name="plus" size="sm" />, onSelect: () => undefined },
    ],
  },
  ...['Compliance', 'Receipts 2026'].map((f) => ({
    id: f, label: f, icon: glyph('list-view'),
    menu: { label: `${f} actions`, icon: glyph('settings'), entries: [
      { id: 'edit', label: 'Edit', onSelect: () => undefined },
      { id: 'delete', label: 'Delete', onSelect: () => undefined },
    ] },
  })),
];

const meta = {
  title: 'Components/ModuleNav', component: ModuleNav,
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ height: 600, display: 'flex' }}><Story /></div>],
  args: {
    title: 'Documents',
    back: { label: 'Back', icon: <Icon name="chevron-left" size="xs" />, onSelect: () => undefined },
    entries,
    footer: [{ id: 'trash', label: 'Trash', icon: glyph('delete') }],
    currentId: 'all',
    onNavigate: () => undefined,
  },
  render: (args) => {
    const [current, setCurrent] = useState(args.currentId);
    return <ModuleNav {...args} currentId={current} onNavigate={setCurrent} />;
  },
} satisfies Meta<typeof ModuleNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Documents: Story = {};
/** Without "← Back" — Books hides it when Documents was opened directly. */
export const NoBack: Story = { args: { back: undefined } };
/** Folder search open in the Folders header. */
export const Searching: Story = {
  args: {
    entries: entries.map((e) => (e.type === 'header' && e.id === 'folders' ? {
      ...e, search: { open: true, value: '', onChange: () => undefined, placeholder: 'Search Folders',
        closeLabel: 'Close Search', closeIcon: <Icon name="x-circle" size="xs" />, onClose: () => undefined },
    } : e)),
  },
};
/** No folders yet: Books' note and link in the list. */
export const NoFolders: Story = {
  args: {
    entries: [...entries.slice(0, 8), { type: 'note', id: 'empty', text: 'There are no folders.', action: { label: 'Create New Folder', onSelect: () => undefined } }],
  },
};
