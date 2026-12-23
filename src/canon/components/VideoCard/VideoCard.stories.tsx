import type { Meta, StoryObj } from '@storybook/react-vite';
import { VideoCard } from './VideoCard';
import { Stack } from '../../primitives';

/**
 * A short tutorial: the thumbnail plays it, the text says what it shows.
 *
 * The thumbnail is ONE button, named "Play video: <title>". It is pinned to
 * the Light pane because the plate under it never flips — see Dark.
 */
const meta = {
  title: 'Components/VideoCard', component: VideoCard,
  parameters: { layout: 'padded' },
  args: { title: '', description: '', duration: '', onPlay: () => {} },
} satisfies Meta<typeof VideoCard>;
export default meta;
type Story = StoryObj<typeof meta>;

const mark = (src: string, alt: string) => (
  <img src={src} alt={alt} width={16} height={16} className="size-full" />
);
const BOOKS = mark('/brand/zoho/books.svg', 'Zoho Books');

/** The MCP Client tab's two tutorials, stacked as Books stacks them. */
export const Tutorials: Story = {
  render: () => (
    <Stack gap={10} className="max-w-integration-text">
      <VideoCard
        title="Connect via Claude Connector"
        description="Access 50+ tools using the Zoho Books Claude Connector."
        duration="3:24"
        marks={[mark('/brand/ai/anthropic.svg', 'Claude'), BOOKS]}
        onPlay={() => undefined}
        link={{ label: 'Learn more', onClick: () => undefined, external: true }}
      />
      <VideoCard
        title="Connect via Zoho MCP"
        description="Build your own MCP Server or use Predefined Servers in Zoho Books."
        duration="4:10"
        marks={[mark('/brand/zoho/zoho-mcp.svg', 'Zoho MCP'), BOOKS]}
        onPlay={() => undefined}
        link={{ label: 'Learn more', onClick: () => undefined, external: true }}
      />
    </Stack>
  ),
};

/** No marks, no link — the minimum. */
export const Minimal: Story = {
  args: { title: 'Record a payment', description: 'Two minutes, start to finish.', duration: '2:05' },
};

/** A long title and description — the text column shrinks, the thumbnail does not. */
export const Overflow: Story = {
  args: {
    title: 'Connect Zoho Books to Claude Desktop, VS Code, Windsurf and Cursor with one MCP server',
    description: 'A walkthrough of every client in turn: where the MCP settings live, which URL to paste, and how to confirm the connection from a first prompt.',
    duration: '12:48',
    marks: [mark('/brand/ai/anthropic.svg', 'Claude'), BOOKS],
    link: { label: 'Learn more', onClick: () => undefined, external: true },
  },
  decorators: [(Story) => <div className="max-w-integration-text"><Story /></div>],
};

/** Dark — the text follows the pane; the thumbnail stays pinned Light. */
export const Dark: Story = {
  ...Tutorials,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
