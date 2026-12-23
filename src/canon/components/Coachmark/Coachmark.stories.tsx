import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { Coachmark } from './Coachmark';
import { Button } from '../Button/Button';
import { Toggle } from '../Toggle/Toggle';
import { Inline, Stack, Surface, Text } from '../../primitives';

/**
 * "Do THIS first", pointed at the control that does it.
 *
 * Press **Connect with Claude** while MCP is off: the page dims, the switch
 * stays lit, and the callout points at it. Click the switch through the spot to
 * carry on; click anywhere else, press Escape or press the button to dismiss.
 */
const meta = {
  title: 'Components/Coachmark', component: Coachmark,
  parameters: { layout: 'fullscreen' },
  args: {
    open: false, anchor: { current: null }, title: '', description: '', actionLabel: '', onDismiss: () => {},
  },
} satisfies Meta<typeof Coachmark>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ startOpen = false, atBottom = false }: { startOpen?: boolean; atBottom?: boolean }) {
  const target = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  const [coach, setCoach] = useState(startOpen);
  return (
    <div className={atBottom ? 'flex min-h-screen flex-col justify-end p-10' : 'p-10'}>
      <Surface border="default" radius="xl" pad={10} className="max-w-integration-card">
        <Stack gap={8}>
          <Inline gap={6} align="start">
            <span ref={target} className="inline-flex">
              <Toggle checked={on} onCheckedChange={setOn} label="MCP Client Server" labelHidden />
            </span>
            <Stack gap={2}>
              <Text size="body" weight="semibold">MCP Client Server</Text>
              <Text size="body-sm" tone="secondary">
                Model Context Protocol (MCP) lets AI tools like Claude connect to your Zoho Books organization.
              </Text>
            </Stack>
          </Inline>
          <Inline gap={6} justify="between" align="center">
            <Text size="body">Connect with Claude Connector</Text>
            <Button onClick={() => (on ? undefined : setCoach(true))}>Connect with Claude</Button>
          </Inline>
        </Stack>
      </Surface>
      <Coachmark
        open={coach}
        anchor={target}
        title="Turn on MCP access first"
        description="Switch on MCP to let Claude connect to your Zoho Books organization. You'll choose what Claude can access next."
        actionLabel="Ok, got it"
        onDismiss={() => setCoach(false)}
        onTargetActivate={() => { setCoach(false); setOn(true); }}
      />
    </div>
  );
}

/** Press the button to raise it. */
export const Default: Story = { render: () => <Demo /> };

/** Open on load, to review the callout without the click. */
export const Open: Story = { render: () => <Demo startOpen /> };

/** Target near the bottom of the viewport — the callout flips ABOVE the spot and the nose follows. */
export const FlipsAbove: Story = { render: () => <Demo startOpen atBottom /> };

/** Dark — the scrim and the callout both follow the pane. */
export const Dark: Story = {
  render: () => <Demo startOpen />,
  decorators: [(Story) => <div data-theme="dark" className="min-h-screen bg-surface-canvas"><Story /></div>],
};
