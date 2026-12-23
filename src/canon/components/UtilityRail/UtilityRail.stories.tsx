import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { UtilityRail, UtilityRailTile } from './UtilityRail';
import type { UtilityRailEntry } from './UtilityRail';

/**
 * Books' right-hand tool rail (cannon-2.0 Figma node 6:2) — a vertical
 * toolbar; arrow keys, Home and End move between tiles. The round chevron at
 * its foot hides it and brings it back.
 */
const meta = {
  title: 'Components/UtilityRail', component: UtilityRail,
  parameters: { layout: 'fullscreen' },
  args: { entries: [] },
} satisfies Meta<typeof UtilityRail>;
export default meta;
type Story = StoryObj<typeof meta>;

const ART = '/illustrations/books/rail';

/** Books' rail exactly: its colour art, its order, its i18n labels. */
const BOOKS_RAIL: UtilityRailEntry[] = [
  { id: 'helper', label: 'Instant Helper', image: `${ART}/helper.svg` },
  { id: 'zia', label: 'Ask Zia', image: `${ART}/ask-zia.svg` },
  { id: 'cocreate', label: 'CoCreate Agent', image: `${ART}/cocreate.svg` },
  { id: 'agent', label: 'Claude Agent', image: `${ART}/agent.svg` },
  { id: 'announcements', label: 'Announcements', image: `${ART}/announcements.svg` },
  { id: 'webinars', label: 'Webinars', image: `${ART}/webinars.svg` },
  { separator: true },
  { id: 'chat', label: 'Contextual Chat', image: `${ART}/chat.svg` },
  { separator: true },
  { id: 'notebook', label: 'Zoho Notebook', image: `${ART}/notebook.svg` },
  { id: 'widgets', label: 'All Sidebar Widgets', image: `${ART}/widgets.svg` },
];

/** The same rail from roster glyphs, for a product without Books' art. */
const GLYPH_RAIL: UtilityRailEntry[] = [
  { id: 'help', label: 'Help', icon: 'info', emphasis: 'help' },
  { id: 'zia', label: 'Ask Zia', icon: 'sparkle' },
  { id: 'announcements', label: 'Announcements', icon: 'bell', badge: 3 },
  { id: 'webinars', label: 'Webinars', icon: 'play' },
  { separator: true },
  { id: 'chat', label: 'Chat', icon: 'users' },
  { separator: true },
  { id: 'notes', label: 'Notebook', icon: 'documents' },
];

function Live({ entries, startCollapsed = false }: { entries: UtilityRailEntry[]; startCollapsed?: boolean }) {
  const [sel, setSel] = useState<string | undefined>();
  const [collapsed, setCollapsed] = useState(startCollapsed);
  return (
    //  776 tall, the rail's height between Books' top bar and its chat strip.
    <div className="flex h-dvh justify-end bg-surface-default">
      <UtilityRail
        entries={entries}
        selectedId={sel}
        onSelect={(id) => setSel((s) => (s === id ? undefined : id))}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
      />
    </div>
  );
}

export const Books: Story = { render: () => <Live entries={BOOKS_RAIL} /> };

/** Hidden: only the chevron is left, floating over the page edge. */
export const Collapsed: Story = { render: () => <Live entries={BOOKS_RAIL} startCollapsed /> };

export const RosterGlyphs: Story = { render: () => <Live entries={GLYPH_RAIL} /> };

/** The tile on its own: rest, open, a count, and a roster glyph. */
export const Tiles: Story = {
  render: () => (
    <div className="flex items-center gap-8 p-10 bg-chrome-surface">
      <UtilityRailTile label="Ask Zia" image={`${ART}/ask-zia.svg`} />
      <UtilityRailTile label="Announcements" image={`${ART}/announcements.svg`} selected />
      <UtilityRailTile label="Contextual Chat" image={`${ART}/chat.svg`} badge={2} />
      <UtilityRailTile label="Help" icon="info" emphasis="help" />
      <UtilityRailTile label="Webinars" icon="play" />
    </div>
  ),
};

export const Dark: Story = {
  render: () => <Live entries={BOOKS_RAIL} />,
  decorators: [(Story) => <div data-theme="dark" className="bg-surface-canvas"><Story /></div>],
};
