import { cn } from '../../utils/cn';

/**
 * REACTION PICKER — a row of large emoji tiles to rate an experience. Books'
 * feedback dialog (zohobooks_web components/dashboard/zb-feedback-modal.hbs,
 * dashboard.scss:1797-1849), exactly: 114 white tiles with a 1px #EBEAF2 edge
 * (#D7D5E2 on hover), radius 6, each a 72 frame of Books' 120-frame sprite that
 * ROLLS while hovered (3s, `steps(120)`), the label under it. The chosen tile
 * grows to 120 with a 2px #3286FB edge, a white-to-#FDF5B7 radial glow and a
 * 20px #3286FB tick badge on its corner.
 *
 * A radio group: arrow keys are the browser's; the label names each option.
 */

export interface Reaction {
  id: string;
  label: string;
  /** The sprite strip — Books' sad.png / peace.png / cool.png. */
  sprite: string;
}

export interface ReactionPickerProps {
  reactions: Reaction[];
  value: string | null;
  onChange: (id: string) => void;
  /** Names the group — "Rate your experience with us". */
  label: string;
  className?: string;
}

export function ReactionPicker({ reactions, value, onChange, label, className }: ReactionPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex items-center justify-around', className)}>
      {reactions.map((r) => {
        const chosen = r.id === value;
        return (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={chosen}
            onClick={() => onChange(r.id)}
            className={cn(
              'group relative flex flex-col items-center justify-center box-border p-0 rounded-md cursor-pointer',
              'bg-surface-default text-body text-text-default',
              chosen
                ? 'size-reaction-chosen border-2 border-solid border-feedback-chosen bg-reaction-chosen'
                : 'size-reaction border border-solid border-feedback-tile-edge hover:border-feedback-tile-hover',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}
          >
            <span
              aria-hidden
              className="block size-reaction-sprite bg-no-repeat group-hover:animate-reaction-roll motion-reduce:animate-none"
              style={{ backgroundImage: `url("${r.sprite}")` }}
            />
            <span>{r.label}</span>
            {chosen ? (
              <span aria-hidden className={cn(
                'absolute -top-reaction-badge-out -end-reaction-badge-out grid place-items-center size-10 box-border',
                'rounded-full border border-solid border-surface-default bg-feedback-chosen text-primary-on-primary',
              )}>
                <svg viewBox="0 0 365.93 274.82" aria-hidden focusable="false" fill="currentColor" className="block size-5">
                  <path d="M130.88 274.82c-10.23 0-20.46-3.9-28.26-11.7L11.74 172.37c-15.63-15.61-15.65-40.94-.04-56.57 15.61-15.63 40.94-15.65 56.57-.04l62.61 62.53L297.67 11.7c15.63-15.61 40.96-15.6 56.57.03 15.61 15.63 15.6 40.96-.03 56.57l-195.06 194.82c-7.81 7.8-18.04 11.7-28.27 11.7Z" />
                </svg>
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
