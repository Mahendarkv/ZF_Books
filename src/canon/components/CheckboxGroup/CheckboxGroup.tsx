import { useId } from 'react';
import { Checkbox } from '../Checkbox/Checkbox';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * CHECKBOX GROUP — several independent yes/no answers to ONE question.
 *
 * `RadioGroup`'s sibling, and built on the same reasoning: the `<legend>` is the
 * QUESTION and each label an ANSWER. Without the fieldset a screen reader says
 * "Delete, checkbox, not checked" and never says what Delete is permission FOR.
 *
 * Built for Settings > AI Integration, where enabling MCP asks which operations
 * a connected AI client may perform — Read (locked on), Create and Update,
 * Delete. Nothing about it is MCP-specific.
 *
 * ── THE VALUE IS ORDERED BY THE OPTIONS, NOT BY THE CLICKS ──────────────────
 * `onChange` hands back the options' own order whatever order they were ticked
 * in, so two code paths that reach the same set produce the same array and a
 * naive `===` on a joined string cannot report a change that did not happen.
 *
 * ── `framed` ────────────────────────────────────────────────────────────────
 * Books draws the permission list as one bordered list with a rule between
 * rows, because each option carries a description and three stacked
 * descriptions with only whitespace between them read as one paragraph. It is
 * a prop rather than a second component because the semantics do not change —
 * only whether the rows share a frame.
 */

export interface CheckboxGroupOption {
  value: string;
  label: string;
  description?: string;
  /** A short qualifier after the label — "Always on". See `Checkbox.tag`. */
  tag?: string;
  disabled?: boolean;
  /** On and unchangeable, but legible — see `Checkbox.locked`. */
  locked?: boolean;
}

export interface CheckboxGroupProps {
  /** The question. Rendered as the `<legend>`. */
  label: string;
  options: CheckboxGroupOption[];
  /** The ticked values. Order is ignored on the way in. */
  value: string[];
  /** The ticked values, in the options' order. */
  onChange: (next: string[]) => void;
  /** One bordered list with a rule between rows. For options with descriptions. */
  framed?: boolean;
  /**
   * Each option its own bordered card, 8 apart; a ticked card tints and its
   * border turns blue. Books' "Enable MCP to Connect Claude" dialog on Home
   * (home.scss `.mcp-enable-confirm-option`). Wins over `framed`.
   */
  cards?: boolean;
  /** Hide the legend visually — only when a heading beside the group already asks it. */
  hideLabel?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function CheckboxGroup({
  label, options, value, onChange, framed: framedProp, cards, hideLabel, disabled, name, className,
}: CheckboxGroupProps) {
  const framed = framedProp && !cards;
  const uid = useId();
  const groupName = name ?? uid;
  const on = new Set(value);

  const toggle = (v: string, ticked: boolean) => {
    const next = new Set(on);
    if (ticked) next.add(v); else next.delete(v);
    onChange(options.map((o) => o.value).filter((x) => next.has(x)));
  };

  return (
    <fieldset className={cn('border-0 p-0 m-0 min-w-0', className)} disabled={disabled}>
      <legend className={cn('p-0', hideLabel && 'sr-only')}>
        {/*  Books' permission lists head themselves small and grey (12/16
             semibold, settings.scss `.mcp-access-modal-legend`). */}
        <Text as="span" size={framed || cards ? 'body-sm' : 'body'} weight={framed || cards ? 'semibold' : 'medium'}
          tone={disabled ? 'disabled' : framed || cards ? 'tertiary' : 'default'}>
          {label}
        </Text>
      </legend>

      <Stack
        gap={framed ? 0 : cards ? 4 : 6}
        className={cn(
          !hideLabel && 'mt-4',
          //  `divide-y` draws the rule between rows and never above the first or
          //  below the last, so the frame's own border is the only edge.
          //  Books' Edit / Enable MCP list (settings.scss `.mcp-access-list`): a
          //  `border/divider` frame, radius 12 for Books' 10.
          framed && 'overflow-hidden rounded-xl border border-solid border-border-divider divide-y divide-border-divider',
        )}
      >
        {options.map((o) => (
          <Checkbox
            key={o.value}
            name={groupName}
            value={o.value}
            label={o.label}
            tag={o.tag}
            description={o.description}
            disabled={disabled || o.disabled}
            locked={o.locked}
            appearance={framed || cards ? 'option' : 'default'}
            selection={on.has(o.value) ? 'checked' : 'unchecked'}
            onSelectionChange={(next) => toggle(o.value, next !== 'unchecked')}
            //  On the Checkbox's own root rather than a wrapper, so each framed
            //  row is one element between two rules. The hit area is still the
            //  <label> inside it — box, label, tag and description — which is
            //  §2.5.8's 24 several times over; the 12 above and below is not
            //  clickable, and is not meant to be.
            //  Books' row: a band on hover, tinted while ticked.
            className={framed ? cn('px-6 py-6 transition-colors duration-150 motion-reduce:transition-none',
              on.has(o.value) ? 'bg-showcase-option-selected' : 'hover:bg-surface-band')
              : cards ? cn(
                'px-6 py-5 box-border rounded-lg border border-solid',
                'transition-colors duration-150 motion-reduce:transition-none',
                on.has(o.value)
                  ? 'bg-showcase-option-selected border-showcase-option-selected-border'
                  : 'bg-surface-default border-border-divider hover:border-border-default',
              ) : undefined}
          />
        ))}
      </Stack>
    </fieldset>
  );
}
