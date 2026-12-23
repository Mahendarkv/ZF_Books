import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgentCard } from './AgentCard';
import { Button } from '../Button/Button';

const art = <img src="/illustrations/books/ai/zp-custom-accounts.svg" alt="" className="block size-full" />;
const warn = <img src="/illustrations/books/ai/warning-orange.svg" alt="" className="block size-full" />;

/** One agent in Books' AI Agents list. */
const meta = {
  title: 'Components/AgentCard', component: AgentCard,
  parameters: { layout: 'padded' },
  args: {
    icon: art, name: 'Estimate Discount Agent',
    description: 'Handles estimate rejections by suggesting a discount and updating the estimate based on user input.',
  },
} satisfies Meta<typeof AgentCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Deployed: Story = {
  args: {
    badges: [{ label: 'Deployed', tone: 'green' }, { label: 'Active', tone: 'blue' }],
    actions: <><Button>Undeploy</Button><Button emphasis="secondary">More</Button></>,
    warning: { icon: warn, message: '3 requests are pending to be reviewed.', action: { label: 'View Requests', onSelect: () => undefined } },
  },
};
export const NotDeployed: Story = {
  args: {
    name: 'Estimate Follow Up Agent',
    description: 'Sends estimate emails with fetched details and personalized content.',
    actions: <Button>Deploy</Button>,
    footer: <span>Default Document : estimate_follow_up_agent_content.txt</span>,
  },
};
