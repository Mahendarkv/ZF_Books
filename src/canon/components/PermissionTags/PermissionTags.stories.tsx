import type { Meta, StoryObj } from '@storybook/react-vite';
import { PermissionTags } from './PermissionTags';

/** What MCP clients may do: ticked when allowed, crossed and dashed when not. */
const meta = {
  title: 'Components/PermissionTags', component: PermissionTags,
  parameters: { layout: 'centered' },
  args: {
    label: 'Access',
    items: [
      { id: 'read', label: 'Read / Get', granted: true },
      { id: 'write', label: 'Create / Update', granted: true },
      { id: 'delete', label: 'Delete', granted: false },
    ],
  },
} satisfies Meta<typeof PermissionTags>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Mixed: Story = {};
export const AllAllowed: Story = {
  args: { items: [
    { id: 'read', label: 'Read / Get', granted: true },
    { id: 'write', label: 'Create / Update', granted: true },
    { id: 'delete', label: 'Delete', granted: true },
  ] },
};
