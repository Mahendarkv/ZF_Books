import type { Meta, StoryObj } from '@storybook/react-vite';
import { FeatureBadge } from './FeatureBadge';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import { Inline, Stack, Surface, Text } from '../../primitives';

const meta = {
  title: 'Components/FeatureBadge', component: FeatureBadge,
  parameters: { layout: 'padded' },
  args: { children: 'New', icon: 'sparkle' },
} satisfies Meta<typeof FeatureBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

/** With its glyph, and without. Both are the badge; the label is what matters. */
export const Default: Story = {
  render: () => (
    <Inline gap={5} align="center">
      <FeatureBadge icon="sparkle">New</FeatureBadge>
      <FeatureBadge>New</FeatureBadge>
      <FeatureBadge icon="build">Beta</FeatureBadge>
      <FeatureBadge icon="learn">Early access</FeatureBadge>
    </Inline>
  ),
};

/**
 * NEXT TO WHAT IT IS NOT. A feature badge and a status badge on one line, which
 * is the comparison that decides whether they were right to stay separate.
 *
 *  - The status badges are pale tints and all fourteen are points in a RECORD's
 *    life. The feature badge inverts, because it is announcing something about
 *    the software and has to out-read a card of tinted panels.
 *  - Ask of each: could it sit in the other's place? "Overdue" beside a feature
 *    name says nothing; "New" in a status column describes the wrong subject.
 */
export const NotAStatusBadge: Story = {
  render: () => (
    <Stack gap={6}>
      <Inline gap={4} align="center" wrap>
        <FeatureBadge icon="sparkle">New</FeatureBadge>
        <StatusBadge status="draft">Draft</StatusBadge>
        <StatusBadge status="overdue">Overdue</StatusBadge>
        <StatusBadge status="approved">Approved</StatusBadge>
      </Inline>
      <Text size="body-sm" tone="tertiary">
        Same height, same radius — both use `chrome/badge` and `radius/sm`. Only the fill differs.
      </Text>
    </Stack>
  ),
};

/**
 * IN A CARD TITLE, which is the position it was drawn for. It follows the
 * heading rather than leading it: the feature's name is what the user is
 * scanning for, and a badge in front of it pushes every title out of alignment.
 */
export const InACardTitle: Story = {
  render: () => (
    <Stack gap={5}>
      <Surface tone="default" pad={10} radius="card" border="default" decoration="wash">
        <Stack gap={4}>
          <Inline gap={5} align="center" wrap>
            <Text size="subheading" weight="semibold">Set-up your Taxes to file your VAT</Text>
            <FeatureBadge icon="sparkle">New</FeatureBadge>
          </Inline>
          <Text tone="secondary">
            Configure your tax rates (GST/VAT) to ensure accurate calculations on
            transactions and compliance with regulations.
          </Text>
        </Stack>
      </Surface>
      <Text size="body-sm" tone="tertiary">
        The card also carries `Surface decoration="wash"` — the badge says new, the wash only suggests it.
      </Text>
    </Stack>
  ),
};

/**
 * TRUNCATION. `max-w-badge-max` is StatusBadge's 200px ceiling, reused. A label
 * long enough to need it is a label that should have been two words, and the
 * ellipsis is how that shows up in review rather than as a badge the width of
 * the card.
 */
export const Truncates: Story = {
  render: () => (
    <Inline gap={5} align="center">
      <FeatureBadge icon="sparkle">
        New in this release and quite a lot longer than any badge should ever be
      </FeatureBadge>
    </Inline>
  ),
};

/**
 * THE PANE IS THE TOOLBAR'S THEME SWITCH. `surface/inverse` and `text/inverse`
 * are one guaranteed pairing, so flipping to Dark inverts the pill and the label
 * together — near-black on Light, near-white on Dark, legible in both without a
 * second set of values.
 */
export const BothPanes: Story = {};
