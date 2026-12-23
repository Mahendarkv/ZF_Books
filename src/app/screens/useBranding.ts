import { useSyncExternalStore } from 'react';
import type { AccentColor, PaneAppearance } from '@canon';

/**
 * BRANDING — the org's logo, accent and appearance, shared by Settings →
 * Organization → Profile and → Branding, and applied to the whole app.
 *
 * Books applies a theme by swapping CSS variables on its root (unified-theme
 * service). The canon does the same: `data-accent` / `data-appearance` on
 * <html>, which src/canon/tokens/books-theme.css re-values the Books roles
 * under. Blue and Dark Pane are the defaults, so they remove the attribute.
 *
 * A module store rather than React state, so the choice reaches the app frame
 * (the nav and top bar outside Settings) without threading props through
 * Books.tsx, and survives a reload via localStorage. Storage is a convenience:
 * every read and write is guarded, and the app works without it.
 */

export interface BrandingState {
  logo: string | null;
  accent: AccentColor;
  appearance: PaneAppearance;
  keepZohoBranding: boolean;
}

const KEY = 'zf-books-branding';
const DEFAULTS: BrandingState = { logo: null, accent: 'blue', appearance: 'dark', keepZohoBranding: true };

function load(): BrandingState {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<BrandingState>) };
  } catch { /* storage unavailable or corrupt: defaults */ }
  return DEFAULTS;
}

function apply(s: BrandingState) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (s.accent === 'blue') delete root.dataset.accent; else root.dataset.accent = s.accent;
  if (s.appearance === 'dark') delete root.dataset.appearance; else root.dataset.appearance = s.appearance;
}

let state = load();
apply(state);
const listeners = new Set<() => void>();

export function setBranding(patch: Partial<BrandingState>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* quota or private mode: keep it in memory */ }
  apply(state);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

export function useBranding(): BrandingState {
  return useSyncExternalStore(subscribe, () => state, () => DEFAULTS);
}
