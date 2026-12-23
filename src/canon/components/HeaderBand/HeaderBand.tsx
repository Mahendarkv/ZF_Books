import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * HEADER BAND — a module's title band: Books' Reports Center header
 * (zohobooks_web templates/reports/index.hbs, which reuses the settings band,
 * layout.scss `.settings-dboard-header` + `.reports-home`), exactly:
 *  · white, a 1px #F1F1FA edge, rounded 0 0 16 16, the faint 0 4 20 shadow;
 *    72 tall with 20 of inline padding;
 *  · three tracks: the title (20 / 500) on the left, a centred 300 × 40 search
 *    well (#F6F6FA, radius 10) whose 14px placeholder sits centred with Books'
 *    glyph beside it — focused it grows to 350, gains a border, and the
 *    placeholder and glyph move to the start — and the actions on the right.
 */

export interface HeaderBandProps {
  title: string;
  search?: {
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
    /** The field's accessible name. Defaults to the placeholder. */
    label?: string;
  };
  /** Right-aligned controls — "Create New Report" and the kebab. */
  actions?: ReactNode;
  className?: string;
}

export function HeaderBand({ title, search, actions, className }: HeaderBandProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const atStart = focused || Boolean(search?.value);
  return (
    <header
      className={cn(
        'box-border grid grid-cols-settings items-center w-full h-settings-bar px-10',
        'bg-surface-default border border-solid border-settings-band-edge rounded-b-2xl shadow-settings-card',
        className,
      )}
    >
      <h1 className="col-start-1 m-0 truncate text-title font-medium text-text-default">{title}</h1>
      {search ? (
        <div role="search" className="col-start-2 justify-self-center relative">
          <label htmlFor={id} className="sr-only">{search.label ?? search.placeholder}</label>
          <input
            id={id}
            type="text"
            value={search.value}
            placeholder={search.placeholder}
            onChange={(e) => search.onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={cn(
              'block box-border h-20 w-settings-search px-15 m-0',
              'rounded-settings border-0 border-solid border-border-default bg-settings-well',
              'text-body text-text-default',
              'placeholder:text-body-lg placeholder:text-settings-placeholder placeholder:text-center',
              'transition-all duration-200 motion-reduce:transition-none',
              'outline-none focus:w-settings-search-open focus:border focus:bg-transparent focus:placeholder:text-start',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}
          />
          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
            className={cn(
              'absolute top-1/2 -translate-y-1/2 size-icon-sm pointer-events-none text-settings-search-icon',
              'transition-all duration-200 motion-reduce:transition-none',
              atStart ? 'start-settings-search-glyph-open' : 'start-reports-search-glyph',
            )}>
            <path d="M455 455a25 25 0 0 1-35.4 0l-81.3-81.2a32.2 32.2 0 0 1-.9-44.7 137 137 0 0 0-101-229.5h-.5a136 136 0 0 0-97 40.9 137.3 137.3 0 0 0 .6 192.7 136.4 136.4 0 0 0 139.2 33.6 25 25 0 0 1 15.3 47.6 187 187 0 0 1-190-46 187.5 187.5 0 0 1-.8-263 185.6 185.6 0 0 1 132.5-55.8h.8A187 187 0 0 1 385 350l69.9 69.8a25 25 0 0 1 0 35.4Z" />
          </svg>
        </div>
      ) : null}
      {actions ? <div className="col-start-3 justify-self-end flex items-center gap-5">{actions}</div> : null}
    </header>
  );
}
