import { cn } from '../../utils/cn';

/**
 * EMBED FRAME — a self-contained animation or page, framed at a fixed aspect.
 *
 * For media the canon does not draw: Books' animated Claude demos (served from
 * `public/demos/claude/`, zohobooks_web utils/mcp-claude-demo.js) picture
 * CLAUDE's interface in Claude's own colours, so they are an asset — like a
 * video — rather than something composed from canon parts. The frame owns the
 * size; the embedded page fills it and draws its own border.
 *
 * `title` is required: it is the frame's accessible name and should describe
 * what plays, the way Books gives each demo an "Animation: …" label.
 */

export interface EmbedFrameProps {
  src: string;
  /** What the embedded page shows — the frame's accessible name. */
  title: string;
  /** `demo` — the Claude demo's 572 × 318 canvas. */
  aspect?: 'demo';
  className?: string;
}

export function EmbedFrame({ src, title, aspect = 'demo', className }: EmbedFrameProps) {
  return (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      className={cn(
        'block w-full border-0 bg-transparent',
        aspect === 'demo' && 'aspect-demo',
        className,
      )}
    />
  );
}
