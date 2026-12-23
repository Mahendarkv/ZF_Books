import type { Meta, StoryObj } from '@storybook/react-vite';
import { PrefAlert } from './PrefAlert';
import { Stack } from '../../primitives';

/** Books' settings alerts: info (#EBF3FE) and the form's error list (#FEEDEE). */
const meta = {
  title: 'Components/PrefAlert', component: PrefAlert,
  parameters: { layout: 'padded' },
  args: {},
} satisfies Meta<typeof PrefAlert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Tones: Story = {
  render: () => (
    <Stack gap={8} className="max-w-pref-body">
      <PrefAlert>You can include the Company ID and additional fields in your organization address which will be displayed in your transaction PDFs.</PrefAlert>
      <PrefAlert tone="danger" items={['Please enter the Organization Name.', 'Please select the Industry.']} />
    </Stack>
  ),
};
