import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeSelection } from './ThemeSelection';
import type { AccentColor, PaneAppearance } from './ThemeSelection';

/** Books' Branding → Appearance and Accent Color. */
const meta = {
  title: 'Components/ThemeSelection', component: ThemeSelection,
  parameters: { layout: 'padded' },
  args: { appearance: 'dark', onAppearanceChange: () => undefined, accent: 'blue', onAccentChange: () => undefined },
} satisfies Meta<typeof ThemeSelection>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [appearance, setAppearance] = useState<PaneAppearance>('dark');
  const [accent, setAccent] = useState<AccentColor>('blue');
  return (
    <ThemeSelection appearance={appearance} onAppearanceChange={setAppearance} accent={accent} onAccentChange={setAccent}
      note={<>Note: These preferences will be applied across Zoho Finance apps, including the customer and vendor portals.</>} />
  );
}

export const Interactive: Story = { render: () => <Demo /> };
