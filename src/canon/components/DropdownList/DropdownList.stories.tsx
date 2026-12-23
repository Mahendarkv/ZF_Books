import type { Meta, StoryObj } from '@storybook/react-vite';
import { DropdownList } from './DropdownList';
import { Surface } from '../../primitives';

const glyph = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="block size-full" aria-hidden><rect x="3" y="2" width="10" height="12" rx="2" /></svg>
);

/** Books' dropdown rows: plain, with a glyph and tag (Recent Activities), and as a radio list with a footer (search scope). */
const meta = {
  title: 'Components/DropdownList', component: DropdownList,
  parameters: { layout: 'padded' },
  args: { label: 'Recent Activities', items: [] },
} satisfies Meta<typeof DropdownList>;
export default meta;
type Story = StoryObj<typeof meta>;

const wrap = (node: React.ReactNode) => (
  <Surface tone="default" border="divider" radius="md" pad={2} className="w-dropdown-wide shadow-dropdown">{node}</Surface>
);

export const Activities: Story = {
  render: () => wrap(
    <DropdownList label="Recent Activities" items={[
      { id: '1', label: 'INV-2140', tag: 'Invoice', icon: glyph, onSelect: () => {} },
      { id: '2', label: 'Meridian Textiles', tag: 'Customer', icon: glyph, onSelect: () => {} },
      { id: '3', label: 'BILL-00218', tag: 'Bill', icon: glyph, onSelect: () => {} },
    ]} />,
  ),
};

export const ScopeWithFooter: Story = {
  render: () => wrap(
    <DropdownList label="Search in" select
      items={['Home', 'Customers', 'Invoices', 'Bills'].map((l, i) => ({ id: l, label: l, selected: i === 0, onSelect: () => {} }))}
      footer={[
        { id: 'adv', label: 'Advanced Search', hint: 'Alt + /', icon: glyph, onSelect: () => {} },
        { id: 'zia', label: 'Search across Zoho', hint: 'Ctrl + /', onSelect: () => {} },
      ]} />,
  ),
};
