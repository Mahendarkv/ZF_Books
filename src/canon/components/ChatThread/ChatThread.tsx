import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * CHAT THREAD — a short exchange shown in a dialog: Books' "Agent Execution
 * History" (zohobooks_web templates/settings/ai/ziaagents/details.hbs,
 * agent.scss `.agent-msg-user`), exactly: a #FAFAFC panel with a 1px #E9EAF5
 * border and radius 10; the user's message a #EBF2FC bubble (radius 10, padding
 * 12 / 16, at most 80% wide, pushed 100 from the start); the agent's reply as
 * plain text beneath it.
 */

export interface ChatTurn {
  id: string;
  /** What the user asked, if anything — drawn as the bubble. */
  query?: ReactNode;
  /** The agent's reply. */
  message: ReactNode;
}

export interface ChatThreadProps {
  turns: ChatTurn[];
  label?: string;
  className?: string;
}

export function ChatThread({ turns, label = 'Conversation', className }: ChatThreadProps) {
  return (
    <div className={cn(
      'box-border pt-10 pb-10 px-bs-3 rounded-xlg bg-agents-logo border border-solid border-agents-logo-edge',
      className,
    )}>
      <ul aria-label={label} className="m-0 p-0 ps-12 list-none text-body text-text-default">
        {turns.map((t) => (
          <li key={t.id} className="list-none">
            {t.query ? (
              <p className="m-0 mb-bs-3 ms-agents-bubble max-w-4/5 box-border py-6 px-8 rounded-xlg bg-agents-bubble whitespace-pre-wrap break-words">
                {t.query}
              </p>
            ) : null}
            <p className="m-0 pb-bs-3">{t.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
