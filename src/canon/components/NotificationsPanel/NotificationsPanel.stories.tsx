import type { Meta, StoryObj } from '@storybook/react-vite';
import { NotificationsPanel } from './NotificationsPanel';
import { Surface } from '../../primitives';

const g = <svg viewBox="0 0 16 16" fill="currentColor" className="block size-full" aria-hidden><circle cx="8" cy="8" r="6" /></svg>;

/** The Notifications flyout's contents, empty. */
const meta = {
  title: 'Components/NotificationsPanel', component: NotificationsPanel,
  parameters: { layout: 'padded' },
  args: {
    onClose: () => {}, filters: ['All', 'Unread', 'Other Notifications'], unread: 1,
    onMarkAllRead: () => {}, onPreferences: () => {},
    emptyArt: '/illustrations/books/topbar/zfi-empty-image.svg',
    marks: { cog: g, markRead: g, caret: g },
  },
} satisfies Meta<typeof NotificationsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  render: (args) => <Surface tone="default" border="divider" pad={0} className="w-flyout"><NotificationsPanel {...args} /></Surface>,
};
