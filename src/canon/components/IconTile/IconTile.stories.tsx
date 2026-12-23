import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconTile } from './IconTile';
import { Inline } from '../../primitives';

/** A mark on a small tile: plain, or tinted by hue (Books' MCP servers). */
const meta = {
  title: 'Components/IconTile', component: IconTile,
  parameters: { layout: 'centered' },
  args: {},
} satisfies Meta<typeof IconTile>;
export default meta;
type Story = StoryObj<typeof meta>;

const A = '/illustrations/books/mcp';
export const Tones: Story = {
  render: () => (
    <Inline gap={8} align="center">
      <IconTile src={`${A}/claude-icon.svg`} size="md" mark="lg" />
      <IconTile src={`${A}/claude-icon.svg`} mark="md" />
      <IconTile src={`${A}/server-accountant.svg`} tone="blue" />
      <IconTile src={`${A}/server-financial.svg`} tone="orange" />
      <IconTile src={`${A}/server-transactions.svg`} tone="green" />
      <IconTile src={`${A}/server-custom-modules.svg`} tone="purple" />
      <IconTile src={`${A}/server-financial.svg`} tone="orange" fill="white" size="md" />
    </Inline>
  ),
};
