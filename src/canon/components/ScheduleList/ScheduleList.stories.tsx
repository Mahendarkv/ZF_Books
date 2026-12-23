import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScheduleList } from './ScheduleList';

/** Books' Scheduled Reports list. */
const meta = {
  title: 'Components/ScheduleList', component: ScheduleList,
  parameters: { layout: 'padded' },
  args: {
    onOpen: () => undefined,
    rows: [
      { id: 's1', reportName: 'Profit and Loss', frequency: 'Weekly', scheduledBy: 'Jenner Dopeson', next: '14/12/2026 09:00 AM', recipients: ['Jenner Dopeson', 'Priya Raman'], active: true, fileFormat: 'PDF' },
      { id: 's2', reportName: 'AR Aging Summary', frequency: 'Monthly', scheduledBy: 'Jenner Dopeson', next: '-', recipients: ['Arjun Mehta'], active: false, fileFormat: 'XLS' },
    ],
  },
} satisfies Meta<typeof ScheduleList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Scheduled: Story = {};
