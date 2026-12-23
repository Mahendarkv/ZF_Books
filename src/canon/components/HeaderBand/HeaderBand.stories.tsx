import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { HeaderBand } from './HeaderBand';
import { ToolButton } from '../ToolButton/ToolButton';

/** Books' Reports Center band: title, centred search, actions. */
const meta = {
  title: 'Components/HeaderBand', component: HeaderBand,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Reports Center' },
} satisfies Meta<typeof HeaderBand>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [q, setQ] = useState('');
  return <HeaderBand title="Reports Center" search={{ placeholder: 'Search reports', value: q, onChange: setQ }} actions={<ToolButton tone="primary" label="Create New Report" />} />;
}
export const ReportsCenter: Story = { render: () => <Demo /> };
