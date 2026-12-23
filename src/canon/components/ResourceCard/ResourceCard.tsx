import { Children } from 'react';
import type { ReactNode } from 'react';
import type { IconName } from '../../icons';
import { IconTile } from '../IconTile/IconTile';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * RESOURCE CARD — one thing you can add, in a grid of its peers.
 *
 * Built for the MCP Client tab's Zoho MCP servers — "Books Financial Overview",
 * "Books Transactions & Creation" — each an icon tile, a name, two lines of
 * what it does, and its actions (Install ▾, View more). Exports ResourceCard
 * and ResourceCardGrid, composed rather than configured, like Accordion.
 *
 * ── NOT IntegrationCard ─────────────────────────────────────────────────────
 * IntegrationCard is a ROW: one provider, stacked one per line, the action on
 * the far edge. This is a TILE: read across a grid, the actions under the text.
 * Three servers in IntegrationCard rows would be three 900-wide strips holding
 * two lines each; Books draws them three across for that reason.
 *
 * ── THE TONE IS CATEGORICAL ─────────────────────────────────────────────────
 * The tile's tint tells servers apart; it says nothing about state. So it
 * borrows the AVATAR tint pairs — `avatar/<hue>-surface` with
 * `avatar/<hue>-text` — which exist for exactly that job (a hashed, meaningless
 * hue per person), are defined in both panes, and were contrast-checked as a
 * pair. `success` green or `danger` red here would read as "healthy" and
 * "broken". If a second consumer appears, this is the cue to name a
 * `category/*` role in zf-colours.md rather than borrow twice.
 */

export type ResourceCardTone = 'blue' | 'green' | 'orange' | 'purple';

export interface ResourceCardProps {
  /** A roster glyph, or `{ src }` — Books' server marks carry their own colour. */
  icon: IconName | { src: string };
  /** The tile's hue: Books' `.mcp-icon-tile-*`, the 200 step under a 500 edge. */
  tone?: ResourceCardTone;
  title: string;
  description: string;
  /** Under the text, start-aligned: a primary (Install ▾) then a link (View more). */
  actions?: ReactNode;
  headingLevel?: 3 | 4;
  className?: string;
}

export function ResourceCard({
  icon, tone = 'blue', title, description, actions, headingLevel = 4, className,
}: ResourceCardProps) {
  return (
    //  Books' server card (settings.scss `.mcp-server-card`): 16 padding and
    //  gap, radius 12, a `border/divider` edge and no lift.
    <div className={cn(
      'box-border h-full flex flex-col gap-8 p-8',
      'rounded-xl border border-solid border-border-divider bg-surface-default',
      className,
    )}>
      {typeof icon === 'string'
        ? <IconTile icon={icon} tone={tone} />
        : <IconTile src={icon.src} tone={tone} />}
      {/*  `flex-1` so the actions sit on one line across a row of cards whose
           descriptions wrap to different lengths. */}
      <Stack gap={2} className="flex-1 min-w-0">
        <Text as={`h${headingLevel}`} size="body-lg" weight="medium">{title}</Text>
        <Text size="body-sm" tone="secondary">{description}</Text>
      </Stack>
      {actions ? <div className="flex flex-wrap items-center gap-10">{actions}</div> : null}
    </div>
  );
}

export interface ResourceCardGridProps {
  /** `ResourceCard`s. Each is wrapped in an <li>; the grid is a list. */
  children: ReactNode;
  /** Names the list when no heading directly above it does. */
  label?: string;
  className?: string;
}

/**
 * The grid: a <ul>, because "list, 4 items" is what a screen reader should hear
 * first. `auto-fill` with a 240 floor — three across the 900 MCP column, two
 * then one as it narrows. Tracks stretch, and every card is `h-full`, so a row
 * of cards is one height.
 */
export function ResourceCardGrid({ children, label, className }: ResourceCardGridProps) {
  return (
    <ul aria-label={label} className={cn('m-0 p-0 list-none grid grid-cols-resource-cards gap-10', className)}>
      {Children.map(children, (child) => (child ? <li className="min-w-0">{child}</li> : null))}
    </ul>
  );
}
