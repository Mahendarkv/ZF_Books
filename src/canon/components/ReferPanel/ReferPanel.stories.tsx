import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReferPanel } from './ReferPanel';
import { Surface } from '../../primitives';

/** The Refer and Earn flyout's contents. */
const meta = {
  title: 'Components/ReferPanel', component: ReferPanel,
  parameters: { layout: 'padded' },
  args: {
    onClose: () => {}, onRefer: () => {},
    art: '/illustrations/books/topbar/referral.svg',
    heading: 'Know someone who would love Zoho Books?',
    offer: <>Refer them today and earn <b>$3 for every qualified signup</b> — you also get <b>15% of their subscription payment</b> as Zoho Wallet credits.</>,
    cta: 'Refer and Earn',
    howTitle: 'How does it work?',
    steps: ['Share your referral link with friends, colleagues, or clients.', 'You’ll earn $3 instantly for every qualified signup.'],
    limit: 'You can refer as many people as you like — there’s no limit!',
    terms: 'Terms and Conditions apply',
  },
} satisfies Meta<typeof ReferPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <Surface tone="default" border="divider" pad={0} className="w-flyout"><ReferPanel {...args} /></Surface>,
};
