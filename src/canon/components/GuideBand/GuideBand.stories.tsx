import type { Meta, StoryObj } from '@storybook/react-vite';
import { GuideBand } from './GuideBand';
import { StepList } from '../StepList/StepList';
import { Text } from '../../primitives';

/** Two columns of help on a band — Books' MCP set-up guide. */
const meta = {
  title: 'Components/GuideBand', component: GuideBand,
  parameters: { layout: 'fullscreen' },
  args: { start: { title: '', children: null }, end: { title: '', children: null } },
} satisfies Meta<typeof GuideBand>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    start: {
      title: 'How to Connect',
      children: <StepList marker="list" items={[
        { id: '1', children: 'Click Enable MCP Connection.' },
        { id: '2', children: 'Review your AI agent permissions and click Enable.' },
        { id: '3', children: 'Choose Claude Connector or Zoho MCP.' },
      ]} />,
    },
    end: { title: 'Video tutorials', children: <Text size="body" tone="secondary">VideoCards go here.</Text> },
  },
};
