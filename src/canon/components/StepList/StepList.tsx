import type { ReactNode } from 'react';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * STEP LIST — instructions the reader follows in order, outside the product.
 *
 * "Log into Claude. Click Customize. Click Connectors." Not a `Wizard` and not a
 * `StepProgress`: those track the user's position in a flow the product runs.
 * This is a recipe the user carries to ANOTHER product, so nothing here is
 * current, done or clickable — it is an ordered list, and that is the markup.
 *
 * ── ONE AXIS: `marker` ──────────────────────────────────────────────────────
 *   number    a numbered disc per step. For short one-line steps the reader
 *             ticks off by position ("I'm on step 4"). Books' "How to Setup".
 *   timeline  a dot per step on a continuous rule. For steps with a TITLE and a
 *             body, where the rule carries the eye from one block to the next.
 *             Books' per-client set-up inside the MCP server details panel.
 *
 * The number is drawn, not left to `list-style`: a native marker sits outside
 * the box, ignores the type scale and cannot be centred on the first line. The
 * <ol> keeps its semantics either way — "list, 7 items" is announced from the
 * element, not from the glyph.
 */

export interface StepListItem {
  id: string;
  /** A short heading for the step. Optional — Books' Claude steps are one line each. */
  title?: ReactNode;
  /** The instruction. Inline emphasis is fine — `<Text as="strong" weight="semibold">`. */
  children?: ReactNode;
  /**
   * Anything that is not prose, under the instruction — a URL to copy, a code
   * sample. Separate from `children` because the instruction renders inside a
   * text element, and a field inside a paragraph is invalid markup.
   */
  content?: ReactNode;
}

export interface StepListProps {
  items: StepListItem[];
  /**
   * number   a 20 disc, for one-line steps.
   * timeline a dot on a continuous rule, for titled steps with a body — Books'
   *          server details (settings.scss `.mcp-details-step`): a 16 ring on
   *          `tile/blue-*` with a 4px blue centre, the rule 4 clear of each dot;
   *          each step rises into place.
   * decimal  "1." in the text's own ink, tall 26 lines — Books' "How to Setup"
   *          (`.mcp-setup-steps`, `.mcp-access-steps`).
   * list     the browser's own numbers, 12/26 in `text/tertiary` — Books'
   *          "How to Connect" (`.mcp-v2-how-steps`).
   */
  marker?: 'number' | 'timeline' | 'decimal' | 'list';
  /** Names the list when no heading directly above it does. */
  label?: string;
  className?: string;
}

export function StepList({ items, marker = 'number', label, className }: StepListProps) {
  if (marker === 'decimal' || marker === 'list') {
    const decimal = marker === 'decimal';
    return (
      <ol aria-label={label} className={cn(
        'm-0 leading-step',
        decimal ? 'ps-5 list-none text-body text-text-default' : 'ps-10 list-decimal text-body-sm text-text-tertiary',
        className,
      )}>
        {items.map((item, i) => (
          <li key={item.id} className={cn(decimal && 'relative ps-8')}>
            {decimal ? <span aria-hidden className="absolute start-0 tabular-nums">{i + 1}.</span> : null}
            {item.children}
            {item.content ? <div className="mt-3">{item.content}</div> : null}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol aria-label={label} className={cn('m-0 p-0 list-none', className)}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <li key={item.id} className={cn('flex gap-6', marker === 'timeline' && 'animate-step-in motion-reduce:animate-none')}>
            {marker === 'number' ? (
              //  A 20 disc on the 20 line box, so it centres on the first line of
              //  a body step by construction, not by a nudge that drifts.
              <span aria-hidden className="flex-none grid place-items-center size-10 rounded-full bg-surface-sunken">
                <Text as="span" size="caption" weight="semibold" tone="secondary" className="tabular-nums">
                  {i + 1}
                </Text>
              </span>
            ) : (
              //  The rail: a dot centred on the title's line, then the rule down
              //  to the next dot. The last step has no rule — a line running
              //  past the final dot reads as "there is more below".
              <span aria-hidden className="flex-none flex flex-col items-center w-8">
                <span className="relative grid flex-none place-items-center size-8 mt-1 box-border rounded-full border border-solid border-tile-blue-border bg-tile-blue-surface">
                  <span className="size-2 rounded-full bg-primary-selected" />
                </span>
                {last ? null : <span className="w-px flex-1 my-2 bg-border-default" />}
              </span>
            )}

            <Stack gap={1} className={cn('min-w-0 flex-1', marker === 'number' ? (!last && 'pb-6') : (!last && 'pb-10'))}>
              {item.title ? <Text size="body" weight="medium">{item.title}</Text> : null}
              {item.children ? (
                <Text size={item.title && marker !== 'timeline' ? 'body-sm' : 'body'} tone={item.title ? 'secondary' : 'default'}>
                  {item.children}
                </Text>
              ) : null}
              {item.content ? <div className="mt-5">{item.content}</div> : null}
            </Stack>
          </li>
        );
      })}
    </ol>
  );
}
