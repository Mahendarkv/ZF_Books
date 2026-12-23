import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from '../Button/Button';
import { CheckboxGroup } from '../CheckboxGroup/CheckboxGroup';
import { LinkedMarks } from '../LinkedMarks/LinkedMarks';
import { MarkCluster } from '../MarkCluster/MarkCluster';
import { Stack, Text } from '../../primitives';

/**
 * §2.14 — and the source is the only component in the whole file with **no
 * binding at all**: 36 solid paints, *100% literal hex*, plus four raw
 * gradients. Nothing about looking at it says so.
 */
const meta = {
  title: 'Components/Modal', component: Modal,
  parameters: { layout: 'centered' },
  args: { open: false, onRequestClose: () => {}, title: 'Modal', children: null },
} satisfies Meta<typeof Modal>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ long, footer = true }: { long?: boolean; footer?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap={6} align="center">
      <Button onClick={() => setOpen(true)}>Open the modal</Button>
      <Modal
        open={open} onRequestClose={() => setOpen(false)} title="Rearrange the Columns"
        primaryAction={footer ? { label: 'Save', onSelect: () => setOpen(false) } : undefined}
        secondaryAction={footer ? { label: 'Close', onSelect: () => setOpen(false) } : undefined}
      >
        <Stack gap={6} className="py-6 px-10">
          {Array.from({ length: long ? 40 : 3 }, (_, i) => (
            <Text key={i} tone="secondary">Line {i + 1} of the body.</Text>
          ))}
        </Stack>
      </Modal>
    </Stack>
  );
}

/**
 * **A NATIVE `<dialog>`, and that is the whole point.**
 *
 * **Press Escape.** It closes, and focus goes back to the button that opened it
 * — §2.14.8 calls focus management *"the single most-missed requirement in a
 * modal"*, and `showModal()` does both without a line of JavaScript. It also
 * makes everything behind it inert and puts the card in the **top layer**, which
 * no `z-index` anywhere can lose a fight with.
 *
 * **Tab around.** Focus never leaves the card. Not a hand-rolled trap — the
 * browser's.
 *
 * **Click the dim area.** It closes, because this dialog is dismissible. The
 * scrim is `::backdrop` painted with `overlay/scrim`, which §2.14.6 notes is the
 * **first role in the system with an alpha channel** — deliberately, because a
 * scrim has to dim what is behind it and so cannot alias an opaque primitive.
 */
export const Default: Story = { render: () => <Demo /> };

/**
 * **THE CARD HUGS; THE BODY SCROLLS.**
 *
 * §2.14.2: every variant in the source was **800 × 600 FIXED while its contents
 * hugged**. One carried roughly **260px of empty white** below its text, another
 * a **405px empty creative area**. Nothing overflowed and nothing errored — the
 * frame was simply bigger than the thing inside it, and had been since someone
 * drew the artboard.
 *
 * Forty lines here: the header and footer stay put and only the middle moves.
 */
export const LongBody: Story = { render: () => <Demo long /> };

/**
 * **NO FOOTER.** An announcement needs no action row, and §2.14's own `Got it`
 * is a caller's button rather than a built-in.
 *
 * Look at the card's edge while you are here: **one** radius, **one** border,
 * **one** shadow. The source had radii 16, 11 and 10, two borders and two
 * shadows for a single card, and the visible result was *"the line across the
 * middle of the top-aligned variant"* — a divider nobody designed, and which did
 * not appear in the other three.
 */
export const NoFooter: Story = { render: () => <Demo footer={false} /> };

/**
 * `intent: 'danger'` on the primary — the confirm step before something is
 * revoked. Settings > AI Integration asks this before MCP is switched off,
 * because every connected client loses access at once.
 */
function DangerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap={6} align="center">
      <Button onClick={() => setOpen(true)}>Disable MCP access</Button>
      <Modal
        open={open} onRequestClose={() => setOpen(false)} title="Disable MCP Access?" width="sm"
        primaryAction={{ label: 'Disable MCP Access', intent: 'danger', onSelect: () => setOpen(false) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setOpen(false) }}
      >
        <Stack gap={6} className="py-6 px-10">
          <Text size="body" tone="secondary">
            MCP clients will no longer be able to connect to your Zoho Books organization.
          </Text>
        </Stack>
      </Modal>
    </Stack>
  );
}
export const DangerPrimary: Story = { render: () => <DangerDemo /> };

/**
 * `variant="showcase"` with `heroTitle` — Books' "See What You Can Do" dialog
 * on Home: the hero carries the marks, the title and its subtitle; the body is
 * laid out edge to edge; the footer has a note on the left.
 */
function ShowcaseIdeasDemo() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>See What You Can Do</Button>
      <Modal
        open={open}
        variant="showcase"
        heroTitle
        width="xl"
        title="Discover What's Possible with"
        titleAccent="Claude"
        description="Connect Zoho Books to Claude and explore what you can do with simple, natural-language prompts."
        art={(
          <LinkedMarks
            start={{ src: '/illustrations/books/mcp/books-logo.svg', label: 'Zoho Books' }}
            end={{ src: '/illustrations/books/mcp/claude-icon.svg', label: 'Claude' }}
          />
        )}
        note={<Text size="body-sm" tone="tertiary">You control Claude's permissions. Get started with Claude's free plan.</Text>}
        onRequestClose={() => setOpen(false)}
        secondaryAction={{ label: 'Learn More', iconRight: 'external-link', onSelect: () => undefined }}
        primaryAction={{ label: 'Connect Now', onSelect: () => setOpen(false) }}
      >
        <Text size="body" className="block p-12">The body: VerticalTabs, in the app.</Text>
      </Modal>
    </>
  );
}
export const ShowcaseIdeas: Story = { render: () => <ShowcaseIdeasDemo /> };

/**
 * `variant="showcase"` without `heroTitle` — Books' "Enable MCP to Connect
 * Claude": the hero carries only the marks; the title opens the body, centred.
 */
function ShowcaseEnableDemo() {
  const [open, setOpen] = useState(true);
  const [v, setV] = useState(['read']);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Connect Now</Button>
      <Modal
        open={open}
        variant="showcase"
        width="xs"
        title="Enable MCP to Connect Claude"
        description="To connect Claude to Zoho Books, first enable MCP for this organization. MCP lets Claude work with your Zoho Books data. Choose what Claude can do."
        art={(
          <MarkCluster
            label="Claude, Zia and Cursor"
            marks={[
              { src: '/illustrations/books/mcp/hero-claude.svg' },
              { src: '/illustrations/books/mcp/hero-zia.svg' },
              { src: '/illustrations/books/mcp/hero-cursor.svg' },
            ]}
          />
        )}
        onRequestClose={() => setOpen(false)}
        secondaryAction={{ label: 'Cancel', onSelect: () => setOpen(false) }}
        primaryAction={{ label: 'Enable MCP', onSelect: () => setOpen(false) }}
      >
        <CheckboxGroup
          label="MCP Permissions"
          cards
          value={v}
          onChange={(next) => setV(next.includes('read') ? next : ['read', ...next])}
          options={[
            { value: 'read', label: 'Read', tag: 'Always on', description: "View your organization's transactions, contacts, and reports.", locked: true },
            { value: 'write', label: 'Create and Update', description: 'Create transactions, record payments, and update existing records.' },
            { value: 'delete', label: 'Delete', description: 'Delete records from your organization.' },
          ]}
        />
      </Modal>
    </>
  );
}
export const ShowcaseEnable: Story = { render: () => <ShowcaseEnableDemo /> };

/**
 * `variant="notice"` — Books' centred little popup (thank-you-popup.hbs): the
 * art on top, a 16 / 500 title, the message, the action centred, a red ✕.
 */
function NoticeDemo() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Submit Feedback</Button>
      <Modal
        open={open}
        variant="notice"
        width="sm"
        title="Thank you for your feedback!"
        icon={<img src="/illustrations/books/home/green-success-tick.svg" alt="" className="block size-full" />}
        onRequestClose={() => setOpen(false)}
        secondaryAction={{ label: 'Close', onSelect: () => setOpen(false) }}
      >
        It&apos;s great to know you love using Zoho Books.
      </Modal>
    </>
  );
}

export const Notice: Story = { render: () => <NoticeDemo /> };
