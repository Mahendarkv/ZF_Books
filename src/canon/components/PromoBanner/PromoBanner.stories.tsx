import type { Meta, StoryObj } from '@storybook/react-vite';
import { PromoBanner } from './PromoBanner';
import { Button } from '../Button/Button';
import { Text } from '../../primitives';

/**
 * An invitation at the end of a page — NOT `Banner`, which is feedback and
 * announces itself. This is read in page order and announces nothing.
 */
const meta = {
  title: 'Components/PromoBanner', component: PromoBanner,
  parameters: { layout: 'padded' },
  args: { title: '', description: '', action: null },
} satisfies Meta<typeof PromoBanner>;
export default meta;
type Story = StoryObj<typeof meta>;

const MCP = <img src="/brand/zoho/zoho-mcp.svg" alt="" width={24} height={15} className="w-full h-auto" />;

/** The MCP Client tab's closing block. The highlight is `Text tone="link"`, not a colour. */
export const CreateServer: Story = {
  args: {
    mark: MCP,
    title: <>Create your <Text as="span" size="body-lg" weight="semibold" tone="link">own Zoho MCP</Text> Server</>,
    description: 'Select the tools and access you need for your server using Zoho MCP.',
    action: <Button emphasis="secondary" iconRight="external-link">Explore Zoho MCP</Button>,
  },
  decorators: [(Story) => <div className="max-w-integration-card"><Story /></div>],
};

/** No mark — the rule goes with it. */
export const NoMark: Story = {
  args: { ...CreateServer.args, mark: undefined },
  decorators: CreateServer.decorators,
};

/** Narrow — the text column narrows and wraps; the action holds its size and its edge. */
export const Narrow: Story = {
  args: CreateServer.args,
  decorators: [(Story) => <div className="max-w-modal-sm"><Story /></div>],
};

/** Dark. */
export const Dark: Story = {
  ...CreateServer,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas max-w-integration-card"><Story /></div>],
};

/**
 * `art` + two actions + `onDismiss` — Books' Home banner, "Make Claude Work on
 * Your Books". The illustration replaces the mark and its rule.
 */
export const HomeBanner: Story = {
  args: {
    art: <img src="/illustrations/mcp-claude-banner.png" alt="" className="size-full object-cover" />,
    title: 'Make Claude Work on Your Books',
    description: 'Connect Zoho Books to Claude using the Model Context Protocol (MCP) to get financial insights, analyze business performance, and create records using simple prompts. You control what Claude can access and the actions it can perform.',
    action: (
      <>
        <Button emphasis="secondary">See What You Can Do</Button>
        <Button iconRight="external-link">Connect to Claude</Button>
      </>
    ),
    onDismiss: () => undefined,
    tone: 'wash',
  },
};

export const HomeBannerDark: Story = {
  ...HomeBanner,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
