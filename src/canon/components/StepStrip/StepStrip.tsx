import { Fragment } from 'react';
import { cn } from '../../utils/cn';

/**
 * STEP STRIP — the numbered steps across the top of a Books wizard dialog
 * (zohobooks_web ziaagent-deploy-modal.hbs `.widget-hr.ziaagent-deploy-steps`,
 * layout.scss `.rounded-number` / `.widget-hr`, agent.scss), exactly: each
 * step a 24px circle (1px #D1D1DB, padding 3, its number in #4A4D63) and its
 * label in #181C2E, 5 after; the CURRENT step's circle filled #084298 with a
 * white number and its label semibold; a 30px 1px #D1D1DB rule 15 either side
 * between steps.
 *
 * An ordered list; the current step carries `aria-current="step"`.
 */

export interface StepStripProps {
  steps: string[];
  /** 1-based. */
  current: number;
  label?: string;
  className?: string;
}

export function StepStrip({ steps, current, label = 'Steps', className }: StepStripProps) {
  return (
    <ol aria-label={label} className={cn('flex flex-wrap items-center m-0 p-0 list-none', className)}>
      {steps.map((s, i) => {
        const n = i + 1;
        const on = n === current;
        return (
          <Fragment key={s}>
            <li aria-current={on ? 'step' : undefined} className="inline-flex items-center">
              <span className={cn(
                'inline-grid place-items-center box-border size-12 rounded-full border border-solid text-body',
                on ? 'bg-agents-step-current border-agents-step-current text-primary-on-primary font-medium'
                  : 'border-agents-step text-text-secondary',
              )}>
                {n}
              </span>
              <span className={cn('ps-bs-2 me-bs-2 text-body text-agents-step-label', on && 'font-semibold')}>{s}</span>
            </li>
            {n < steps.length ? <li aria-hidden className="inline-block w-15 h-px mx-bs-4 bg-agents-step" /> : null}
          </Fragment>
        );
      })}
    </ol>
  );
}
