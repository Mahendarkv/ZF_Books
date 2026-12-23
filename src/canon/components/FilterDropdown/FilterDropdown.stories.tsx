import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterDropdown } from './FilterDropdown';

const OPTIONS = [
  { id: 'all', label: 'All Locations' },
  { id: 'head', label: 'Head Office' },
  { id: 'chennai', label: 'Chennai Warehouse' },
];

/** Books' Home location picker: an inline filter over a searchable list. */
const meta = {
  title: 'Components/FilterDropdown', component: FilterDropdown,
  parameters: { layout: 'padded' },
  args: { label: 'Location', options: OPTIONS, value: 'all', onChange: () => undefined },
} satisfies Meta<typeof FilterDropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ disabled }: { disabled?: boolean }) {
  const [v, setV] = useState('all');
  return <div className="h-64"><FilterDropdown label="Location" options={OPTIONS} value={v} onChange={setV} disabled={disabled} /></div>;
}

export const Default: Story = { render: () => <Demo /> };
/** Books disables it on every Home tab but Dashboard. */
export const Disabled: Story = { render: () => <Demo disabled /> };
