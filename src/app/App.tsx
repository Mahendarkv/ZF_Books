import { useEffect, useState } from 'react';
import { ToastProvider } from '@canon';
import { Books } from './screens/Books';
import { Settings } from './screens/Settings';

/**
 * Application root. Still intentionally bare — no routing library until there
 * are enough screens to need one. The layout shell is no longer missing: it is
 * `AppShell` in the canon, because where the rail, the bar and the body sit
 * relative to each other is a design decision, not a scaffolding one.
 *
 * ONE DEEP LINK: `#/settings/<page-id>` opens Settings straight onto a page —
 * `#/settings/sales-orders` and `#/settings/quotes` are the submodule-mapping
 * prototype; `#/settings/invoices/submodules` opens an Invoices tab. Closing settings clears the hash and returns to Books.
 */
const SETTINGS_HASH = /^#\/settings\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/;

export function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const match = SETTINGS_HASH.exec(hash);
  const page = match?.[1];
  const tab = match?.[2];
  if (page) {
    return (
      <ToastProvider>
        <Settings key={`${page}/${tab ?? ''}`} initialPageId={page} initialTab={tab} onClose={() => { window.location.hash = ''; }} />
      </ToastProvider>
    );
  }
  return <Books />;
}
