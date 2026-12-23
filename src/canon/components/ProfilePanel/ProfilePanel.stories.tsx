import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfilePanel } from './ProfilePanel';
import { Surface } from '../../primitives';

const g = <svg viewBox="0 0 16 16" fill="currentColor" className="block size-full" aria-hidden><circle cx="8" cy="8" r="6" /></svg>;
const art = (
  <svg viewBox="0 0 40 40" className="block size-full" aria-hidden>
    <rect width="40" height="40" rx="8" className="fill-profile-duo-a transition-colors group-hover/tile:fill-profile-duo-a-hover" />
  </svg>
);
const link = (id: string, label: string, icon = art) => ({ id, label, icon });

/** The My Profile flyout's contents. */
const meta = {
  title: 'Components/ProfilePanel', component: ProfilePanel,
  parameters: { layout: 'padded' },
  args: {
    user: { name: 'Jenner Dopeson', email: 'jenner@meedium.in', userId: '60034781190', orgId: '60034781205' },
    onClose: () => {}, onMyAccount: () => {}, onSignOut: () => {},
    tiles: [link('h', 'Help Documents'), link('f', 'FAQs'), link('fo', 'Forum'), link('v', 'Video Tutorials'), link('e', 'Explore Features'), link('m', 'Migration Guide')],
    accessibility: link('a', 'Accessibility Preferences', g),
    assistanceTitle: 'Need Assistance?',
    assistance: [{ ...link('c', 'Chat with our experts', g), caption: '(Mon to Fri 9:00AM - 7:00PM)' }, link('m2', 'Send an email', g)],
    whatsNew: { title: 'What\'s New?', caption: 'View the latest features and enhancements', art: '/illustrations/books/topbar/sparkles.png' },
    guides: [link('g1', 'Essential guides for your business'), link('g2', 'Navigate faster with keyboard shortcuts'), link('g3', 'Tips And Tricks')],
    mobile: { qr: '/illustrations/books/topbar/books_mobile_qr.png', title: 'Download the mobile app', caption: 'Manage your business operations on the go', platforms: [g, g] },
    marks: { close: g, signOut: g, arrow: g, chevron: g },
  },
} satisfies Meta<typeof ProfilePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <Surface tone="default" border="divider" pad={0} className="w-flyout"><ProfilePanel {...args} /></Surface>,
};
