import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TaskChecklist } from './TaskChecklist';
import type { ChecklistTask } from './TaskChecklist';

/** Set-up tasks as vertical tabs — Books' Getting Started "Let's get you up and running". */
const meta = {
  title: 'Components/TaskChecklist', component: TaskChecklist,
  parameters: { layout: 'padded' },
  args: { tasks: [], activeId: '', onActiveChange: () => {}, label: '' },
} satisfies Meta<typeof TaskChecklist>;
export default meta;
type Story = StoryObj<typeof meta>;

const TASKS: ChecklistTask[] = [
  { id: 'org', title: 'Add Organisation Details', done: true, description: "Add your organization's address and tax details to Zoho Books to auto-populate them when you create transactions.",
    action: { label: 'Add GST Details', doneLabel: "Great! You've added the tax details!" },
    subtasks: [{ id: 'addr', label: 'Add Address', doneLabel: 'Address added', done: true }, { id: 'user', label: 'Invite User', doneLabel: 'User invited', done: false }] },
  { id: 'invoice', title: 'Create your first invoice', done: false, description: 'Create a customer, add an item, and create an invoice.',
    action: { label: 'Create Invoice', doneLabel: "Awesome! You've created an invoice." },
    subtasks: [{ id: 'cust', label: 'Create Customer', doneLabel: 'Customer created', done: false }, { id: 'item', label: 'Create Item', doneLabel: 'Item created', done: false }] },
];

function Live() {
  const [active, setActive] = useState('invoice');
  return <div className="max-w-integration-card border border-border-divider"><TaskChecklist label="Set-up tasks" tasks={TASKS} activeId={active} onActiveChange={setActive} /></div>;
}
export const GettingStarted: Story = { render: () => <Live /> };
export const Dark: Story = {
  render: () => <Live />,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
