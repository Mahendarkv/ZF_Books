import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusRibbon } from './StatusRibbon';
import { Inline, Surface, Text } from '../../primitives';

/** The corner ribbon on a transaction's PDF view. */
const meta = {
  title: 'Components/StatusRibbon', component: StatusRibbon,
  parameters: { layout: 'padded' },
  args: { label: 'Assembled', tone: 'success' },
} satisfies Meta<typeof StatusRibbon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Tones: Story = {
  render: () => (
    <Inline gap={12} wrap>
      {([['Draft', 'draft'], ['Confirmed', 'open'], ['Assembled', 'success'], ['Accepted', 'accepted'],
        ['Expired', 'overdue'], ['Declined', 'error'], ['Void', 'void']] as const).map(([l, t]) => (
        <Surface key={l} tone="default" border="divider" radius="none" pad={12} className="relative w-field-md h-32">
          <StatusRibbon label={l} tone={t} />
          <Text size="body" tone="secondary" className="block mt-20 text-end">ASSEMBLY</Text>
        </Surface>
      ))}
    </Inline>
  ),
};
