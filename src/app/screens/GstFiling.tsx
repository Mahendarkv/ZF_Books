import { useMemo, useState } from 'react';
import {
  Banner, Button, Checkbox, FormRow, Inline, InputField, Modal, RadioGroup, Select, Stack, Table, Text, useToast,
} from '@canon';
import type { TableColumn } from '@canon';
import { DEFAULT_FILING, GST_COPY as G, GSTR1_SECTIONS, GSTR3B_ROWS, RETURN_MONTHS, TAX_RETURNS, monthLabel } from '../data/gstfiling';
import type { FilingSettings, Gstr1Section } from '../data/gstfiling';
import { ORG_BLOCK, fmt2 } from '../data/sales-txn';
import { placeLabel } from '../data/customers';
import { ActionBand, DetailsHeader } from './salesParts';
import { round2, sumDocs, updateAccounting, useAccounting, useGstFigures } from './useAccounting';
import type { GstDoc } from './useAccounting';
import { useSales } from './useSales';

/**
 * GST FILING — Books' Filing & Compliance → GST Filing (zohobooks_web
 * templates/gstfiling-dashboard.hbs, styles/gst-returns.scss), from @canon:
 *  · the #F7F7F7 band "You have not enabled GST filing option in Zoho Books"
 *    with Enable Now → Direct Filing Settings (GSTN Username, Reporting Period,
 *    QRMP Scheme, Generate First Tax Return From, GST Filing Approval, Notes);
 *  · GSTR Summary: the GSTR-3B Summary and Sales Return GSTR 1 cards (Books'
 *    border, glow, grey wedge and 50px icon) with Go to summary;
 *  · GSTR-3B: 3.1 outward supplies, 4 eligible ITC and 5 exempt inward supplies
 *    for a return period; GSTR-1: the sections with counts and tax, a section's
 *    transactions on click. Both read the posted ledger (useAccounting.ts).
 * The return tables are canon `Table`s in cards; the settings dialog is FormRows.
 */

const GSTIN = (ORG_BLOCK.lines.find((l) => l.startsWith('GSTIN')) ?? '').replace('GSTIN ', '');
type View = 'dashboard' | 'gstr3b' | 'gstr1';

export function GstFiling() {
  const toast = useToast();
  const { filing } = useAccounting();
  const [view, setView] = useState<View>('dashboard');
  const [settings, setSettings] = useState(false);
  const [period, setPeriod] = useState('2026-10');

  const settingsModal = settings ? (
    <FilingSettingsModal
      initial={filing ?? DEFAULT_FILING}
      onClose={() => setSettings(false)}
      onSave={(f) => { updateAccounting(() => ({ filing: f })); setSettings(false); toast.success(G.saved); }}
    />
  ) : null;

  if (view !== 'dashboard') {
    return (
      <Stack gap={0} className="h-full min-h-0">
        <DetailsHeader eyebrow={`${G.gstin} ${GSTIN}`} title={view === 'gstr3b' ? 'GSTR-3B Summary' : 'GSTR-1 Summary'} onClose={() => setView('dashboard')} />
        <ActionBand>
          {/* One toolbar item: the label and its select, no rule between them. */}
          <Inline gap={4} align="center" className="px-5">
            <Text as="span" size="body" tone="secondary">{G.period}</Text>
            <Stack gap={0} className="w-list-column">
              <Select ariaLabel={G.period} value={period} options={RETURN_MONTHS} onChange={setPeriod} />
            </Stack>
          </Inline>
        </ActionBand>
        <Stack gap={4} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
          <Text size="body-sm" tone="secondary">{G.baseCurrencyNote} • {monthLabel(period)}</Text>
          {view === 'gstr3b' ? <Gstr3b period={period} /> : <Gstr1 period={period} />}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack gap={0} className="h-full min-h-0">
      {filing ? (
        <Inline gap={6} align="center" justify="between" className="p-20 bg-gstfiling-band">
          <Stack gap={1}>
            <Stack gap={0} className="text-books-18">
              <Text size="inherit">{G.enabledLead} {GSTIN}</Text>
            </Stack>
            <Text size="body" tone="secondary">
              {G.username}: {filing.username} • {G.reportingPeriod}: {filing.reportingPeriod === 'monthly' ? G.monthly : G.quarterly} • {G.firstReturn}: {monthLabel(filing.firstReturn)}
            </Text>
          </Stack>
          <Button emphasis="secondary" onClick={() => setSettings(true)}>{G.editSettings}</Button>
        </Inline>
      ) : (
        <Inline gap={6} align="center" justify="between" className="p-20 bg-gstfiling-band">
          <Inline gap={0} align="center" wrap className="text-books-18 whitespace-pre">
            <Text as="span" size="inherit">{G.notEnabledLead}</Text>
            <Stack gap={0} className="text-gstfiling-accent">
              <Text as="span" size="inherit" weight="bold" tone="inherit">{G.notEnabledBold}</Text>
            </Stack>
            <Text as="span" size="inherit">{G.notEnabledTail}</Text>
          </Inline>
          <Button onClick={() => setSettings(true)}>{G.enableNow}</Button>
        </Inline>
      )}
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
        <Stack gap={0} className="mx-10 my-gst-inset">
          <Stack gap={0} className="text-books-h3">
            <Text as="h3" size="inherit" weight="regular">{G.summary}</Text>
          </Stack>
          <Stack gap={0} className="max-w-gst-returns">
            {TAX_RETURNS.map((r) => (
              <Inline key={r.id} gap={0} align="center"
                className="my-gst-card-gap bg-surface-default border border-solid border-gstfiling-card-rule rounded-books-xs shadow-gst-return hover:shadow-gst-return-hover">
                <Stack gap={0} className="relative flex-none">
                  <img src="/illustrations/books/filing/grey-area.svg" alt="" />
                  <img src={r.icon} alt="" className="absolute top-1/4 left-1/4 size-gst-icon" />
                </Stack>
                <Stack gap={4} className="flex-1 min-w-0">
                  <Inline gap={0} align="center" className="text-books-18 whitespace-pre">
                    <Text as="span" size="inherit" weight="bold">{r.title}</Text>
                    {r.returnType ? (
                      <Stack gap={0} className="text-gstfiling-accent">
                        <Text as="span" size="inherit" weight="bold" tone="inherit">{` ${r.returnType}`}</Text>
                      </Stack>
                    ) : null}
                  </Inline>
                  <Text size="body">{r.description}</Text>
                </Stack>
                <Stack gap={0} className="flex-none mx-gst-inset">
                  <Button emphasis="secondary" onClick={() => setView(r.id)}>{G.goToSummary}</Button>
                </Stack>
              </Inline>
            ))}
          </Stack>
        </Stack>
      </Stack>
      {settingsModal}
    </Stack>
  );
}

/* ── GSTR-3B ──────────────────────────────────────────────────────────────── */

interface TaxRow { key: string; label: string; taxable?: number; igst?: number; cgst?: number; sgst?: number; cess?: number; heading?: boolean }

function TaxTable({ caption, rows, first }: { caption: string; rows: TaxRow[]; first: string }) {
  const cell = (n?: number) => (n === undefined ? '' : fmt2(n));
  const label = (r: TaxRow) => (r.heading
    ? <Text as="span" size="inherit" tone="inherit" weight="medium">{r.label}</Text>
    : r.label);
  const columns: TableColumn<TaxRow>[] = [
    { id: 'label', header: first, cell: (r) => <Text as="span">{label(r)}</Text> },
    { id: 'taxable', header: G.taxableValue, align: 'end', cell: (r) => <Text as="span">{cell(r.taxable)}</Text> },
    { id: 'igst', header: G.integrated, align: 'end', cell: (r) => <Text as="span">{cell(r.igst)}</Text> },
    { id: 'cgst', header: G.central, align: 'end', cell: (r) => <Text as="span">{cell(r.cgst)}</Text> },
    { id: 'sgst', header: G.state, align: 'end', cell: (r) => <Text as="span">{cell(r.sgst)}</Text> },
    { id: 'cess', header: G.cess, align: 'end', cell: (r) => <Text as="span">{cell(r.cess)}</Text> },
  ];
  return <Table caption={caption} columns={columns} rows={rows} rowKey={(r) => r.key} />;
}

function Gstr3b({ period }: { period: string }) {
  const { outward, notes, inward } = useGstFigures(period);
  const out = sumDocs(outward);
  const cn = sumDocs(notes);
  const itc = sumDocs(inward);
  const zero = { taxable: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 };
  const zeroTax = { igst: 0, cgst: 0, sgst: 0, cess: 0 };
  const a = {
    taxable: round2(out.taxable - cn.taxable), igst: round2(out.igst - cn.igst), cgst: round2(out.cgst - cn.cgst), sgst: round2(out.sgst - cn.sgst), cess: 0,
  };
  const itcRow = { igst: itc.igst, cgst: itc.cgst, sgst: itc.sgst, cess: 0 };
  const outwardRows: TaxRow[] = GSTR3B_ROWS.outward.rows.map((r) => ({ key: `o-${r.id}`, label: r.label, ...(r.id === 'a' ? a : zero) }));
  const itcRows: TaxRow[] = GSTR3B_ROWS.itc.rows.map((r) => ({
    key: `i-${r.id}`, label: r.label, heading: r.id === 'A' || r.id === 'C',
    ...(r.id === 'A' ? {} : r.id === 'A5' || r.id === 'C' ? itcRow : zeroTax),
  }));
  const exemptRows: TaxRow[] = GSTR3B_ROWS.exempt.rows.map((r) => ({ key: `e-${r.id}`, label: r.label, taxable: 0 }));
  return (
    <Stack gap={8}>
      <Stack gap={3}>
        <Text as="h3" size="body-lg" weight="medium">{GSTR3B_ROWS.outward.title}</Text>
        <TaxTable caption={GSTR3B_ROWS.outward.title} rows={outwardRows} first={G.description} />
      </Stack>
      <Stack gap={3}>
        <Text as="h3" size="body-lg" weight="medium">{GSTR3B_ROWS.itc.title}</Text>
        <TaxTable caption={GSTR3B_ROWS.itc.title} rows={itcRows} first={G.description} />
      </Stack>
      <Stack gap={3}>
        <Text as="h3" size="body-lg" weight="medium">{GSTR3B_ROWS.exempt.title}</Text>
        <TaxTable caption={GSTR3B_ROWS.exempt.title} rows={exemptRows} first={G.description} />
      </Stack>
    </Stack>
  );
}

/* ── GSTR-1 ───────────────────────────────────────────────────────────────── */

function Gstr1({ period }: { period: string }) {
  const { invoices } = useSales();
  const { outward, notes } = useGstFigures(period);
  const [open, setOpen] = useState<Gstr1Section | null>(null);
  const docsFor = (id: Gstr1Section): GstDoc[] => (id === 'b2b' || id === 'b2cl' || id === 'b2cs'
    ? outward.filter((d) => d.section === id)
    : id === 'cdnr' || id === 'cdnur' ? notes.filter((d) => d.section === id) : []);
  const hsnCount = useMemo(() => new Set(invoices.filter((i) => outward.some((d) => d.id === i.id))
    .flatMap((i) => i.lines.map((l) => l.itemId || l.description))).size, [invoices, outward]);
  type Row = { key: string; label: string; count: number; taxable?: number; igst?: number; cgst?: number; sgst?: number };
  const rows: Row[] = GSTR1_SECTIONS.map((s) => {
    if (s.id === 'hsn') return { key: s.id, label: s.label, count: hsnCount, ...sumDocs(outward) };
    if (s.id === 'doc') return { key: s.id, label: s.label, count: outward.length + notes.length };
    const docs = docsFor(s.id);
    return { key: s.id, label: s.label, count: docs.length, ...sumDocs(docs) };
  });
  const cell = (n?: number) => (n === undefined ? '' : fmt2(n));
  const docs = open ? docsFor(open) : [];
  const sectionColumns: TableColumn<Row>[] = [
    {
      //  The section is the way into its transactions, as a row click is in Books.
      id: 'label', header: G.section,
      cell: (r) => (
        <Text as="a" href="#" tone="link" weight={open === r.key ? 'semibold' : 'medium'} onClick={() => setOpen(r.key as Gstr1Section)}>
          {r.label}
        </Text>
      ),
    },
    { id: 'count', header: G.count, align: 'end', cell: (r) => <Text as="span">{String(r.count)}</Text> },
    { id: 'taxable', header: G.taxableValue, align: 'end', cell: (r) => <Text as="span">{cell(r.taxable)}</Text> },
    { id: 'igst', header: G.integrated, align: 'end', cell: (r) => <Text as="span">{cell(r.igst)}</Text> },
    { id: 'cgst', header: G.central, align: 'end', cell: (r) => <Text as="span">{cell(r.cgst)}</Text> },
    { id: 'sgst', header: G.state, align: 'end', cell: (r) => <Text as="span">{cell(r.sgst)}</Text> },
    { id: 'cess', header: G.cess, align: 'end', cell: (r) => <Text as="span">{r.taxable === undefined ? '' : '0.00'}</Text> },
  ];
  const docColumns: TableColumn<GstDoc>[] = [
    { id: 'date', header: G.invoiceDate, cell: (d) => <Text as="span">{d.date}</Text> },
    { id: 'number', header: G.invoiceNumber, cell: (d) => <Text as="span" weight="medium">{d.number}</Text> },
    { id: 'party', header: G.customerName, cell: (d) => <Text as="span" truncate>{d.party}</Text> },
    { id: 'gstin', header: G.gstin, cell: (d) => <Text as="span" tone="secondary">{d.gstin}</Text> },
    { id: 'pos', header: G.placeOfSupply, cell: (d) => <Text as="span">{placeLabel(d.placeOfSupply)}</Text> },
    { id: 'taxable', header: G.taxableValue, align: 'end', cell: (d) => <Text as="span">{fmt2(d.taxable)}</Text> },
    { id: 'igst', header: G.integrated, align: 'end', cell: (d) => <Text as="span">{fmt2(d.igst)}</Text> },
    { id: 'cgst', header: G.central, align: 'end', cell: (d) => <Text as="span">{fmt2(d.cgst)}</Text> },
    { id: 'sgst', header: G.state, align: 'end', cell: (d) => <Text as="span">{fmt2(d.sgst)}</Text> },
  ];
  return (
    <Stack gap={8}>
      <Table caption="GSTR-1" columns={sectionColumns} rows={rows} rowKey={(r) => r.key} />
      {open ? (
        <Stack gap={3}>
          <Text as="h3" size="body-lg" weight="medium">{GSTR1_SECTIONS.find((s) => s.id === open)?.label}</Text>
          <Table caption={open} columns={docColumns} rows={docs} rowKey={(d) => d.id}
            empty={<Text tone="secondary">{G.noTransactions}</Text>} />
        </Stack>
      ) : null}
    </Stack>
  );
}

/* ── Direct Filing Settings ───────────────────────────────────────────────── */

function FilingSettingsModal({ initial, onClose, onSave }: {
  initial: FilingSettings;
  onClose: () => void;
  onSave: (f: FilingSettings) => void;
}) {
  const [v, setV] = useState<FilingSettings>(initial);
  const [error, setError] = useState('');
  const set = (patch: Partial<FilingSettings>) => setV((cur) => ({ ...cur, ...patch }));
  const save = () => {
    if (!v.username.trim()) { setError(G.usernameEmpty); return; }
    onSave({ ...v, username: v.username.trim() });
  };
  return (
    <Modal
      open
      width="lg"
      title={G.settingsTitle}
      onRequestClose={onClose}
      primaryAction={{ label: 'Save', onSelect: save }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={12}>
        {error ? <Banner tone="danger">{error}</Banner> : null}
        <FormRow label={G.gstin}>
          {({ id }) => <InputField id={id} value={GSTIN} disabled />}
        </FormRow>
        <FormRow label={G.username} required error={error || undefined}>
          {({ id, required, error: invalid, describedBy }) => (
            <Stack gap={2}>
              <InputField id={id} required={required} error={invalid} aria-describedby={describedBy} value={v.username}
                onChange={(e) => { set({ username: e.target.value }); if (error) setError(''); }} />
              <Text size="caption" tone="secondary">{G.usernameHelp}</Text>
            </Stack>
          )}
        </FormRow>
        <FormRow label={G.reportingPeriod}>
          {() => (
            <RadioGroup label={G.reportingPeriod} hideLabel layout="inline" value={v.reportingPeriod}
              onChange={(n) => set({ reportingPeriod: n as FilingSettings['reportingPeriod'], qrmp: n === 'quarterly' ? v.qrmp : false })}
              options={[{ value: 'monthly', label: G.monthly }, { value: 'quarterly', label: G.quarterly }]} />
          )}
        </FormRow>
        {v.reportingPeriod === 'quarterly' ? (
          <FormRow label={G.qrmp}>
            {() => <Checkbox label={G.qrmpDesc} selection={v.qrmp ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ qrmp: n === 'checked' })} />}
          </FormRow>
        ) : null}
        <FormRow label={G.firstReturn}>
          {({ id }) => <Select id={id} value={v.firstReturn} options={RETURN_MONTHS} onChange={(n) => set({ firstReturn: n })} />}
        </FormRow>
        <FormRow label={G.approval}>
          {() => (
            <Stack gap={2}>
              <Checkbox label={G.approvalEnable} selection={v.approval ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ approval: n === 'checked' })} />
              <Text size="caption" tone="secondary">{G.approvalHelp}</Text>
            </Stack>
          )}
        </FormRow>
        <Banner tone="info">
          <Stack gap={2}>
            <Text size="body" weight="medium" tone="inherit">{G.notes}</Text>
            <Text size="body-sm" tone="inherit">1. {G.noteApi}</Text>
            <Text size="body-sm" tone="inherit">2. {G.noteFiling}</Text>
          </Stack>
        </Banner>
      </Stack>
    </Modal>
  );
}
