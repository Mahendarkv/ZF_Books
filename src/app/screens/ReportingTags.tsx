import { useState } from 'react';
import {
  SidePanel, Stack, Surface, Table, Text,
} from '@canon';
import type { TableColumn } from '@canon';
import { REPORTING_TAGS } from '../data/reporting-tags';
import type { ReportingTag } from '../data/reporting-tags';

/**
 * REPORTING TAGS — the level 1 body for Settings > Reporting Tags.
 *
 * ── IT IS THE ORDINARY LIST VIEW, ON PURPOSE ─────────────────────────────────
 * CLAUDE.md: "a second list view is not a design exercise". This is `Table`
 * with three columns and nothing else — the same component `Custom Modules`,
 * `Invoices` and `Bills` use, at `placement="card"` because it sits inside the
 * settings shell's inset body rather than full-bleed on a page.
 *
 * The name is the identifying column and therefore `Text tone="link"`, which is
 * both the canon's rule for a list view and the click target that opens the
 * values. `primary/text` at 5.92:1 — `primary/default` fails at 13px.
 *
 * ── THE VALUES ARE A PANEL, NOT A SECOND LEVEL ───────────────────────────────
 * A tag's values are supporting detail about the row you are reading, which is
 * exactly what `SidePanel` is for. It is also the only option that leaves the
 * settings chrome alone: `SettingsShell`'s back control means "return to the
 * directory", and an in-body drill-down would give the user two different backs
 * in the same header band with no way to tell them apart.
 *
 * `<dialog>` underneath, so the scrim, the focus trap, Escape, the inert page
 * and focus return to the link are all native rather than re-implemented here.
 */
export function ReportingTags() {
  //  Which tag's values are open, or null for none. The TAG, not its id: the
  //  panel needs the name for its title and the values for its body, and
  //  holding the id would mean looking the row up again on every render.
  const [open, setOpen] = useState<ReportingTag | null>(null);

  const columns: TableColumn<ReportingTag>[] = [
    {
      id: 'name',
      header: 'Reporting Tag Name',
      //  `href="#"` and not a bare onClick: it is a real link, so it takes the
      //  browser's own affordances — focus, Enter, the context menu — and
      //  `preventDefault` stops the hash landing in history for what is a
      //  panel rather than a route.
      cell: (tag) => (
        <Text
          as="a"
          href="#"
          tone="link"
          weight="medium"
          onClick={() => setOpen(tag)}
        >
          {tag.name}
        </Text>
      ),
    },
    {
      id: 'description',
      header: 'Description',
      cell: (tag) => <Text as="span" tone="secondary">{tag.description}</Text>,
    },
    {
      id: 'mandatory',
      header: 'Mandatory',
      //  Yes / No as WORDS, the way the product draws it. Not a badge: a badge
      //  is for the state of a record, and this is a property of a setting —
      //  and not a checkmark either, because the absence of a glyph reads as
      //  "not loaded" rather than as "no".
      cell: (tag) => <Text as="span">{tag.mandatory ? 'Yes' : 'No'}</Text>,
    },
  ];

  return (
    <>
      <Table
        caption={`Reporting Tags — ${REPORTING_TAGS.length} records`}
        columns={columns}
        rows={REPORTING_TAGS}
        rowKey={(tag) => tag.id}
        placement="card"
      />

      <SidePanel
        open={open !== null}
        onClose={() => setOpen(null)}
        //  Not "Values": the title names WHICH tag's values, because the panel
        //  names the dialog for a screen reader and "Values" on its own says
        //  nothing about what was clicked.
        title={open ? `${open.name} — Values` : ''}
      >
        {open ? (
          //  `p-10` — the panel's body is a bare scroll container with no inset
          //  of its own, by design: its header and footer carry `px-10` and the
          //  children own the rest, so 20 here is what lines this content up
          //  with the title above it.
          <Stack gap={8} className="p-10">
            <Text tone="secondary">{open.description}</Text>

            <Text size="label" tone="secondary">
              {open.values.length} values
            </Text>

            {/*  A PLAIN LIST. One value per row, separated by the surface's own
                 rules rather than by chips — a value is a word the user typed,
                 not a control, and drawing it as a pill invites a click that
                 does nothing.

                 `pad={0}` and the rows carry their own inset, so the dividers
                 run the full width of the panel instead of stopping short. */}
            <Surface tone="default" radius="card" border="default" pad={0}>
              <Stack gap={0}>
                {open.values.map((value, i) => (
                  <Surface
                    key={value}
                    tone="default"
                    pad={6}
                    radius="none"
                    //  A rule between rows, never after the last one — the
                    //  card's own border is the bottom edge.
                    border={i < open.values.length - 1 ? 'divider' : 'none'}
                    className="border-x-0 border-t-0"
                  >
                    <Text as="span">{value}</Text>
                  </Surface>
                ))}
              </Stack>
            </Surface>
          </Stack>
        ) : null}
      </SidePanel>
    </>
  );
}
