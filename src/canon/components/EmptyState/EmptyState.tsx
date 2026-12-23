import type { ReactNode } from 'react';
import { Icon } from '../../icons';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * EMPTY STATE — what this place is FOR, before there is anything in it.
 *
 * Centred, on a measure, ending in the one action that fills it. Built for
 * Settings > AI Integration > MCP Client while MCP is off: the brand marks of
 * what will connect, the pitch, three benefits, and "Enable MCP Connection".
 *
 * ── THE MARKS ARE BRAND MARKS ON PLATES ─────────────────────────────────────
 * Same contract as `IntegrationCard`: third-party marks carry their own colour,
 * so each sits on `surface/plate`, the one surface role that does not flip with
 * the pane. A plate that darkened would put a near-black mark on near-black.
 *
 * ── THE CHECKLIST IS A LIST ─────────────────────────────────────────────────
 * A real <ul>, left-aligned inside the centred column: centred lines of uneven
 * length with a tick in front of each make every tick a different distance
 * from the text, and the column of ticks is what makes it scannable.
 */

export interface EmptyStateProps {
  /** Brand marks shown above the title, each on a plate. An `<img>` at 40×40. */
  marks?: ReactNode[];
  /** An illustration in place of the marks — Books' MCP agent logos (`MarkCluster`). */
  art?: ReactNode;
  /**
   * ticks (default) — a column of green ticks.
   * panel — Books' MCP empty state (settings.scss `.mcp-v3-benefits`): the lines
   *   on a tinted 465 panel, each after `checkMark` (an 18 image — Books' blue
   *   check badge), 20 below the description; the action 25 below that.
   */
  checklistStyle?: 'ticks' | 'panel';
  checkMark?: string;
  title: string;
  description?: ReactNode;
  /** Short benefit lines, each with a tick. Three is the right number. */
  checklist?: string[];
  /** The one action — usually a primary `Button`. */
  action?: ReactNode;
  /** The heading level of the title. 2 by default: it heads its tab panel. */
  headingLevel?: 2 | 3;
  className?: string;
}

export function EmptyState({
  marks, art, title, description, checklist, checklistStyle = 'ticks', checkMark, action, headingLevel = 2, className,
}: EmptyStateProps) {
  if (checklistStyle === 'panel') {
    return (
      <div className={cn('flex flex-col items-center text-center', className)}>
        {art}
        <Text as={`h${headingLevel}`} size="title" weight="semibold" className="mt-10 mb-2">{title}</Text>
        {description ? <Text size="body-lg" tone="secondary" className="max-w-empty-copy">{description}</Text> : null}
        {checklist?.length ? (
          <ul className="m-0 mt-8 list-none text-start flex flex-col gap-4 w-empty-panel max-w-full box-border ps-6 pe-8 pt-6 pb-8 rounded-xl bg-tile-blue-surface">
            {checklist.map((line) => (
              <li key={line} className="flex items-center gap-5">
                {checkMark ? <img src={checkMark} alt="" className="flex-none size-tile-mark" draggable={false} />
                  : <Icon name="check-circle" size="md" tone="success" className="flex-none" />}
                <Text as="span" size="body">{line}</Text>
              </li>
            ))}
          </ul>
        ) : null}
        {action ? <div className="mt-12">{action}</div> : null}
      </div>
    );
  }
  return (
    <Stack gap={8} align="center" className={cn('mx-auto max-w-empty-state text-center', className)}>
      {art}
      {marks?.length ? (
        <div aria-hidden className="flex items-center justify-center gap-6">
          {marks.map((m, i) => (
            <span key={i} className={cn(
              'grid place-items-center size-integration-plate',
              'rounded-card border border-border-divider bg-surface-plate shadow-integration-card',
            )}>
              <span className="grid place-items-center size-integration-mark">{m}</span>
            </span>
          ))}
        </div>
      ) : null}

      <Stack gap={4} align="center">
        <Text as={`h${headingLevel}`} size="title" weight="semibold">{title}</Text>
        {description ? <Text size="body" tone="secondary">{description}</Text> : null}
      </Stack>

      {checklist?.length ? (
        <ul className="m-0 p-0 list-none text-start flex flex-col gap-4">
          {checklist.map((line) => (
            <li key={line} className="flex items-center gap-4">
              <Icon name="check-circle" size="md" tone="success" className="flex-none" />
              <Text as="span" size="body">{line}</Text>
            </li>
          ))}
        </ul>
      ) : null}

      {action ? <div>{action}</div> : null}
    </Stack>
  );
}
