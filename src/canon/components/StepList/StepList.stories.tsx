import type { Meta, StoryObj } from '@storybook/react-vite';
import { StepList } from './StepList';
import type { StepListItem } from './StepList';
import { Button } from '../Button/Button';
import { Inline, Text } from '../../primitives';

/**
 * Instructions to follow in order, in ANOTHER product. Not a Wizard and not a
 * StepProgress — nothing here is current, done or clickable.
 *
 * One axis, `marker`: `number` for one-line steps ticked off by position,
 * `timeline` for titled steps with a body, where a rule carries the eye down.
 */
const meta = {
  title: 'Components/StepList', component: StepList,
  parameters: { layout: 'padded' },
  args: { items: [] },
} satisfies Meta<typeof StepList>;
export default meta;
type Story = StoryObj<typeof meta>;

const b = (t: string) => <Text as="strong" size="body" weight="semibold">{t}</Text>;

/** Books' "How to Setup" for the Claude connector — seven one-line steps. */
const CLAUDE: StepListItem[] = [
  { id: '1', children: <>Log into your {b('Claude')} account.</> },
  { id: '2', children: <>Click {b('Customize')} on the left sidebar.</> },
  { id: '3', children: <>In the Customize Claude page, click {b('Connectors')} on the left sidebar.</> },
  { id: '4', children: <>Click the {b('+ icon')} next to Connectors, and select {b('Browse connectors')} from the dropdown.</> },
  { id: '5', children: <>In the Directory pop-up, search for Zoho Books and select it.</> },
  { id: '6', children: <>Click {b('Connect')} next to Zoho Books.</> },
  { id: '7', children: <>In the Install Zoho Books pop-up, select the region where your account is hosted, and click {b('Continue')}.</> },
];

export const Numbered: Story = {
  args: { items: CLAUDE, label: 'How to set up the Claude connector' },
  decorators: [(Story) => <div className="max-w-integration-text"><Story /></div>],
};

/** Titled steps on a rule. The second carries a `content` slot — the URL to copy. */
export const Timeline: Story = {
  args: {
    label: 'Set up in Claude Desktop',
    marker: 'timeline',
    items: [
      { id: '1', title: 'Open Claude Desktop MCP Configuration', children: 'Open Claude Desktop and go to Settings → Connectors.' },
      {
        id: '2', title: 'Add MCP Server as Connector',
        children: 'Click "Add custom connector" at the bottom of the section. And add the below URL as the connector\'s remote MCP server URL with a relevant server name.',
        content: (
          <Inline gap={4} align="center">
            <Text size="body-sm" tone="secondary" truncate className="min-w-0">
              https://transactions-server.zohomcp.in/mcp/key/message
            </Text>
            <Button size="sm" emphasis="secondary" icon="copy">Copy</Button>
          </Inline>
        ),
      },
      { id: '3', title: 'Connect to MCP', children: 'Once the MCP is added, wait till the MCP server is listed and click on "Connect". It\'ll open the authorization page. Give consent and connect to the MCP.' },
      { id: '4', title: 'Finish configuration', children: 'MCP is now configured as a connector and can be used with Claude.' },
    ],
  },
  decorators: [(Story) => <div className="max-w-side-panel"><Story /></div>],
};

/** One step — the rule must not run past the only dot. */
export const Single: Story = {
  args: { marker: 'timeline', items: [{ id: '1', title: 'Connect to MCP', children: 'Complete the authorization when prompted.' }] },
};

/** Ten steps — the number disc holds two digits without growing. */
export const DoubleDigits: Story = {
  args: { items: Array.from({ length: 11 }, (_, i) => ({ id: String(i), children: `Step ${i + 1} of the longest set-up we expect to document.` })) },
};

/** Dark — both markers. */
export const Dark: Story = {
  render: () => (
    <div className="flex gap-20">
      <StepList items={CLAUDE.slice(0, 3)} />
      <StepList marker="timeline" items={(Timeline.args?.items ?? []).slice(0, 3)} />
    </div>
  ),
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
