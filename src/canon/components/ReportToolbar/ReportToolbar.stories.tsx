import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReportToolbar } from './ReportToolbar';
import { ToolButton } from '../ToolButton/ToolButton';

/** A report's header. */
const meta = {
  title: 'Components/ReportToolbar', component: ReportToolbar,
  parameters: { layout: 'fullscreen' },
  args: {
    folder: { label: 'Business Overview', onSelect: () => undefined },
    title: 'Profit and Loss', period: 'From 01/04/2026 To 31/03/2027',
    onMenu: () => undefined, onClose: () => undefined,
    actions: <ToolButton label="Export" caret />,
  },
} satisfies Meta<typeof ReportToolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ProfitAndLoss: Story = {};
