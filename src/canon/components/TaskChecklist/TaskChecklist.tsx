import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import { Button } from '../Button/Button';
import { Divider } from '../Divider/Divider';
import { Icon } from '../../icons';
import { Stack, Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * TASK CHECKLIST — set-up tasks as vertical tabs: the list on the left, each
 * with a tick for done; the open task on the right, with its one action and
 * its sub-tasks.
 *
 * Books' Getting Started "Let's get you up and running" (zohobooks_web
 * components/gs-tasks.hbs, home.scss:710-737): a task is a tab whose LEFT edge
 * turns into a 3px `primary` bar when open; a pending label is a link blue, a
 * done one muted; the tick is green when done and pale when not. The pane
 * swaps the primary button for its done sentence ("Awesome! You've created an
 * invoice.") once the task is complete, and sub-tasks run inline as links
 * separated by rules.
 *
 * The APG tabs pattern, vertical: arrow keys move between tasks, the list is
 * one tab stop, the pane is a tabpanel labelled by its task.
 */

export interface ChecklistSubtask {
  id: string;
  label: string;
  /** Shown instead of the link once done — "Customer created". */
  doneLabel: string;
  done: boolean;
}

export interface ChecklistTask {
  id: string;
  title: string;
  description: string;
  action: { label: string; doneLabel: string };
  done: boolean;
  subtasks?: ChecklistSubtask[];
}

export interface TaskChecklistProps {
  tasks: ChecklistTask[];
  activeId: string;
  onActiveChange: (id: string) => void;
  onAction?: (taskId: string) => void;
  onSubtask?: (taskId: string, subtaskId: string) => void;
  /** Names the list of tasks. */
  label: string;
  className?: string;
}

export function TaskChecklist({
  tasks, activeId, onActiveChange, onAction, onSubtask, label, className,
}: TaskChecklistProps) {
  const uid = useId();
  const active = tasks.find((t) => t.id === activeId) ?? tasks[0];

  const onKeyDown = (e: KeyboardEvent) => {
    const i = tasks.findIndex((t) => t.id === active.id);
    const next = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tasks.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = tasks[(next + tasks.length) % tasks.length];
    onActiveChange(t.id);
    document.getElementById(`${uid}-tab-${t.id}`)?.focus();
  };

  return (
    <div className={cn('flex min-w-0', className)}>
      <div role="tablist" aria-orientation="vertical" aria-label={label} onKeyDown={onKeyDown}
        className="flex flex-none flex-col w-1/3 border-t border-border-divider">
        {tasks.map((t) => {
          const selected = t.id === active.id;
          return (
            <button
              key={t.id}
              id={`${uid}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onActiveChange(t.id)}
              className={cn(
                'flex items-center gap-4 px-6 py-5 text-start cursor-pointer bg-surface-default',
                'border-0 border-b border-border-divider border-s-3',
                selected ? 'border-s-primary-default' : 'border-s-surface-default border-e hover:bg-surface-hover',
                'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
              )}
            >
              <Icon name="check-circle" size="md" tone={t.done ? 'success' : 'subtle'} label={t.done ? 'Done' : 'Not done'} />
              <Text as="span" size="body" tone={t.done ? 'tertiary' : 'link'}>{t.title}</Text>
            </button>
          );
        })}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active.id}`}
        className="flex-1 min-w-0 p-8">
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="semibold">{active.title}</Text>
          <Text size="body" tone="tertiary">{active.description}</Text>
          <div className="pt-2">
            {active.done ? (
              <Text size="body" tone="success" weight="medium">{active.action.doneLabel}</Text>
            ) : (
              <Button size="sm" onClick={() => onAction?.(active.id)}>{active.action.label}</Button>
            )}
          </div>
          {active.subtasks?.length ? (
            <>
              <Divider className="my-4" />
              <div className="flex flex-wrap items-center">
                {active.subtasks.map((s, i) => (
                  <span key={s.id} className={cn('flex items-center gap-2', i > 0 && 'ms-4 ps-4 border-s border-border-divider')}>
                    {s.done ? (
                      <>
                        <Icon name="check" size="xs" tone="success" />
                        <Text as="span" size="body" tone="tertiary">{s.doneLabel}</Text>
                      </>
                    ) : (
                      <Button emphasis="tertiary" size="sm" onClick={() => onSubtask?.(active.id, s.id)}>{s.label}</Button>
                    )}
                  </span>
                ))}
              </div>
            </>
          ) : null}
        </Stack>
      </div>
    </div>
  );
}
