import type { Meta, StoryObj } from '@storybook/react-vite';
import { WhatsNext } from './WhatsNext';
import { Stack, Text } from '../../primitives';

const sparkle = <img src="/illustrations/books/sales/sprakle.svg" alt="" className="size-full" />;

/** Books' "WHAT'S NEXT?" banner above a transaction's document. */
const meta = {
  title: 'Components/WhatsNext', component: WhatsNext,
  parameters: { layout: 'padded' },
  args: {
    icon: sparkle,
    description: 'Send this invoice to your customer or mark it as Sent.',
    primary: { label: 'Send Invoice', onSelect: () => {} },
    secondary: { label: 'Mark As Sent', onSelect: () => {} },
  },
} satisfies Meta<typeof WhatsNext>;
export default meta;
type Story = StoryObj<typeof meta>;

export const DraftInvoice: Story = {};

export const SentInvoice: Story = {
  args: {
    description: 'Invoice has been sent. Record payment for it as soon as you receive payment.',
    primary: { label: 'Record Payment', onSelect: () => {} },
    secondary: undefined,
    learnMore: { label: 'Learn More', href: 'https://www.zoho.com/in/books/help/invoice/' },
  },
};

export const WithCredits: Story = {
  args: {
    description: 'Invoice has been sent. Record payment for it as soon as you receive payment.',
    primary: { label: 'Record Payment', onSelect: () => {} },
    secondary: undefined,
    notices: (
      <Stack gap={0}>
        <Text size="body">Credits Available: <Text as="span" size="body" weight="semibold">₹1,000.00</Text></Text>
      </Stack>
    ),
  },
};
