import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export interface ToastOptions {
  /** Clear by itself. Defaults: success and info yes, error no — as Books. */
  autoClear?: boolean;
}

export interface ToastApi {
  success: (message: ReactNode, options?: ToastOptions) => void;
  error: (message: ReactNode, options?: ToastOptions) => void;
  info: (message: ReactNode, options?: ToastOptions) => void;
  dismiss: () => void;
}

export const ToastContext = createContext<ToastApi | null>(null);

/** Raise a toast from anywhere under a `ToastProvider`. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast: render the screen inside a <ToastProvider>.');
  return api;
}
