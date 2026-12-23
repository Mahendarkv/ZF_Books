import type { Meta, StoryObj } from '@storybook/react-vite';
import { HelpCard } from './HelpCard';
import { Stack } from '../../primitives';

const book = (
  <svg viewBox="0 0 16 16" className="block size-full" fill="currentColor" aria-hidden><rect x="2" y="1" width="12" height="14" rx="2" /></svg>
);

/** Books' help cards beside the Recent Updates timeline. */
const meta = {
  title: 'Components/HelpCard', component: HelpCard,
  parameters: { layout: 'padded' },
  args: { eyebrow: { icon: book, label: 'Help resources' }, children: '' },
} satisfies Meta<typeof HelpCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Both: Story = {
  render: () => (
    <Stack gap={12} className="w-update-aside">
      <HelpCard
        art="/illustrations/books/helpdoc-banner.png"
        eyebrow={{ icon: book, label: 'Help resources' }}
        title="Want to understand how Zoho Books works?"
        actions={[
          { label: 'Visit Help Doc', href: 'https://www.zoho.com/in/books/help/', emphasis: 'primary' },
          { label: 'FAQ', href: 'https://www.zoho.com/in/books/help/faq/', emphasis: 'link' },
        ]}
      >
        Read our help resources to understand Zoho Books in-depth and how you can make the most of the features.
      </HelpCard>
      <HelpCard band eyebrow={{ icon: book, label: 'Video Tutorials' }}
        actions={[{ label: 'Go To YouTube Channel', href: 'https://www.youtube.com/', emphasis: 'link' }]}>
        Visit our YouTube channel and watch the videos and webinars to learn everything about Zoho Books.
      </HelpCard>
    </Stack>
  ),
};
