import type { Meta, StoryObj } from '@storybook/react-vite';
import { TypingText } from './TypingText';

/** Books' Zia greeting: types itself in over 3s. Re-mount (reload) to replay. */
const meta = {
  title: 'Components/TypingText', component: TypingText,
  parameters: { layout: 'padded' },
  args: { as: 'h2', children: "Hey, I'm Zia, your AI assistant. I’ve analyzed your business reports and here are a few insights for you." },
} satisfies Meta<typeof TypingText>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Greeting: Story = { args: { className: 'text-zia-intro' } };
