import { useSyncExternalStore } from 'react';
import { PROJECTS } from '../data/projects';
import type { Project } from '../data/projects';
import { TIME_ENTRIES } from '../data/timesheet';
import type { TimeEntry } from '../data/timesheet';

/**
 * The session's Time Tracking ledger — the projects and the time logged against
 * them, shared by Projects (its Timesheet tab and Log Time) and the Timesheet
 * list, so a project made in one appears in the other. A module store, like
 * useSales, so leaving the section keeps what was entered.
 */

export interface TimeState {
  projects: Project[];
  entries: TimeEntry[];
  /** The running timer — Books keeps one per user. */
  timer: { projectId: string; taskKey: string; user: string; notes: string; billable: boolean; startedAt: number } | null;
}

let state: TimeState = { projects: PROJECTS, entries: TIME_ENTRIES, timer: null };
const listeners = new Set<() => void>();

export function updateTime(fn: (s: TimeState) => Partial<TimeState>) {
  state = { ...state, ...fn(state) };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useTimeTracking(): TimeState {
  return useSyncExternalStore(subscribe, () => state);
}
