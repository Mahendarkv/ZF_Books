import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReportsSlider } from './ReportsSlider';

/** The report list behind a report's ☰. */
const meta = {
  title: 'Components/ReportsSlider', component: ReportsSlider,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true, onClose: () => undefined, onSelect: () => undefined, currentId: 'pl',
    folders: [
      { id: 'bo', name: 'Business Overview', reports: [{ id: 'pl', name: 'Profit and Loss' }, { id: 'bs', name: 'Balance Sheet' }] },
      { id: 'sales', name: 'Sales', reports: [{ id: 'sc', name: 'Sales by Customer' }] },
    ],
  },
  decorators: [(Story) => <div className="relative h-dvh"><Story /></div>],
} satisfies Meta<typeof ReportsSlider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
