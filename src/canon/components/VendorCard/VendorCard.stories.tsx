import type { Meta, StoryObj } from '@storybook/react-vite';
import { VendorCard } from './VendorCard';
import { Button } from '../Button/Button';
import { Stack } from '../../primitives';

const logo = (f: string) => <img src={`/illustrations/books/ai/${f}`} alt="" className="block size-full" />;

/** A bring-your-own-key AI provider on Books' AI Setup tab. */
const meta = {
  title: 'Components/VendorCard', component: VendorCard,
  parameters: { layout: 'padded' },
  args: { logo: logo('open-ai.svg'), name: 'OpenAI', description: '' },
} satisfies Meta<typeof VendorCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Stack gap={10}>
      <VendorCard logo={logo('open-ai.svg')} name="OpenAI"
        description="Connect your OpenAI account using your API key to let Zoho Books use OpenAI's capabilities for improved responses."
        actions={<Button>Setup Now</Button>} />
      <VendorCard logo={logo('claude-icon.svg')} name="Anthropic" active
        description="Connect your Anthropic account using your API key to let Zoho Books use Anthropic's capabilities for improved responses."
        actions={<><Button>Configure Agent</Button><Button emphasis="secondary">More</Button></>} />
    </Stack>
  ),
};
