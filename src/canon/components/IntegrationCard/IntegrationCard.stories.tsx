import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusBadge } from '@canon';
import { IntegrationCard } from './IntegrationCard';

const mark = (src: string, alt: string) => (
  //  Both dimensions set, and the leaf sized to fill. `auto` on either blows a
  //  40-unit mark up to its intrinsic size and bursts the plate.
  <img src={src} alt={alt} width={40} height={40} className="size-full" />
);

const meta: Meta<typeof IntegrationCard> = {
  title: 'Components/IntegrationCard',
  component: IntegrationCard,
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof IntegrationCard>;

export const Default: Story = {
  args: {
    mark: mark('/brand/ai/openai.svg', 'OpenAI'),
    name: 'OpenAI',
    description:
      "Connect your OpenAI account using your API key to let use OpenAI's capabilities for improved responses.",
    actionLabel: 'Setup Now',
    onAction: () => undefined,
  },
};

/**
 * The three providers as the settings page stacks them. Worth viewing in Dark:
 * **OpenAI's mark is pure black and vanishes on the plate**, because the plate
 * is `surface/sunken` and follows the theme while the mark does not. That is a
 * real defect, not a story artefact — see the note in the component.
 */
export const AllThree: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      <IntegrationCard
        mark={mark('/brand/ai/openai.svg', 'OpenAI')}
        name="OpenAI"
        description="Connect your OpenAI account using your API key to let use OpenAI's capabilities for improved responses."
        actionLabel="Setup Now" onAction={() => undefined}
      />
      <IntegrationCard
        mark={mark('/brand/ai/anthropic.svg', 'Anthropic')}
        name="Anthropic"
        description="Connect your Anthropic account using your API key to let use Anthropic's capabilities for improved responses."
        actionLabel="Setup Now" onAction={() => undefined}
      />
      <IntegrationCard
        mark={mark('/brand/ai/gemini.svg', 'Gemini')}
        name="GeminiAI"
        description="Connect your GeminiAI account using your API key to let use GeminiAI's capabilities for improved responses."
        actionLabel="Setup Now" onAction={() => undefined}
      />
    </div>
  ),
};

/** `trailing` replaces the action — a connected provider has nothing to set up. */
export const Connected: Story = {
  args: {
    ...Default.args,
    mark: mark('/brand/ai/anthropic.svg', 'Anthropic'),
    name: 'Anthropic',
    trailing: <StatusBadge status="approved">Connected</StatusBadge>,
  },
};

/** A long name and description, to prove the text column shrinks and the action holds its edge. */
export const Overflow: Story = {
  args: {
    ...Default.args,
    name: 'A provider with a considerably longer product name than any of these',
    description:
      'A description long enough to wrap several times over, which is what the `min-w-0` on the text column exists for — without it the flex default refuses to shrink below the intrinsic text width and the action is pushed off the end of the card.',
  },
};

/** Dark. §2.9.9 — two components were invisible in Dark and every screenshot hid it. */
export const Dark: Story = {
  ...AllThree,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};

/**
 * `badges` sit beside the name — they describe the provider. The AI Agents tab
 * uses two: whether the agent is deployed, and whether it is running.
 */
export const WithBadges: Story = {
  args: {
    ...Default.args,
    mark: mark('/brand/ai/anthropic.svg', 'Anthropic'),
    name: 'Estimate Discount Agent',
    description: 'Handles estimate rejections by suggesting a discount and updating the estimate based on user input.',
    badges: (
      <>
        <StatusBadge status="approved">Deployed</StatusBadge>
        <StatusBadge status="success">Active</StatusBadge>
      </>
    ),
  },
};

/**
 * `embedded` — the row with no card of its own, for when a parent card already
 * draws one. Shown inside a bordered Surface the way the MCP card holds the
 * Claude connector: one border, not two.
 */
export const Embedded: Story = {
  render: () => (
    <div className="max-w-integration-card rounded-xl border border-border-default bg-surface-default p-10">
      <IntegrationCard
        embedded
        mark={mark('/brand/ai/anthropic.svg', 'Claude')}
        name="Connect with Claude Connector"
        description="Connect Claude to your Zoho Books organization and use its tools to manage your accounting data with natural language."
        actionLabel="Connect with Claude"
        onAction={() => undefined}
      />
    </div>
  ),
};
