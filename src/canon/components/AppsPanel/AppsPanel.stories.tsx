import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppsPanel } from './AppsPanel';
import { Surface } from '../../primitives';

const g = <svg viewBox="0 0 16 16" fill="currentColor" className="block size-full" aria-hidden><circle cx="8" cy="8" r="6" /></svg>;
const L = '/illustrations/books/topbar/apps';

/** The All Zoho Apps flyout's contents. */
const meta = {
  title: 'Components/AppsPanel', component: AppsPanel,
  parameters: { layout: 'padded' },
  args: {
    onClose: () => {},
    finance: [
      { id: 'expense', name: 'Zoho Expense', description: 'Expense Reporting Software', logo: `${L}/finance-expense.png`, href: '#' },
      { id: 'billing', name: 'Zoho Billing', description: 'End-to-end Billing Solution', logo: `${L}/finance-billing.png`, href: '#' },
    ],
    categories: [{ id: 'collaboration', title: 'Email and Collaboration', apps: [
      { id: 'mail', name: 'Mail', logo: `${L}/mail.png`, href: '#' },
      { id: 'cliq', name: 'Cliq', logo: `${L}/cliq.png`, href: '#' },
      { id: 'sheet', name: 'Sheet', logo: `${L}/sheet.png`, href: '#' },
      { id: 'writer', name: 'Writer', logo: `${L}/writer.png`, href: '#' },
    ] }],
    marks: { search: g, close: g, arrow: g, caret: g },
  },
} satisfies Meta<typeof AppsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <Surface tone="default" border="divider" pad={0} className="w-flyout"><AppsPanel {...args} /></Surface>,
};
