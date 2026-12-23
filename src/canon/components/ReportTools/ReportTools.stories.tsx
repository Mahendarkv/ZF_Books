import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReportTools } from './ReportTools';

const g = <svg viewBox="0 0 16 16" className="block size-full" fill="currentColor" aria-hidden><rect x="2" y="2" width="12" height="12" rx="2" /></svg>;

/** The view tools on a report's Table View strip. */
const meta = {
  title: 'Components/ReportTools', component: ReportTools,
  parameters: { layout: 'padded' },
  args: {
    tools: [
      { id: 'c', icon: g, label: 'Compare With', value: 'None', onOpen: () => undefined },
      { id: 'k', icon: g, label: 'Customize Report Columns', count: 3, onOpen: () => undefined },
      { id: 'g', icon: g, ariaLabel: 'Customize', onOpen: () => undefined },
    ],
  },
} satisfies Meta<typeof ReportTools>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TableView: Story = {};
