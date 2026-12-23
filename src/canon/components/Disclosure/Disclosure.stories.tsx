import type { Meta, StoryObj } from '@storybook/react-vite';
import { Disclosure } from './Disclosure';
import { StepList } from '../StepList/StepList';

/** Books' "How to Setup": a link that opens the steps in place, with facts on the right. */
const meta = {
  title: 'Components/Disclosure', component: Disclosure,
  parameters: { layout: 'padded' },
  args: { label: 'How to Setup', children: null },
} satisfies Meta<typeof Disclosure>;
export default meta;
type Story = StoryObj<typeof meta>;

const steps = [
  { id: '1', children: 'Log into your Claude account.' },
  { id: '2', children: 'Click Customize on the left sidebar.' },
  { id: '3', children: 'In the Customize Claude page, click Connectors on the left sidebar.' },
];
const metaFacts = [{ icon: 'clock' as const, label: '2 min' }, { label: '50+ tools' }];

export const Closed: Story = {
  render: () => <div className="max-w-integration-card"><Disclosure label="How to Setup" meta={metaFacts}><StepList marker="decimal" items={steps} className="mt-4" /></Disclosure></div>,
};
export const OpenDivided: Story = {
  render: () => <div className="max-w-integration-card"><Disclosure label="How to Setup" meta={metaFacts} divided defaultOpen><StepList marker="decimal" items={steps} className="mt-4" /></Disclosure></div>,
};
