import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * AGENT CARD — one AI agent in Books' Settings → AI Integration → AI Agents
 * list (zohobooks_web templates/settings/ai/ziaagents/index.hbs, agent.scss
 * `.zia-agents-list`), exactly:
 *  · a 900-wide card, 1px #EBEAF2, radius 12, `0 2px 10px #1C233E0A`, padding
 *    15, its rows 10 apart;
 *  · the agent's 65px art in a 70 slot, then its name at 14 / 500 with Books'
 *    pills — "Deployed" (green), "Active" (blue) or "Inactive" (orange): 12px,
 *    radius 4, padding 2.5 / 5, 5 apart — and the description at 13 in #6C718A
 *    with an optional "View Details" link;
 *  · the actions on the right (Deploy · Authorise / Undeploy · More ▾);
 *  · an optional pending-requests alert (Bootstrap `.alert-warning` on Books'
 *    #FFF4DC, radius 8) and an optional footer on a dotted rule (frequency,
 *    schedule, documents).
 */

export interface AgentCardBadge {
  label: string;
  tone: 'green' | 'blue' | 'orange';
}

export interface AgentCardProps {
  /** The agent's 65px art. */
  icon: ReactNode;
  name: string;
  badges?: AgentCardBadge[];
  description: string;
  /** Books' "View Details", after the description. */
  detailsLink?: { label: string; onSelect: () => void };
  /** The right-hand buttons. */
  actions?: ReactNode;
  /** The pending-requests alert: a 14px glyph, the message, a link. */
  warning?: { icon?: ReactNode; message: ReactNode; action?: { label: string; onSelect: () => void } };
  /** The dotted-rule footer row (frequency, schedule, documents). */
  footer?: ReactNode;
  /** Books' `data-test-title` — the agent's template name. */
  id?: string;
  className?: string;
}

const BADGE = {
  green: 'bg-agents-green text-agents-green-text',
  blue: 'bg-agents-blue text-agents-blue-text',
  orange: 'bg-agents-orange text-agents-orange-text',
} as const;

const LINK = cn(
  'p-0 m-0 border-0 bg-transparent cursor-pointer text-homehead-link whitespace-nowrap',
  'hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-xs',
);

export function AgentCard({
  icon, name, badges = [], description, detailsLink, actions, warning, footer, id, className,
}: AgentCardProps) {
  return (
    <section
      aria-label={name}
      data-agent={id}
      className={cn(
        'flex flex-col gap-bs-3 box-border w-agents-card max-w-full p-bs-4',
        'bg-surface-default border border-solid border-agents-edge rounded-xl shadow-agents-card',
        className,
      )}
    >
      <div className="flex items-center">
        <span aria-hidden className="flex flex-none items-center min-w-agents-icon-slot">
          <span className="block size-agents-icon">{icon}</span>
        </span>
        <div className="flex-1 min-w-0 px-bs-3">
          <p className="m-0 mb-bs-1 flex flex-wrap items-center text-body-lg font-medium text-text-default">
            <span>{name}</span>
            {badges.map((b) => (
              <span key={b.label} className={cn('ms-bs-2 rounded-sm py-bs-1 px-bs-2 text-body-sm font-regular', BADGE[b.tone])}>
                {b.label}
              </span>
            ))}
          </p>
          <p className="m-0 text-body text-agents-muted">
            {description}
            {detailsLink ? (
              <>
                {' '}
                <button type="button" onClick={detailsLink.onSelect} className={LINK}>{detailsLink.label}</button>
              </>
            ) : null}
          </p>
        </div>
        {actions ? <div className="flex flex-none items-center gap-bs-3">{actions}</div> : null}
      </div>

      {warning ? (
        <div role="status" className={cn(
          'm-0 py-bs-2 px-bs-4 box-border rounded-lg border border-solid border-agents-warn-edge',
          'bg-agents-warn text-agents-warn-text text-body',
        )}>
          {warning.icon ? <span aria-hidden className="inline-block align-text-top size-icon-sm me-bs-2">{warning.icon}</span> : null}
          {warning.message}
          {warning.action ? (
            <>
              {' '}
              <button type="button" onClick={warning.action.onSelect} className={LINK}>{warning.action.label}</button>
            </>
          ) : null}
        </div>
      ) : null}

      {footer ? (
        <div className={cn(
          'flex items-center gap-bs-3 overflow-auto whitespace-nowrap p-bs-3',
          'border-0 border-t border-dotted border-agents-rule text-books-11 text-agents-muted',
        )}>
          {footer}
        </div>
      ) : null}
    </section>
  );
}
