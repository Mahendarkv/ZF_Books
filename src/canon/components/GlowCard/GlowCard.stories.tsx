import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { GlowCard } from './GlowCard';
import { Button } from '../Button/Button';
import { Stack, Text } from '../../primitives';

/** A white card whose border lights up once in Zia's colours — Books' MCP access card. */
const meta = {
  title: 'Components/GlowCard', component: GlowCard,
  parameters: { layout: 'padded' },
  args: { children: null },
} satisfies Meta<typeof GlowCard>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live() {
  const [n, setN] = useState(0);
  return (
    <Stack gap={8} className="max-w-integration-card">
      <GlowCard sweepKey={n}>
        <Stack gap={2} className="p-12">
          <Text as="h3" size="body-lg" weight="semibold">MCP Client</Text>
          <Text size="body" tone="secondary">The sweep plays when the card draws, and again whenever its key changes.</Text>
        </Stack>
      </GlowCard>
      <div><Button emphasis="secondary" onClick={() => setN((x) => x + 1)}>Play the sweep again</Button></div>
    </Stack>
  );
}
export const Default: Story = { render: () => <Live /> };
