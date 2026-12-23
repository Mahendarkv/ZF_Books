import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack, Surface, Text } from '../../primitives';
import { EntityStatus } from './EntityStatus';
import type { EntityStatusTone } from './EntityStatus';

/** Books' fold badge on an ERP details card — a sales contract's status. */
const TONES: { tone: EntityStatusTone; label: string }[] = [
  { tone: 'draft', label: 'Draft' },
  { tone: 'pending', label: 'Pending Approval' },
  { tone: 'approved', label: 'Approved' },
  { tone: 'terminated', label: 'Terminated' },
  { tone: 'void', label: 'Expired' },
];

const Card = ({ tone, label }: { tone: EntityStatusTone; label: string }) => (
  <Surface tone="default" radius="card" pad={10} className="relative shadow-erp-card">
    <EntityStatus tone={tone} label={label} />
    <Stack gap={1} className="pt-8">
      <Text size="body" weight="medium">Kaveri Logistics</Text>
      <Text size="body-sm" tone="secondary">karthik@kaverilogistics.in</Text>
    </Stack>
  </Surface>
);

const meta = {
  title: 'Components/EntityStatus', component: EntityStatus,
  parameters: { layout: 'padded' },
  args: { tone: 'approved', label: 'Approved' },
} satisfies Meta<typeof EntityStatus>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Approved: Story = { render: (args) => <Card tone={args.tone} label={args.label} /> };
export const AllStatuses: Story = {
  render: () => (
    <Stack gap={12} className="pt-4">
      {TONES.map((t) => <Card key={t.tone} tone={t.tone} label={t.label} />)}
    </Stack>
  ),
};
