import { useId } from 'react';
import { Icon, type IconName } from '../../icons';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * OPTION CARD GROUP — one choice from a few, drawn as cards rather than as dots.
 *
 * ── IT IS A RADIO GROUP, AND THAT IS NOT A DETAIL ────────────────────────────
 * The same `<fieldset>` / `<legend>` / shared-`name` construction `RadioGroup`
 * uses, for the same reasons: the legend is the QUESTION and each card is an
 * ANSWER, one card is reachable by Tab and the rest by ARROW KEY, and the whole
 * card is the `<label>` so the target is the card and not a 12px dot (2.5.8).
 *
 * A grid of `<button>`s would look identical and be wrong: buttons are all in
 * the tab order, none of them is "1 of 7", and nothing says only one may be
 * chosen. That difference is invisible in a screenshot and is the entire reason
 * this is not the clickable-card component it resembles.
 *
 * ── WHY NOT JUST EXTEND `RadioGroup` ────────────────────────────────────────
 * `RadioGroupOption` is `{ value, label }` and the row is a dot beside a line of
 * text. These options carry a DESCRIPTION and sometimes a glyph, and the
 * selected one is marked by the card's own border and a check rather than by a
 * filled dot. Adding all of that to `RadioGroup` would give it two presentations
 * with almost no shared surface, and the narrow one — two words and a dot in a
 * form row — is what most callers still want.
 *
 * ── TWO LAYOUTS FROM ONE OPTIONS ARRAY ───────────────────────────────────────
 * `Wizard`'s model, not two components: one control, one array, the presentation
 * as a prop.
 *
 *   `stacked` — full-width rows, a check on the left, title and description.
 *               For a handful of choices the user reads.
 *   `columns` — two equal-width cards that retain their descriptions.
 *               For a binary choice that benefits from side-by-side comparison.
 *   `grid`    — a reflowing grid of small tiles, glyph over label, centred.
 *               For many choices the user SCANS, where a description would not
 *               fit and would not be read anyway.
 *
 * `description` is ignored in `grid` on purpose rather than silently truncated:
 * a tile is 3 words wide and a caller passing prose to one has picked the wrong
 * layout, which is easier to notice when the prose is absent than when it is
 * clipped.
 *
 * ── THE SELECTED CARD IS NOT MARKED BY COLOUR ALONE ─────────────────────────
 * 1.4.1. The border changes AND a check appears, and the underlying radio's
 * `:checked` is what a screen reader reads — the tint is the third signal, not
 * the only one. In `forced-colors` the border survives and the fills do not,
 * which is why the border is doing the work.
 */
export interface OptionCardItem {
  value: string;
  /** The answer. In `grid` this is the tile's whole label, so keep it short. */
  title: string;
  /** A second line under the title. IGNORED in `grid` — see the note above. */
  description?: string;
  /** A glyph. Leading in `stacked`, above the label in `grid`. */
  icon?: IconName;
  disabled?: boolean;
}

export interface OptionCardGroupProps {
  /** The question. Rendered as the `<legend>`. */
  label: string;
  options: OptionCardItem[];
  value: string;
  onChange: (next: string) => void;
  /** `stacked` for rows, `columns` for a binary comparison, `grid` for scannable tiles. */
  layout?: 'stacked' | 'columns' | 'grid';
  /**
   * `radio` (stacked only) — Books' deploy-preference options
   * (ziaagent-deploy-modal.hbs `.ziaagent-deploy-preference-option`): a VISIBLE
   * radio dot at the start, the title at 13 / 500 and the description at 12 in
   * #6C7184, on a #F9F9FB card with a 1px #EBEAF2 border and radius 10 that turns
   * #084298 when chosen. `card` (default) is the check-mark card.
   */
  appearance?: 'card' | 'radio';
  /** Hide the legend visually — only when something beside the group already asks it. */
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
  /** Rendered in place of the options when there are none — a filtered-to-empty tile grid. */
  empty?: React.ReactNode;
}

export function OptionCardGroup({
  label, options, value, onChange, layout = 'stacked', hideLabel,
  required, disabled, name, className, empty, appearance = 'card',
}: OptionCardGroupProps) {
  const uid = useId();
  const groupName = name ?? uid;
  const grid = layout === 'grid';
  const columns = layout === 'columns';
  const radio = appearance === 'radio' && layout === 'stacked';

  return (
    //  `border-0 p-0 m-0` — a UA fieldset draws a groove and carries padding,
    //  and all of it has to go before this can sit in a form.
    <fieldset
      className={cn('border-0 p-0 m-0 min-w-0', className)}
      aria-required={required || undefined}
      disabled={disabled}
    >
      <legend className={cn('p-0', hideLabel && 'sr-only')}>
        <Text as="span" size="body" weight="medium" tone={disabled ? 'disabled' : 'default'}>
          {label}
        </Text>
        {required ? <Text as="span" size="body" tone="danger" aria-hidden>{' *'}</Text> : null}
      </legend>

      <div
        className={cn(
          !hideLabel && 'mt-4',
          grid
            //  `items-stretch` so a two-line bank name does not leave a short
            //  tile beside a tall one with a ragged bottom edge.
            ? 'grid gap-5 items-stretch grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
            : columns
              ? 'grid grid-cols-2 gap-5 items-stretch'
              : 'flex flex-col gap-5',
        )}
      >
        {options.length === 0 && empty ? empty : null}

        {options.map((o) => {
          const id = `${uid}-${o.value}`;
          const selected = value === o.value;
          const off = disabled || o.disabled;

          return (
            <label
              key={o.value}
              htmlFor={id}
              className={cn(
                radio
                  ? cn('relative box-border flex items-start gap-4 min-w-0 rounded-xlg border border-solid',
                    'py-bs-4 pe-bs-4 ps-bs-3',
                    selected ? 'border-agents-step-current' : 'border-agents-edge',
                    off ? 'cursor-not-allowed bg-surface-disabled' : 'cursor-pointer bg-agents-option')
                  : cn('relative box-border rounded-lg border bg-surface-default',
                    grid
                      ? 'flex flex-col items-center justify-center gap-4 p-8 text-center'
                      : 'flex items-start gap-5 p-8 min-w-0',
                    //  The border is the selected signal that survives forced-colors.
                    selected ? 'border-primary-default' : 'border-border-default',
                    off ? 'cursor-not-allowed bg-surface-disabled' : 'cursor-pointer hover:bg-surface-hover'),
                //  The ring goes on the CARD, not on the visually-hidden input:
                //  `focus-within` is what moves it here, and without it the focus
                //  indicator lands on a 1px box nobody can see.
                'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring',
              )}
            >
              {/*  A REAL RADIO, visually hidden rather than absent — `sr-only`
                   keeps it focusable and arrow-navigable, which `hidden` and
                   `display:none` both destroy. The card above is its label, so
                   the click target is the card. */}
              <input
                type="radio"
                id={id}
                name={groupName}
                value={o.value}
                checked={selected}
                disabled={off}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />

              {radio ? (
                <>
                  {/*  Bootstrap's `.form-check-input` radio, drawn: 13px, a 1px
                       control border; checked, a 4px primary ring round a white
                       centre. */}
                  <span aria-hidden className={cn(
                    'flex-none mt-1 box-border size-books-13 rounded-full border-solid bg-surface-default',
                    selected ? 'border-4 border-agents-radio' : 'border border-border-control',
                  )} />
                  <span className="block min-w-0">
                    <span className="block text-body font-medium text-agents-ink">{o.title}</span>
                    {o.description ? (
                      <span className="block mt-bs-2 text-body-sm text-agents-option-text">{o.description}</span>
                    ) : null}
                  </span>
                </>
              ) : grid ? (
                <>
                  {o.icon ? (
                    <Icon name={o.icon} size="lg" tone={off ? 'disabled' : 'default'} />
                  ) : null}
                  <Text
                    as="span"
                    size="body"
                    tone={off ? 'disabled' : 'secondary'}
                    className="block min-w-0"
                  >
                    {o.title}
                  </Text>
                </>
              ) : (
                <>
                  {/*  The check occupies its slot whether or not it is shown, so
                       selecting an option does not shift its own text sideways.
                       `check-circle` filled when selected; the unselected state
                       is the option's own glyph, or an empty slot. */}
                  <span aria-hidden className="flex-none">
                    {selected
                      ? <Icon name="check-circle" size="lg" tone="primary" />
                      : <Icon name={o.icon ?? 'check-circle'} size="lg" tone={off ? 'disabled' : 'subtle'} />}
                  </span>

                  <Stack gap={columns ? 1 : 2} className="min-w-0">
                    <Text as="span" size="subheading" weight="semibold" tone={off ? 'disabled' : 'default'} truncate className="block">
                      {o.title}
                    </Text>
                    {o.description ? (
                      <Text as="span" size="body" tone={off ? 'disabled' : 'secondary'} truncate={columns} className="block">
                        {o.description}
                      </Text>
                    ) : null}
                  </Stack>
                </>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
