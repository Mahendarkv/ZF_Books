import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmbedFrame } from './EmbedFrame';

/** A self-contained animation framed at a fixed aspect — here, Books' Claude demos. */
const meta = {
  title: 'Components/EmbedFrame', component: EmbedFrame,
  parameters: { layout: 'padded' },
  args: { src: '', title: '' },
} satisfies Meta<typeof EmbedFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

const scene = (s: string, label: string) =>
  `/demos/claude/index.html?scene=${s}&service=${encodeURIComponent('Zoho Books')}&label=${encodeURIComponent(label)}`;

export const ClaudeDashboard: Story = {
  args: {
    src: scene('dashboard', 'A request for a live dashboard is typed into Claude.'),
    title: 'Animation: a request for a live dashboard is typed into Claude; Claude reads Zoho Books and builds a shareable dashboard.',
  },
  decorators: [(Story) => <div className="max-w-modal-md"><Story /></div>],
};
export const ClaudeCashFlow: Story = {
  args: {
    src: scene('cashflow', 'Claude answers with a 30-day cash flow forecast.'),
    title: 'Animation: Claude reads Zoho Books and answers in the chat with a 30-day cash flow forecast.',
  },
  decorators: [(Story) => <div className="max-w-modal-md"><Story /></div>],
};
