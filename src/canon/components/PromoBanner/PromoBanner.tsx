import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * PROMO BANNER — "there is more you can do", at the end of a page.
 *
 * Built for the MCP Client tab's last block: the Zoho MCP mark, a rule, "Create
 * your own Zoho MCP Server", one line of why, and "Explore Zoho MCP ↗".
 *
 * ── NOT Banner ──────────────────────────────────────────────────────────────
 * `Banner` is FEEDBACK: one line saying what just happened, at the top of the
 * thing it happened to, with a role that announces it. This announces nothing
 * and reports nothing — it is an invitation, read in page order, and giving it
 * `role="status"` would make a screen reader interrupt with an advert.
 *
 * ── THE TINT ────────────────────────────────────────────────────────────────
 * `primary/subtle` with `primary/border`: the brand hue at its quietest, so the
 * block reads as part of the product rather than as a warning or a success.
 * Books draws a 90° blue gradient; one flat role is what survives the pane
 * switch and forced-colors, and the difference is a few levels of blue.
 */

export interface PromoBannerProps {
  /** A brand mark, on a plate. `<img>`, any size up to 24. */
  mark?: ReactNode;
  /**
   * An illustration in place of the mark — Books' 153 × 86 "Claude ⇄ Books"
   * tile. An `<img>` that fills the tile. Takes precedence over `mark`; the
   * rule between mark and text goes with the mark, because a picture already
   * separates itself.
   */
  art?: ReactNode;
  title: ReactNode;
  /** One line or a short paragraph. ReactNode so a phrase can be emphasised. */
  description: ReactNode;
  /** The action, or two — a secondary then a primary `Button`, as Books' home banner has. */
  action: ReactNode;
  /**
   * Renders a ✕ at the top-right corner, 24 square (2.5.8). Books' home
   * banners are all dismissible, and a promotion that cannot be closed is one
   * the user learns to stop reading.
   */
  onDismiss?: () => void;
  /** The ✕'s accessible name. Books' tooltip: "Close this banner". */
  dismissLabel?: string;
  /**
   * The ground.
   *   primary (default) — `primary/subtle`, one flat role.
   *   wash — Books' home banner: peach at the leading edge, the surface through
   *     the middle, ice at the trailing edge (`decoration/wash-peach`,
   *     `decoration/wash-ice`), edged in `decoration/wash-border`. Decorative
   *     only: the text sits over the near-white stretch of it and is measured
   *     against `surface/default`.
   *   lilac — Books' "Create your own Zoho MCP Server" (settings.scss
   *     `.mcp-create-banner-v2`): lavender to rose, a 56 white logo tile, a 44
   *     rule, the description in `promo/description`. A highlight in the title
   *     takes `promo/highlight`.
   */
  tone?: 'primary' | 'wash' | 'lilac';
  headingLevel?: 2 | 3;
  className?: string;
}

export function PromoBanner({
  mark, art, title, description, action, onDismiss, dismissLabel = 'Close this banner', tone = 'primary', headingLevel = 3,
  className,
}: PromoBannerProps) {
  return (
    <section className={cn(
      //  Books' measure: 15 all round (`space/8` is 16), a 16 gap.
      'relative box-border w-full flex flex-wrap items-center',
      tone === 'lilac' ? 'gap-8 ps-10 pe-12 py-10' : 'gap-8 p-8',
      'rounded-xl border border-solid',
      //  wash — Books' home banner exactly (Figma 1:5405): a #DBE3F7 edge, and
      //  #FEF4F1 → white at 35% → #F1F4FE left to right.
      tone === 'wash'
        ? cn('border-decoration-wash-border',
          'bg-linear-to-r from-decoration-wash-peach via-surface-default via-35% to-decoration-wash-ice')
        : tone === 'lilac'
          ? 'border-promo-border bg-linear-to-r from-promo-wash-start to-promo-wash-end'
          : 'border-primary-border bg-primary-subtle',
      //  Room for the ✕ so the actions never sit under it.
      onDismiss && 'pe-20',
      className,
    )}>
      {art ? (
        <span aria-hidden className={cn(
          'relative flex-none grid place-items-center overflow-hidden w-promo-art-w h-promo-art-h',
          //  The tile's own wash — Books' exact 116.49° #FED1BD → #F8F3FD →
          //  #B5D6F9 (home.scss:4586) — so the transparent PNG sits on a ground
          //  of its own.
          'rounded-lg border border-surface-default shadow-integration-card bg-banner-art',
        )}>
          {/*  Books' dot shimmer (home.scss:4593-4606): 2px peach dots on an 8px
               grid, BETWEEN the wash and the picture, revealed by a soft band
               that sweeps across every 6s. Reduced motion: all dots at 30%. */}
          <span className="absolute inset-0 shimmer-dots pointer-events-none" />
          <span className="relative grid place-items-center size-full">{art}</span>
        </span>
      ) : mark ? (
        <>
          {tone === 'lilac' ? (
            <>
              <span aria-hidden className="flex-none grid place-items-center size-promo-tile box-border rounded-xl bg-surface-default border border-solid border-promo-tile-border shadow-promo-tile">
                <span className="grid place-items-center w-promo-logo-w h-promo-logo-h">{mark}</span>
              </span>
              <span aria-hidden className="flex-none w-px h-promo-rule bg-promo-border" />
            </>
          ) : (
            <>
              <span aria-hidden className="flex-none grid place-items-center size-20 rounded-lg bg-surface-plate border border-border-divider">
                <span className="grid place-items-center size-icon-xl">{mark}</span>
              </span>
              <span aria-hidden className="flex-none self-stretch w-px bg-primary-border" />
            </>
          )}
        </>
      ) : null}
      <Stack gap={2} className="flex-1 min-w-0">
        {/*  Books: 16/24 semibold over 13/20. */}
        <Text as={`h${headingLevel}`} size="subheading" weight="semibold">{title}</Text>
        <Text size="body" tone={tone === 'lilac' ? 'inherit' : 'secondary'} className={tone === 'lilac' ? 'text-promo-description' : undefined}>{description}</Text>
      </Stack>
      <div className="flex-none flex items-center gap-5">{action}</div>
      {onDismiss ? (
        <Button
          icon="close"
          label={dismissLabel}
          emphasis="tertiary"
          size="sm"
          onClick={onDismiss}
          className="absolute top-4 end-4"
        />
      ) : null}
    </section>
  );
}
