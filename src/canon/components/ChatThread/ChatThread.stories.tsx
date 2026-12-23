import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatThread } from './ChatThread';

/** Books' Agent Execution History exchange. */
const meta = {
  title: 'Components/ChatThread', component: ChatThread,
  parameters: { layout: 'padded' },
  args: {
    turns: [
      { id: '1', query: 'Can you apply a discount for Avan?', message: 'Avan’s estimate was rejected. Apply 2% discount (₹11.20) or add a custom one?' },
    ],
  },
  decorators: [(Story) => <div className="max-w-modal-lg"><Story /></div>],
} satisfies Meta<typeof ChatThread>;
export default meta;
type Story = StoryObj<typeof meta>;

export const History: Story = {};
