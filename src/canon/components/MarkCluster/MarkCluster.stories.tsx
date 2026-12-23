import type { Meta, StoryObj } from '@storybook/react-vite';
import { MarkCluster } from './MarkCluster';

/** Three overlapping round marks: the middle pops in, the outer two spread out of it. */
const meta = {
  title: 'Components/MarkCluster', component: MarkCluster,
  parameters: { layout: 'centered' },
  args: {
    label: 'Claude, Zia and Cursor',
    marks: [
      { src: '/illustrations/books/mcp/hero-claude.svg' },
      { src: '/illustrations/books/mcp/hero-zia.svg' },
      { src: '/illustrations/books/mcp/hero-cursor.svg' },
    ],
  },
} satisfies Meta<typeof MarkCluster>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AgentLogos: Story = {};
export const OnTheHeroWash: Story = {
  decorators: [(Story) => (
    <div className="p-16 rounded-xl bg-linear-to-r from-showcase-wash-start via-showcase-wash-mid to-showcase-wash-end">
      <Story />
    </div>
  )],
};
