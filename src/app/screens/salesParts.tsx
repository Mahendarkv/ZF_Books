import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, DetailsMenuBar, Inline, Menu, Stack, Text } from '@canon';
import type { MenuEntry } from '@canon';
import { CLOSE } from '../data/books-glyphs';
import { caret, glyph } from './salesKit';

/**
 * Components Invoices, Payments Received and Credit Notes share — Books' list
 * status text, details header, action band and dropdown action button.
 */

/** Books' details header: the number (with a small line above), icons, ✕. */
export function DetailsHeader({ eyebrow, title, tools, onClose }: {
  eyebrow?: string;
  title: string;
  tools?: ReactNode;
  onClose: () => void;
}) {
  return (
    <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
      <Stack gap={1}>
        {eyebrow ? <Text size="body-sm" tone="secondary">{eyebrow}</Text> : null}
        <Text as="h2" size="heading" weight="medium">{title}</Text>
      </Stack>
      <Inline gap={2} align="center">
        {tools}
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
      </Inline>
    </Inline>
  );
}

/** The action bar under the header — Books' `.details-menu-bar` (canon DetailsMenuBar). */
export function ActionBand({ children, label }: { children: ReactNode; label?: string }) {
  return <DetailsMenuBar label={label}>{children}</DetailsMenuBar>;
}

/** A small secondary button that opens a menu — Books' "PDF/Print ⌄", "Send ⌄". */
export function MenuButton({ label, icon, entries, iconOnly, align }: {
  label: string;
  icon?: ReactNode;
  entries: MenuEntry[];
  iconOnly?: boolean;
  align?: 'start' | 'end';
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      {iconOnly ? (
        <Button ref={ref} emphasis="secondary" size="sm" icon={icon} label={label}
          aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} />
      ) : (
        <Button ref={ref} emphasis="secondary" size="sm" icon={icon} iconRight={caret}
          aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{label}</Button>
      )}
      <Menu anchor={ref} open={open} onClose={() => setOpen(false)} label={label} align={align} entries={entries} />
    </>
  );
}

