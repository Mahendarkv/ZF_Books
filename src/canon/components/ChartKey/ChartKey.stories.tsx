import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { ChartKey } from './ChartKey';
import { Inline, Stack, Text } from '../../primitives';

/** The square beside a figure that ties it to a mark. Decorative; the words carry the meaning. */
const meta = {
  title: 'Components/ChartKey', component: ChartKey,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ChartKey>;
export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ k, label }: { k: ReactNode; label: string }) => (
  <Inline gap={3} align="center">{k}<Text as="span" size="body" tone="secondary">{label}</Text></Inline>
);

/** Books' Cash Flow summary keys, then the five series slots. */
export const All: Story = {
  render: () => (
    <Stack gap={4}>
      <Row k={<ChartKey tone="neutral" />} label="Cash as on 01/04/2026" />
      <Row k={<ChartKey tone="success" />} label="Incoming" />
      <Row k={<ChartKey tone="danger" />} label="Outgoing" />
      {([1, 2, 3, 4, 5] as const).map((s) => <Row key={s} k={<ChartKey slot={s} />} label={`chart/${s}`} />)}
    </Stack>
  ),
};

export const Dark: Story = {
  ...All,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
