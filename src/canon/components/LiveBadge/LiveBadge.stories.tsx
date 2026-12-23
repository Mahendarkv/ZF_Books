import type { Meta, StoryObj } from '@storybook/react-vite';
import { LiveBadge } from './LiveBadge';

/** "Active" with a pulsing dot — Books' MCP Client status. */
const meta = {
  title: 'Components/LiveBadge', component: LiveBadge,
  parameters: { layout: 'centered' },
  args: { children: 'Active' },
} satisfies Meta<typeof LiveBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {};
