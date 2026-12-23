import type { Meta, StoryObj } from '@storybook/react-vite';
import { UpdateFeed } from './UpdateFeed';

/** Dated release notes down a timeline — Books' Recent Updates, exactly. */
const meta = {
  title: 'Components/UpdateFeed', component: UpdateFeed,
  parameters: { layout: 'padded' },
  args: { entries: [] },
  decorators: [(Story) => <div className="max-w-integration-card"><Story /></div>],
} satisfies Meta<typeof UpdateFeed>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WhatsNew: Story = {
  args: {
    entries: [
      { id: '1', date: '29 Oct 2026', title: 'Reporting Tags Support for Sales Returns, and Assemblies', emphasis: true, children: 'Sales Returns carry over transaction-level and item-level tags from the original Sales Order.' },
      { id: '2', date: '29 Oct 2026', title: 'Approval Workflow for Move Orders', children: 'Move Orders now support an approval workflow, with Pending Approval, Approved, and Rejected statuses to track progress.' },
      { id: '3', date: '28 Sep 2026', title: 'Stock Sub-Account Association', emphasis: true, children: 'You can now associate sub-accounts under system stock accounts like Inventory Asset, Finished Goods, and Work in Progress.' },
    ],
    more: { label: 'More Updates', href: 'https://www.zoho.com/in/books/whats-new.html' },
  },
};
