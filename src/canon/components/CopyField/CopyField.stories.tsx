import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyField } from './CopyField';
import { Stack } from '../../primitives';

/** A server URL with its Copy button attached — "Copied" for two seconds. */
const meta = {
  title: 'Components/CopyField', component: CopyField,
  parameters: { layout: 'padded' },
  args: { value: 'https://<financial-overview-server>.zohomcp.in/mcp/<key>/message', label: 'Server URL' },
} satisfies Meta<typeof CopyField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Stack gap={10} className="max-w-modal-sm">
      <CopyField {...args} hint="Share this URL only with AI clients you trust." />
      <CopyField {...args} compact />
    </Stack>
  ),
};
