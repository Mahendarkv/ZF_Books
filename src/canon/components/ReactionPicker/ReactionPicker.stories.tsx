import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReactionPicker } from './ReactionPicker';

const ILL = '/illustrations/books/home';
const REACTIONS = [
  { id: 'better', label: 'Could be better', sprite: `${ILL}/sad.png` },
  { id: 'good', label: 'Good', sprite: `${ILL}/peace.png` },
  { id: 'excellent', label: 'Excellent', sprite: `${ILL}/cool.png` },
];

/** Books' feedback reactions. Hover a tile to see its sprite roll. */
const meta = {
  title: 'Components/ReactionPicker', component: ReactionPicker,
  parameters: { layout: 'padded' },
  args: { reactions: REACTIONS, value: null, onChange: () => undefined, label: 'Rate your experience with us' },
} satisfies Meta<typeof ReactionPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ start }: { start: string | null }) {
  const [v, setV] = useState<string | null>(start);
  return <div className="max-w-modal-sm"><ReactionPicker reactions={REACTIONS} value={v} onChange={setV} label="Rate your experience with us" /></div>;
}
export const Unrated: Story = { render: () => <Demo start={null} /> };
export const Chosen: Story = { render: () => <Demo start="excellent" /> };
