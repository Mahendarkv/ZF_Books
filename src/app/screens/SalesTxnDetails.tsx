import { Fragment, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Button, DetailsMenuBar, Inline, Stack, Text, WhatsNext } from '@canon';
import type { WhatsNextAction } from '@canon';
import { CLOSE } from '../data/books-glyphs';

/**
 * SALES TRANSACTION DETAILS — the record column Books gives a quote's and a
 * sales order's details (zohobooks_web templates/estimates/details.hbs,
 * salesorders/details.hbs): the number with its close ✕, Books' action bar
 * (canon DetailsMenuBar — flat items, a 20px rule between every two), Books'
 * "WHAT'S NEXT?" next-action band (canon WhatsNext) for a record that still has
 * a next step, then the body (status block + the PDF view). It sits in the
 * record column of a canon SplitView, beside the module's MiniList.
 */

/**
 * The toolbar arrives as one fragment of actions. `DetailsMenuBar` draws a rule
 * BETWEEN its children, so the fragment is opened up into its items — passed
 * whole it would be one child and no rule would be drawn.
 */
const items = (toolbar: ReactNode): ReactNode => (
  isValidElement(toolbar) && toolbar.type === Fragment
    ? (toolbar as ReactElement<{ children?: ReactNode }>).props.children
    : toolbar
);

export function SalesTxnDetails({ number, onClose, toolbar, next, children }: {
  number: string;
  onClose: () => void;
  toolbar: ReactNode;
  next?: { description: string; primary: WhatsNextAction; secondary?: WhatsNextAction } | null;
  children: ReactNode;
}) {
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Text as="h2" size="heading" weight="medium">{number}</Text>
        <Button emphasis="tertiary" intent="neutral" icon={<Stack gap={0} className="size-full">{CLOSE}</Stack>} label="Close" onClick={onClose} />
      </Inline>
      <DetailsMenuBar label={`${number} actions`}>{items(toolbar)}</DetailsMenuBar>
      <Stack gap={8} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6 bg-list-head-band">
        {next ? <WhatsNext description={next.description} primary={next.primary} secondary={next.secondary} /> : null}
        {children}
      </Stack>
    </Stack>
  );
}
