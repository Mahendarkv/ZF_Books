/**
 * The banks offered by the account-information provider.
 *
 * ── NO LOGOS, DELIBERATELY ───────────────────────────────────────────────────
 * Every tile carries the roster's generic `bank` glyph. The real marks are not
 * in this repo, they are third-party trademarks, and drawing them from memory
 * would produce seven wrong logos — so the tile is honest about not having one
 * and the NAME does the recognising. Drop the real SVGs into
 * `design-refs/icons/`, add their names to `ICON_NAMES`, run `icons:sync`, and
 * this becomes a per-bank `icon` field with no other change.
 */
export interface Bank {
  id: string;
  /** As the provider reports it, country included — two banks can share a brand. */
  name: string;
}

export const BANKS: Bank[] = [
  { id: 'hsbc', name: 'HSBC Bank - Personal (United Kingdom)' },
  { id: 'barclays', name: 'Barclays Bank (United Kingdom)' },
  { id: 'natwest', name: 'NatWest Bank (United Kingdom)' },
  { id: 'lloyds', name: 'Lloyds Bank (United Kingdom)' },
  { id: 'santander', name: 'Santander Bank Personal (United Kingdom)' },
  { id: 'wise', name: 'Wise (United Kingdom)' },
  { id: 'starling', name: 'Starling Bank (United Kingdom)' },
];

/** The account-information provider named under the search field. */
export const AIS_PROVIDER = {
  name: 'Token',
  href: 'https://token.io',
};
