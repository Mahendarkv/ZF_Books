import type { Meta, StoryObj } from '@storybook/react-vite';
import { PromptStrip } from './PromptStrip';
import { Button } from '../Button/Button';

const star = <svg viewBox="0 0 16 16" className="block size-full" fill="currentColor" aria-hidden><path d="M8 1l2 4.5 5 .5-3.8 3.3 1.1 4.9L8 11.7 3.7 14.2l1.1-4.9L1 6l5-.5z" /></svg>;

/** Books' Home feedback strip. */
const meta = {
  title: 'Components/PromptStrip', component: PromptStrip,
  parameters: { layout: 'padded' },
  args: {
    icon: star, title: 'Love using Zoho Books? Share your feedback with us!',
    action: <Button>Share Feedback</Button>, onDismiss: () => undefined, dismissLabel: 'Close the feedback banner',
  },
} satisfies Meta<typeof PromptStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Feedback: Story = {};
