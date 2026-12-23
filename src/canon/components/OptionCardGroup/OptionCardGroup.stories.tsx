import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { OptionCardGroup, type OptionCardItem } from './OptionCardGroup';
import { Stack, Text } from '../../primitives';

const meta = {
  title: 'Components/OptionCardGroup', component: OptionCardGroup,
  parameters: { layout: 'padded' },
  args: { label: 'How would you like to add your bank?', options: [], value: '', onChange: () => {} },
} satisfies Meta<typeof OptionCardGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

const MODES: OptionCardItem[] = [
  {
    value: 'connect',
    title: 'Connect your bank',
    description: 'Securely link your bank or credit card to fetch transactions automatically.',
  },
  {
    value: 'manual',
    title: 'Add bank manually',
    description: 'Enter your bank or credit card details yourself and import statements later.',
    icon: 'bank',
  },
];

const BANKS: OptionCardItem[] = [
  'HSBC Bank - Personal (United Kingdom)',
  'Barclays Bank (United Kingdom)',
  'NatWest Bank (United Kingdom)',
  'Lloyds Bank (United Kingdom)',
  'Santander Bank Personal (United Kingdom)',
  'Wise (United Kingdom)',
  'Starling Bank (United Kingdom)',
].map((title) => ({ value: title, title, icon: 'bank' as const }));

/** `stacked` — the layout that carries a description. */
export const Stacked: Story = {
  render: () => {
    const [value, setValue] = useState('connect');
    return (
      <Stack gap={6} className="max-w-rail">
        <OptionCardGroup
          label="How would you like to add your bank?"
          options={MODES}
          value={value}
          onChange={setValue}
        />
        <Text size="body-sm" tone="tertiary">Selected: {value}</Text>
      </Stack>
    );
  },
};

/** `columns` — a binary choice whose descriptions remain visible. */
export const Columns: Story = {
  render: () => {
    const [value, setValue] = useState('connect');
    return (
      <OptionCardGroup
        label="How would you like to add your bank?"
        options={MODES}
        value={value}
        onChange={setValue}
        layout="columns"
      />
    );
  },
};

/**
 * `grid` — the tile picker. Seven options the user SCANS rather than reads, so
 * the description is dropped and the glyph does the recognising.
 */
export const Grid: Story = {
  render: () => {
    const [value, setValue] = useState(BANKS[0].value);
    return (
      <Stack gap={6}>
        <OptionCardGroup
          label="Choose your bank"
          options={BANKS}
          value={value}
          onChange={setValue}
          layout="grid"
        />
        <Text size="body-sm" tone="tertiary">Selected: {value}</Text>
      </Stack>
    );
  },
};

/**
 * IT IS A RADIO GROUP, which is the whole claim and the thing a screenshot
 * cannot show. Check all four by keyboard:
 *
 *  - Tab reaches the group ONCE and lands on the selected card, not on each of
 *    the seven in turn;
 *  - the arrow keys move between cards AND change the selection;
 *  - the focus ring is on the CARD, via `focus-within` — the input itself is
 *    `sr-only`, and a ring on a visually-hidden 1px box is invisible;
 *  - a screen reader announces the legend as the question and "3 of 7".
 *
 * `sr-only` and not `hidden`: `display:none` removes the input from the tab
 * order and from the arrow-key group, which would leave a grid of cards that
 * only a mouse can operate.
 */
export const IsARealRadioGroup: Story = {
  render: () => {
    const [value, setValue] = useState('connect');
    return (
      <Stack gap={6} className="max-w-rail">
        <OptionCardGroup label="Tab in, then press an arrow key" options={MODES} value={value} onChange={setValue} />
        <Text size="body-sm" tone="tertiary">
          One tab stop for the group; arrows move and select. Selected: {value}
        </Text>
      </Stack>
    );
  },
};

/** Disabled — the whole group, and one option inside an enabled group. */
export const Disabled: Story = {
  render: () => (
    <Stack gap={10} className="max-w-rail">
      <OptionCardGroup label="The whole group" options={MODES} value="connect" onChange={() => {}} disabled />
      <OptionCardGroup
        label="One option only"
        options={[MODES[0], { ...MODES[1], disabled: true }]}
        value="connect"
        onChange={() => {}}
      />
    </Stack>
  ),
};

/**
 * EMPTY. A tile grid behind a search field reaches zero results, and a grid
 * that silently renders nothing reads as a broken panel. `empty` is rendered in
 * place of the options so the caller says what happened.
 */
export const Empty: Story = {
  render: () => (
    <OptionCardGroup
      label="Choose your bank"
      options={[]}
      value=""
      onChange={() => {}}
      layout="grid"
      empty={<Text tone="secondary">No bank matches that name.</Text>}
    />
  ),
};

/** Selected is the BORDER plus a check, never fill alone — flip the pane and both hold. */
export const BothPanes: Story = {
  render: () => {
    const [value, setValue] = useState('manual');
    return <OptionCardGroup label="Both panes" options={MODES} value={value} onChange={setValue} className="max-w-rail" />;
  },
};

/** `appearance="radio"` — Books' deploy-preference options: a visible radio, the
 *  title and its description, the chosen card ringed in #084298. */
export const RadioAppearance: Story = {
  render: () => {
    const [value, setValue] = useState('digitalemployee');
    return (
      <Stack gap={6} className="max-w-modal-lg">
        <OptionCardGroup
          label="Choose a Deploy preference for your Agents."
          appearance="radio"
          options={[
            { value: 'digitalemployee', title: 'Digital Employee Deployment', description: 'The agent gets its own dedicated "robot user" account (Digital User).' },
            { value: 'useroauth', title: 'OAuth Token Deployment', description: 'The agent is authorized once by whoever deploys it (via OAuth consent flow).' },
          ]}
          value={value}
          onChange={setValue}
        />
      </Stack>
    );
  },
};
