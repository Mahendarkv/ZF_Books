import { createContext } from 'react';

/** The element a `SettingsShell` (or any page frame) reserves for a `FormFooter`. */
export const FormFooterHost = createContext<HTMLElement | null>(null);
