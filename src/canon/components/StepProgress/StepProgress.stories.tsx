import type { Meta, StoryObj } from '@storybook/react-vite';
import { StepProgress } from './StepProgress';
import { Inline, Stack, Surface, Text } from '../../primitives';

const meta = {
  title: 'Components/StepProgress', component: StepProgress,
  parameters: { layout: 'padded' },
  args: { value: 1, total: 5, label: 'Zoho Books setup' },
} satisfies Meta<typeof StepProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Every state of a five-step set, from untouched to finished. */
export const EveryCount: Story = {
  render: () => (
    <Stack gap={6}>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <Inline key={n} gap={5} align="center">
          <StepProgress value={n} total={5} label="Zoho Books setup" />
          <Text size="body-sm" tone="secondary">{n}/5 Completed</Text>
        </Inline>
      ))}
    </Stack>
  ),
};

/**
 * THE COUNT IS THE CONTENT. Three, five and eight steps are three different
 * shapes, and a reader can count them without reading the number beside them —
 * which is the reason the design draws segments instead of a bar.
 */
export const AnyTotal: Story = {
  render: () => (
    <Stack gap={6}>
      {[3, 5, 8, 12].map((t) => (
        <Inline key={t} gap={5} align="center">
          <StepProgress value={Math.ceil(t / 3)} total={t} label={`A ${t}-step flow`} />
          <Text size="body-sm" tone="secondary">{Math.ceil(t / 3)}/{t}</Text>
        </Inline>
      ))}
    </Stack>
  ),
};

/**
 * THE CLAMP. A caller that counts wrong should not paint outside the set. 9 of 5
 * fills five, -3 fills none, and a total of 0 draws one empty segment rather
 * than an empty element that reads as a layout fault.
 */
export const OutOfRange: Story = {
  render: () => (
    <Stack gap={6}>
      <Inline gap={5} align="center">
        <StepProgress value={9} total={5} label="Over" />
        <Text size="body-sm" tone="secondary">value=9 of 5 — fills five, not nine</Text>
      </Inline>
      <Inline gap={5} align="center">
        <StepProgress value={-3} total={5} label="Under" />
        <Text size="body-sm" tone="secondary">value=-3 — fills none</Text>
      </Inline>
      <Inline gap={5} align="center">
        <StepProgress value={2} total={0} label="Empty" />
        <Text size="body-sm" tone="secondary">total=0 — one segment, a visible caller bug</Text>
      </Inline>
      <Inline gap={5} align="center">
        <StepProgress value={2.7} total={5.2} label="Fractional" />
        <Text size="body-sm" tone="secondary">2.7 of 5.2 — truncated to 2 of 5</Text>
      </Inline>
    </Stack>
  ),
};

/**
 * IN THE PILL it was drawn for — the get-started header. The count sits beside
 * the segments because colour is never the only signal, and in `forced-colors`
 * the two fills flatten to one box: the label is what survives.
 */
export const InAPill: Story = {
  render: () => (
    <Inline justify="center">
      <Surface tone="default" pad={4} radius="full" border="default" elevation="raised">
        <Inline gap={5} align="center">
          <StepProgress value={1} total={5} label="Zoho Books setup" />
          <Text size="body-sm" weight="medium" tone="secondary">1/5 Completed</Text>
        </Inline>
      </Surface>
    </Inline>
  ),
};

/**
 * BOTH FILLS ARE ROLES, so the pane is the toolbar's Theme switch and nothing
 * else — there is no per-story decorator and no second set of colours. Flip it
 * to Dark: `success/default` and `surface/sunken` both move, and the done and
 * remaining segments stay distinguishable from each other.
 */
export const Default: Story = {};
