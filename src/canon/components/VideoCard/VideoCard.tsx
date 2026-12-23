import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Icon } from '../../icons';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * VIDEO CARD — a short tutorial: a thumbnail that plays it, and what it shows.
 *
 * Built for the MCP Client tab's "Video tutorials" — "Connect via Claude
 * Connector, 3:24" — where Books draws a 104 × 64 thumbnail of the two products
 * being joined, a play disc, and the running time.
 *
 * ── THE THUMBNAIL IS THE BUTTON ─────────────────────────────────────────────
 * One control that plays, named "Play video: <title>". The play disc and the
 * duration are drawn on it and are `aria-hidden`: the duration is read from
 * the visible text under the title instead, so it is announced once.
 *
 * ── `marks`, NOT A SCREENSHOT ───────────────────────────────────────────────
 * The thumbnail shows the brand marks of what the video joins, with a `+`
 * between them — Claude + Books — rather than a frame grab. A frame grab goes
 * stale with every UI change in the video's subject; two marks do not.
 */

export interface VideoCardProps {
  title: string;
  description: string;
  /** Running time as read aloud and as drawn — "3:24". */
  duration: string;
  /** Brand marks for the thumbnail, joined by a `+`. `<img>`s, any size. */
  marks?: ReactNode[];
  onPlay: () => void;
  /** A secondary link under the description — "Learn more" to a help page. */
  link?: { label: string; onClick: () => void; external?: boolean };
  /**
   * The thumbnail's ground. `plate` (default) — the marks on a white plate.
   * `claude` | `mcp` — Books' MCP tutorials (settings.scss `.mcp-v2-thumb-*`):
   * a 104 x 64 thumbnail washed peach to pink, or lavender to iris, the marks
   * on 28 white tiles with a 25 play disc.
   */
  theme?: 'plate' | 'claude' | 'mcp';
  headingLevel?: 3 | 4;
  className?: string;
}

export function VideoCard({
  title, description, duration, marks, onPlay, link, theme = 'plate', headingLevel = 4, className,
}: VideoCardProps) {
  const books = theme !== 'plate';
  return (
    <div className={cn('flex items-center min-w-0', books ? 'gap-6' : 'gap-8', className)}>
      <button
        type="button"
        onClick={onPlay}
        aria-label={`Play video: ${title}`}
        //  PINNED LIGHT. The thumbnail is a picture of two brand marks on a
        //  plate, and the plate does not flip with the pane — so neither may
        //  anything drawn on it. Unpinned, Dark turns `surface/inverse` light
        //  and the play disc vanishes into the plate. The theme attribute works
        //  on any element, which is the reason it is attribute-only.
        data-theme="light"
        className={cn(
          'group relative flex-none overflow-hidden p-0 cursor-pointer',
          books
            ? cn('w-thumb-w h-thumb-h rounded-sm border-0 bg-linear-to-r',
              theme === 'claude' ? 'from-thumb-claude-start to-thumb-claude-end' : 'from-thumb-mcp-start to-thumb-mcp-end')
            : 'w-video-thumb-w h-video-thumb-h rounded-md border border-border-divider bg-surface-plate',
          //  The canon's focus pattern (Tabs): an outline, keyboard only, so a click
          //  that plays the video does not leave a ring behind.
          'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        {marks?.length ? (
          <span aria-hidden className={cn('absolute inset-0 flex items-center justify-center', books ? 'gap-3' : 'gap-2')}>
            {marks.map((m, i) => (
              <span key={i} className="contents">
                {i > 0 ? <Icon name="plus" size={books ? 'caret' : 'xs'} tone="muted" /> : null}
                <span className={cn('grid place-items-center rounded-md bg-surface-default',
                  books ? 'size-thumb-tile shadow-thumb-tile' : 'size-12 border border-border-divider')}>
                  <span className={cn('grid place-items-center', books ? 'size-thumb-mark' : 'size-icon-md')}>{m}</span>
                </span>
              </span>
            ))}
          </span>
        ) : null}

        {/*  Books' play disc: 24, centred, translucent over the marks so the
             thumbnail still reads as "Claude + Books" under it. `surface/inverse`
             at 70% — dark in the pinned Light pane above — with `icon/inverse`. */}
        <span aria-hidden className="absolute inset-0 grid place-items-center">
          <span className={cn(
            'grid place-items-center rounded-full bg-surface-inverse/70',
            books ? 'size-thumb-play box-border border border-solid border-surface-default/90' : 'size-12',
            //  Always drawn — it is what says "this is a video" — and it grows a
            //  step on hover so the whole thumbnail reads as the control.
            'transition-transform motion-reduce:transition-none group-hover:scale-110',
          )}>
            <Icon name="play" size={books ? 'caret' : 'xs'} tone="inverse" />
          </span>
        </span>

        <span aria-hidden className="absolute end-2 bottom-2 rounded-sm bg-surface-inverse px-2">
          <Text as="span" size="caption" weight="medium" tone="inverse" className="tabular-nums">
            {duration}
          </Text>
        </span>
      </button>

      <Stack gap={2} className="min-w-0">
        <Text as={`h${headingLevel}`} size="body" weight="medium">{title}</Text>
        <Text size="body-sm" tone="tertiary">{description}</Text>
        {link ? (
          <div>
            <Button
              emphasis="tertiary"
              size="sm"
              iconRight={link.external ? 'external-link' : undefined}
              onClick={link.onClick}
            >
              {link.label}
            </Button>
          </div>
        ) : null}
      </Stack>
    </div>
  );
}
