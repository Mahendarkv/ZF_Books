import type { Meta, StoryObj } from '@storybook/react-vite';
import { DashboardFooter } from './DashboardFooter';

const ILL = '/illustrations/books/home';

/** Books' dashboard footer: the announcements carousel, three link columns, the helpline. */
const meta = {
  title: 'Components/DashboardFooter', component: DashboardFooter,
  parameters: { layout: 'fullscreen' },
  args: {
    copyright: '© 2026, Zoho Corporation Pvt. Ltd. All Rights Reserved.',
    announcements: [
      {
        id: 'mobile', title: 'Account on the go!',
        description: 'Download the Zoho Books app for Android and iOS to manage your finances from anywhere, anytime!',
        device: { phone: `${ILL}/books_mobile_footer.png`, qr: `${ILL}/books_mobile_qr.png`, qrAlt: 'QR code for the Zoho Books mobile app', link: { label: 'Learn More', href: 'https://www.zoho.com/in/books/accounting-mobile-apps/' } },
      },
      {
        id: 'guides', title: 'New to accounting?', narrow: true,
        description: "We've got you! Our business guides will help you all the way, from accounting basics to best practices!",
        extra: <img src={`${ILL}/business-guides-2x.png`} alt="" className="block w-full h-auto mb-bs-7" />,
        link: { label: 'Take me there', href: 'https://www.zoho.com/in/books/articles' },
      },
    ],
    columns: [
      { title: 'Other Zoho Apps', links: [{ label: 'Accounting Software', href: '#' }, { label: 'Expense Reporting', href: '#' }] },
      { title: 'Help & Support', links: [{ label: 'Contact Support', onSelect: () => undefined }, { label: 'Knowledge Base', href: '#' }] },
      { title: 'Quick Links', links: [{ label: 'Getting Started', href: '#' }, { label: "What's New?", href: '#' }] },
    ],
    helpline: {
      icon: <img src={`${ILL}/support-mobile.svg`} alt="" className="block size-full" />,
      hours: { before: 'You can directly talk to us every ', strong: 'Mon - Fri • 9:00 AM - 7:00 PM' },
      line: { before: 'Zoho Books India Helpline: ', strong: '18005726671', after: ' (Toll Free)' },
      languages: 'Supported Languages: English, हिन्दी, தமிழ்',
    },
  },
} satisfies Meta<typeof DashboardFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
