import type { Meta, StoryObj } from '@storybook/react-vite';
import { StepStrip } from './StepStrip';

/** Books' wizard steps — the Agent Deployment dialog. */
const meta = {
  title: 'Components/StepStrip', component: StepStrip,
  parameters: { layout: 'padded' },
  args: { steps: ['Deploy Preference', 'AI Provider Selection'], current: 1 },
} satisfies Meta<typeof StepStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {};
export const SecondStep: Story = { args: { current: 2 } };
