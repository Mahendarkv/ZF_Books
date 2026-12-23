import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToolButton } from './ToolButton';
import { Inline } from '../../primitives';

const dots = <svg viewBox="0 0 16 16" className="block size-full" fill="currentColor" aria-hidden><circle cx="8" cy="3" r="1.5" /><circle cx="8" cy="8" r="1.5" /><circle cx="8" cy="13" r="1.5" /></svg>;

/** Books' secondary (and primary) button — the report header's controls. */
const meta = {
  title: 'Components/ToolButton', component: ToolButton,
  parameters: { layout: 'padded' },
  args: { label: 'Export' },
} satisfies Meta<typeof ToolButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Set: Story = {
  render: () => (
    <Inline gap={5} align="center">
      <ToolButton tone="primary" label="Create New Report" />
      <ToolButton icon={dots} aria-label="More options" />
      <ToolButton label="Export" caret />
      <ToolButton icon={dots} caret aria-label="Share Report" />
      <ToolButton label="Export" disabled />
    </Inline>
  ),
};
