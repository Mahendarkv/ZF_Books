import { useId } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * THEME SELECTION — Books' Branding → Appearance and Accent Color
 * (zohobooks_web components/settings/branding/theme-selection.hbs,
 * unified-theme.scss `.unified-theme-selection`), exactly:
 *  · "Appearance" (16) over two 165 × 110 cards, 20 apart, 30 under: a 40-wide
 *    mini sidebar (#21263C for Dark Pane, #F7F7FE for Light Pane) with a 14px
 *    accent bar 33 down, beside a white body holding Books' moon / sun glyph and
 *    the 11 / 600 uppercase name. Borders 2px #E6E7EC; the chosen card sits in a
 *    2px accent ring (1px off it, radius 12), its glyph in the accent and its
 *    name black; the others' glyphs #BCBCCA, accent on hover.
 *  · "Accent Color" (16) over four swatches, 12 apart: 30 × 30, radius 6, in a
 *    1.5px ring of their own colour on hover; the chosen one opens to show
 *    "✓ Green" in white.
 *  · an optional note under them ("Note: These preferences will be applied …").
 *
 * Both groups are radio groups. Choosing applies at once — Books saves the
 * theme on click, there is no Save button.
 */

export type PaneAppearance = 'dark' | 'light';
export type AccentColor = 'blue' | 'green' | 'red' | 'yellow';

export interface ThemeSelectionProps {
  appearance: PaneAppearance;
  onAppearanceChange: (next: PaneAppearance) => void;
  accent: AccentColor;
  onAccentChange: (next: AccentColor) => void;
  /** Books' note under the swatches. */
  note?: ReactNode;
  className?: string;
}

const PANES: { id: PaneAppearance; label: string }[] = [
  { id: 'dark', label: 'Dark Pane' },
  { id: 'light', label: 'Light Pane' },
];

const ACCENTS: { id: AccentColor; label: string; fill: string; ring: string; hover: string }[] = [
  { id: 'blue', label: 'Blue', fill: 'bg-theme-blue', ring: 'border-theme-blue', hover: 'hover:border-theme-blue' },
  { id: 'green', label: 'Green', fill: 'bg-theme-green', ring: 'border-theme-green', hover: 'hover:border-theme-green' },
  { id: 'red', label: 'Red', fill: 'bg-theme-red', ring: 'border-theme-red', hover: 'hover:border-theme-red' },
  { id: 'yellow', label: 'Yellow', fill: 'bg-theme-yellow', ring: 'border-theme-yellow', hover: 'hover:border-theme-yellow' },
];

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/*  Books' dark-mode (moon) and light-mode (sun) glyphs.  */
function PaneGlyph({ pane }: { pane: PaneAppearance }) {
  return pane === 'dark' ? (
    <svg viewBox="0 0 386.73 386.73" aria-hidden focusable="false" fill="currentColor" className="block size-8">
      <path d="M193.38 386.73c-51.48 0-99.88-20.1-136.57-56.8C19.4 292.53-.76 242.98.02 190.4c.75-50.23 20.66-97.54 56.05-133.23C91.44 21.5 138.54 1.2 188.7 0c9-.19 17.25 4.94 21 13.14a22.438 22.438 0 0 1-3.81 24.45 101.253 101.253 0 0 0-26.32 67.16c-.26 27.34 10.34 53.13 29.86 72.62 19.52 19.49 45.33 30.06 72.66 29.77 24.84-.27 48.65-9.61 67.04-26.32a22.46 22.46 0 0 1 24.45-3.8 22.473 22.473 0 0 1 13.14 20.99c-1.2 50.17-21.5 97.27-57.16 132.64-35.69 35.39-83 55.3-133.23 56.05-.99.01-1.98.02-2.96.02ZM149.53 48.38c-23.84 7.19-45.67 20.24-63.64 38.36-27.71 27.94-43.29 64.97-43.88 104.28-.61 41.13 15.18 79.91 44.48 109.21 29.3 29.3 68.07 45.08 109.21 44.48 39.31-.59 76.34-16.17 104.28-43.88 18.12-17.97 31.17-39.8 38.36-63.64a143.327 143.327 0 0 1-55.8 11.95c-38.72.45-75.23-14.52-102.8-42.05-27.57-27.53-42.55-64.02-42.17-102.74.19-19.45 4.31-38.46 11.95-55.97Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 416.5 464.2" aria-hidden focusable="false" fill="currentColor" className="block size-8">
      <path d="M76.35 143.4c-.55 4.76-2.02 9.5-4.46 13.96a38.158 38.158 0 0 1-16.81 16.02c-10.79 5.24-23.86 5.36-35.18-.85-18.55-10.17-25.34-33.44-15.18-51.99 10.17-18.55 33.45-25.34 51.99-15.18 14.09 7.72 21.4 23.01 19.64 38.04ZM396.54 172.33c-13.22 7.27-28.87 5.91-40.45-2.21-4.65-3.25-8.64-7.6-11.56-12.91a38.14 38.14 0 0 1-4.71-19.79c.46-13.02 7.58-25.49 19.83-32.22 18.54-10.19 41.83-3.42 52.01 15.12 10.19 18.54 3.42 41.82-15.12 52.01ZM76.71 325.24c.06 13.58-7.12 26.77-19.86 33.77-18.53 10.18-41.82 3.41-52.01-15.12-10.18-18.54-3.42-41.83 15.12-52.01 12.76-7.01 27.76-5.99 39.2 1.37 5.18 3.33 9.63 7.97 12.81 13.75 3.19 5.8 4.71 12.06 4.74 18.24ZM246.55 425.9c0 21.16-17.14 38.3-38.3 38.3s-38.29-17.14-38.29-38.3c0-13.54 7.03-25.45 17.64-32.25a38.153 38.153 0 0 1 20.65-6.04c5.65 0 11.02 1.22 15.84 3.42 13.25 6.02 22.46 19.37 22.46 34.87ZM246.55 38.3c0 16.08-9.91 29.85-23.96 35.52a38.193 38.193 0 0 1-14.34 2.78c-8.25 0-15.9-2.61-22.15-7.06-9.77-6.93-16.14-18.34-16.14-31.24 0-21.15 17.14-38.3 38.29-38.3s38.3 17.15 38.3 38.3ZM411.78 343.67c-10.16 18.54-33.44 25.34-51.99 15.17-12.46-6.83-19.6-19.56-19.88-32.8-.14-6.49 1.37-13.09 4.71-19.19 3.01-5.5 7.17-9.96 12.02-13.25 11.52-7.84 26.92-9.08 39.97-1.93 18.55 10.17 25.34 33.45 15.17 52ZM321.95 188.87A120.896 120.896 0 0 0 304.17 157c-19.44-25.09-48.49-42.38-81.58-46.28-4.7-.56-9.48-.85-14.33-.85-7.57 0-14.97.7-22.16 2.04-31.62 5.85-58.97 24.01-76.89 49.3a120.505 120.505 0 0 0-16.37 32.63c-3.83 11.76-5.89 24.31-5.89 37.33 0 14.97 2.73 29.33 7.72 42.58a120.75 120.75 0 0 0 17.86 31.83c18.18 23.35 44.71 39.9 75.07 45.12 6.71 1.17 13.62 1.77 20.66 1.77 5.36 0 10.65-.35 15.83-1.04 32.05-4.18 60.21-20.95 79.35-45.15 7.54-9.52 13.67-20.2 18.08-31.71 5.2-13.48 8.04-28.12 8.04-43.4s-2.69-29.13-7.61-42.3Zm-113.69 121.6c-43.73 0-79.31-35.57-79.31-79.3s35.58-79.3 79.31-79.3 79.3 35.57 79.3 79.3-35.58 79.3-79.3 79.3Z" />
    </svg>
  );
}

export function ThemeSelection({
  appearance, onAppearanceChange, accent, onAccentChange, note, className,
}: ThemeSelectionProps) {
  const uid = useId();
  return (
    <div className={cn('flex flex-col', className)}>
      <p id={`${uid}-appearance`} className="m-0 mb-3 text-subheading font-regular text-pref-ink">Appearance</p>
      <div role="radiogroup" aria-labelledby={`${uid}-appearance`} className="flex items-center gap-10 mb-bs-7">
        {PANES.map((p) => {
          const on = appearance === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={p.label}
              onClick={() => onAppearanceChange(p.id)}
              className={cn(
                'group/pane p-px m-0 bg-transparent cursor-pointer rounded-xl border-2 border-solid',
                'transition-colors duration-200 motion-reduce:transition-none',
                on ? 'border-theme-selected' : 'border-transparent',
                FOCUS,
              )}
            >
              <span className="flex w-theme-card-w h-theme-card-h">
                <span className={cn(
                  'relative block w-theme-sidebar h-full box-border rounded-s-xlg border-2 border-solid border-theme-card-edge',
                  p.id === 'dark' ? 'bg-theme-dark-pane' : 'bg-theme-light-pane',
                )}>
                  <span className="absolute inset-x-0 top-theme-menu-top h-theme-menu-h bg-theme-menu" />
                </span>
                <span className={cn(
                  'flex flex-col flex-1 items-center justify-center box-border rounded-e-xlg',
                  'border-2 border-s-0 border-solid border-theme-card-edge bg-surface-default',
                )}>
                  <span className={cn('mb-bs-2', on ? 'text-theme-selected' : 'text-theme-glyph-off group-hover/pane:text-theme-selected')}>
                    <PaneGlyph pane={p.id} />
                  </span>
                  <span className={cn(
                    'text-label font-semibold uppercase',
                    on ? 'text-theme-label-on' : 'text-theme-label group-hover/pane:text-theme-label-on',
                  )}>
                    {p.label}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <p id={`${uid}-accent`} className="m-0 mb-3 text-subheading font-regular text-pref-ink">Accent Color</p>
      <div role="radiogroup" aria-labelledby={`${uid}-accent`} className="flex items-center gap-6 mb-bs-4">
        {ACCENTS.map((a) => {
          const on = accent === a.id;
          return (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={a.label}
              onClick={() => onAccentChange(a.id)}
              className={cn(
                'p-px m-0 bg-transparent cursor-pointer rounded-lg border-swatch border-solid',
                'transition-colors duration-200 motion-reduce:transition-none',
                on ? a.ring : cn('border-transparent', a.hover),
                FOCUS,
              )}
            >
              <span className={cn('flex items-center min-w-theme-swatch min-h-theme-swatch rounded-md', a.fill)}>
                {on ? (
                  <span className="inline-flex items-center gap-2 px-5 text-body text-pref-tip-text">
                    <svg viewBox="0 0 365.93 274.82" aria-hidden focusable="false" fill="currentColor" className="block size-5">
                      <path d="M130.88 274.82c-10.23 0-20.46-3.9-28.26-11.7L11.74 172.37c-15.63-15.61-15.65-40.94-.04-56.57 15.61-15.63 40.94-15.65 56.57-.04l62.61 62.53L297.67 11.7c15.63-15.61 40.96-15.6 56.57.03 15.61 15.63 15.6 40.96-.03 56.57l-195.06 194.82c-7.81 7.8-18.04 11.7-28.27 11.7Z" />
                    </svg>
                    {a.label}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {note ? <p className="m-0 text-body-sm leading-books text-pref-ink">{note}</p> : null}
    </div>
  );
}
