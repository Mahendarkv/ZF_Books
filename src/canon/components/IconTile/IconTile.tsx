import { Icon } from '../../icons';
import type { IconName } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * ICON TILE — a product or server mark on a small rounded tile. Books' MCP
 * tiles (zohobooks_web settings.scss `.mcp-icon-tile*`, `.mcp-access-claude-logo`,
 * `.mcp-details-icon*`):
 *
 *   tone  plain — white, a `border/default` edge (the Claude logo).
 *         blue | orange | green | purple — the hue's 200 step under its 500
 *         edge, with a soft lift (a Zoho MCP server).
 *   fill  `tint` (default) fills with the hue; `white` keeps the tile white and
 *         tints only the edge (the server details panel).
 *   size  md 40 (the access card, the details panel) | lg 48.
 *
 * The mark is an image (a product's own colours) or a roster glyph. It is
 * decorative: name the thing in the text beside it.
 */
export type IconTileTone = 'plain' | 'blue' | 'orange' | 'green' | 'purple';

const tint: Record<Exclude<IconTileTone, 'plain'>, { surface: string; border: string }> = {
  blue: { surface: 'bg-tile-blue-surface', border: 'border-tile-blue-border' },
  orange: { surface: 'bg-tile-orange-surface', border: 'border-tile-orange-border' },
  green: { surface: 'bg-tile-green-surface', border: 'border-tile-green-border' },
  purple: { surface: 'bg-tile-purple-surface', border: 'border-tile-purple-border' },
};

const markSize = { sm: 'size-icon-md', md: 'size-tile-mark', lg: 'size-feature-mark' } as const;

export interface IconTileProps {
  /** An image URL for the mark. */
  src?: string;
  /** Or a roster glyph. */
  icon?: IconName;
  tone?: IconTileTone;
  fill?: 'tint' | 'white';
  size?: 'md' | 'lg';
  /** The mark: sm 16, md 18, lg 22. */
  mark?: keyof typeof markSize;
  className?: string;
}

export function IconTile({
  src, icon, tone = 'plain', fill = 'tint', size = 'lg', mark = 'sm', className,
}: IconTileProps) {
  const t = tone === 'plain' ? null : tint[tone];
  return (
    <span aria-hidden className={cn(
      'grid flex-none place-items-center box-border rounded-lg border border-solid',
      size === 'lg' ? 'size-icon-tile' : 'size-20',
      t ? cn(t.border, fill === 'tint' ? cn(t.surface, 'shadow-icon-tile') : 'bg-surface-default')
        : 'bg-surface-default border-border-default',
      className,
    )}>
      {src ? <img src={src} alt="" draggable={false} className={cn(markSize[mark], 'object-contain')} />
        : icon ? <Icon name={icon} size="md" tone="inherit" /> : null}
    </span>
  );
}
