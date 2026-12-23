import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Button, ColumnConfig, DocumentPreview, Inline, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader,
  SplitView, Stack, StatusBadge, Surface, Table, Text, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, StatusBadgeStatus, StatusRibbonTone, TableColumn, TableSort,
} from '@canon';
import { QUOTES, QUOTE_COPY as Q, QUOTE_HELP, QUOTE_STATUS, QUOTE_VIEWS } from '../data/quotes';
import type { Quote, QuoteStatus } from '../data/quotes';
import { customerOf, billTo, docLines, docTotals, placeOfSupplyLine, txnTotal } from '../data/sales-doc';
import { ORG_BLOCK, emptyTxn, todayDdMmYyyy } from '../data/sales-txn';
import type { TxnValues } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  AC_DOWN, DELETE, EDIT, LU_COG, LU_EXPORT, LU_IMPORT, LU_MORE, MAIL, PDF, SHARE,
} from '../data/books-glyphs';
import { SalesTxnForm } from './SalesTxnForm';
import { SalesTxnDetails } from './SalesTxnDetails';

/**
 * QUOTES — Books' Sales → Quotes (zohobooks_web templates/estimates/list.hbs,
 * estimates/details.hbs, estimates/new.hbs; controllers/estimates/*), from @canon:
 *  · the list: "All Quotes ⌄" (Books' views), "+ New", the ⋯ menu (Import Quotes,
 *    Export Quotes, Export Current View, Preferences, Refresh List, Reset Column
 *    Width), Date · Quote Number · Reference Number · Customer Name · Status ·
 *    Amount with Books' status colours; bulk Mark As Sent / Delete; Books' intro
 *    when there are none;
 *  · a record opens beside the 360 list: Edit · Send · Share · PDF/Print ▾ ·
 *    Convert ▾ · ⋯ (Mark As Sent / Mark as Accepted / Mark as Declined, Clone,
 *    Delete), the "WHAT'S NEXT?" band on a draft, then the PDF view with the
 *    corner status ribbon;
 *  · New / Edit / Clone: the shared sales form (SalesTxnForm), Save as Draft /
 *    Save and Send / Cancel.
 */

const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caretSm = <Stack gap={0} className="size-icon-xs"><Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack></Stack>;

const TEXT: Record<QuoteStatus, string> = {
  draft: 'text-txn-draft', sent: 'text-txn-open', accepted: 'text-txn-accepted',
  declined: 'text-txn-rejected', invoiced: 'text-txn-accepted', expired: 'text-txn-overdue',
};
/**
 * The six quote states onto StatusBadge's families: a sent quote waits on the
 * customer (Active / in-flight), accepted and invoiced are Positive, declined is
 * Negative, a draft and an expired quote are Neutral / dormant.
 */
const TONE: Record<QuoteStatus, StatusBadgeStatus> = {
  draft: 'draft', sent: 'submitted', accepted: 'accepted', declined: 'failed', invoiced: 'success', expired: 'expired',
};
const RIBBON: Record<QuoteStatus, StatusRibbonTone> = {
  draft: 'draft', sent: 'open', accepted: 'accepted', declined: 'error', invoiced: 'success', expired: 'overdue',
};
const nextNumber = (rows: Quote[]) => `QT-${String(rows.reduce((m, q) => Math.max(m, Number(q.number.replace(/\D/g, '')) || 0), 0) + 1).padStart(6, '0')}`;

const toValues = (q: Quote): TxnValues => {
  const c = customerOf(q.customerId);
  return {
    customerId: q.customerId, placeOfSupply: c?.placeOfSupply ?? 'TN', number: q.number, reference: q.reference, date: q.date,
    second: q.expiry, salesperson: q.salesperson, subject: q.subject, paymentTerms: c?.paymentTerms ?? 'due_on_receipt',
    deliveryMethod: '', lines: q.lines, discount: q.discount, adjustment: q.adjustment, notes: q.notes, terms: q.terms,
  };
};

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function Quotes({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<Quote[]>(QUOTES);
  const [view, setView] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'date', label: 'Date', visible: true },
    { id: 'number', label: 'Quote Number', visible: true, locked: true },
    { id: 'reference', label: 'Reference Number', visible: true },
    { id: 'customer', label: 'Customer Name', visible: true },
    { id: 'status', label: 'Status', visible: true },
    { id: 'amount', label: 'Amount', visible: true },
  ]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);

  const list = useMemo(() => {
    const filtered = rows.filter((q) => view === 'all' || q.status === view);
    const stamp = (d: string) => d.split('/').reverse().join('');
    const key = (q: Quote) => (sort.columnId === 'amount' ? txnTotal(q.lines, q.discount, q.adjustment)
      : sort.columnId === 'number' ? q.number : sort.columnId === 'customer' ? customerOf(q.customerId)?.displayName ?? '' : stamp(q.date));
    return [...filtered].sort((a, b) => {
      const x = key(a); const y = key(b);
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.direction === 'asc' ? r : -r;
    });
  }, [rows, view, sort]);

  const setStatus = (ids: string[], status: QuoteStatus, message: string) => {
    setRows((all) => all.map((q) => (ids.includes(q.id) ? { ...q, status } : q)));
    setSelected(new Set());
    toast.success(message);
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((q) => !ids.includes(q.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(Q.deleted);
  };
  const exportCsv = (current: boolean) => {
    const src = current ? list : rows;
    const lines = [['Quote Date', 'Quote Number', 'Reference Number', 'Customer Name', 'Quote Status', 'Expiry Date', 'Total'],
      ...src.map((q) => [q.date, q.number, q.reference, customerOf(q.customerId)?.displayName ?? '', QUOTE_STATUS[q.status], q.expiry,
        txnTotal(q.lines, q.discount, q.adjustment).toFixed(2)])];
    const url = URL.createObjectURL(new Blob([lines.map((r) => r.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Quotes.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((q) => q.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    const number = form?.mode === 'edit' && base ? base.number : nextNumber(rows);
    const initial = base ? { ...toValues(base), number, ...(form?.mode === 'clone' ? { date: todayDdMmYyyy(), second: '' } : {}) }
      : emptyTxn(number, todayDdMmYyyy());
    return (
      <SalesTxnForm
        kind="quote"
        title={form?.mode === 'edit' ? Q.editQuote : Q.newQuote}
        initial={initial}
        onCancel={close}
        onSave={(v, mode) => {
          const status: QuoteStatus = mode === 'send' ? 'sent' : form?.mode === 'edit' && base ? base.status : 'draft';
          const next: Omit<Quote, 'id'> = {
            number: v.number, reference: v.reference, customerId: v.customerId, date: v.date, expiry: v.second,
            salesperson: v.salesperson, project: '', subject: v.subject, lines: v.lines.filter((l) => l.itemId),
            discount: v.discount, adjustment: v.adjustment, notes: v.notes, terms: v.terms, status,
          };
          let id = base?.id ?? '';
          if (form?.mode === 'edit' && base) {
            setRows((all) => all.map((q) => (q.id === base.id ? { ...q, ...next } : q)));
            toast.success(mode === 'send' ? Q.sent : Q.updated);
          } else {
            id = `qt-${Date.now()}`;
            setRows((all) => [{ id, ...next }, ...all]);
            toast.success(mode === 'send' ? Q.sent : Q.added);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: Q.importQuotes, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: Q.exportQuotes, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(false) },
    { id: 'export-v', label: 'Export Current View', onSelect: () => exportCsv(true) },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: glyph(LU_COG), onSelect: () => toast.info('Preferences open Settings → Quotes.') },
    { id: 'refresh', label: 'Refresh List', onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: 'Reset Column Width', onSelect: () => undefined },
  ];

  const viewLabel = (id: string) => (id === 'all' ? 'All Quotes' : `${QUOTE_VIEWS.find((v) => v.id === id)?.label ?? ''} Quotes`);
  const views = QUOTE_VIEWS.map((v) => ({ id: v.id, label: viewLabel(v.id) }));
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };
  const total = (q: Quote) => txnTotal(q.lines, q.discount, q.adjustment);
  const name = (q: Quote) => customerOf(q.customerId)?.displayName ?? '';

  const bulkActions = [
    { id: 'bulk', label: 'Bulk Update', onSelect: () => toast.info('Bulk Update opens Books\' field picker, which is not part of this preview.') },
    { id: 'sent', label: Q.markSent, onSelect: () => setStatus([...selected].filter((id) => rows.find((q) => q.id === id)?.status === 'draft'), 'sent', Q.markedSent) },
    { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
  ];
  const bulkIcons = [{ id: 'pdf', label: 'PDF', icon: 'pdf' as const, onSelect: () => window.print() }];

  const allColumns: TableColumn<Quote>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (q) => <Text as="span">{q.date}</Text> },
    {
      id: 'number', header: 'Quote Number', sortable: true,
      cell: (q) => (
        <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(q.id)}>{q.number}</Text>
      ),
    },
    { id: 'reference', header: 'Reference Number', cell: (q) => <Text as="span" tone="secondary">{q.reference}</Text> },
    {
      id: 'customer', header: 'Customer Name', sortable: true,
      cell: (q) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={name(q)} />
          <Text as="span" truncate>{name(q)}</Text>
        </Inline>
      ),
    },
    { id: 'status', header: 'Status', cell: (q) => <StatusBadge status={TONE[q.status]}>{QUOTE_STATUS[q.status]}</StatusBadge> },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (q) => <Text as="span" weight="medium">{formatINR(total(q))}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Quote> => Boolean(c));

  const open = openId ? rows.find((q) => q.id === openId) : undefined;

  const listHeader = (
    <PageChrome
      bar={selected.size ? (
        <ActionBar count={selected.size} total={list.length} iconActions={bulkIcons} actions={bulkActions} onClear={() => setSelected(new Set())} />
      ) : undefined}
    >
      <PageHeader
        type="list"
        title={viewLabel(view)}
        views={views}
        onViewChange={changeView}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
        trailing={[{
          id: 'more', label: 'More actions for Quotes', icon: 'more', ref: kebab, expanded: kebabOpen,
          onSelect: () => setKebabOpen((o) => !o),
        }]}
      />
    </PageChrome>
  );

  return (
    <>
      {open ? (
        <SplitView
          list={(
            <MiniList
              label="Quotes"
              items={list.map((q) => ({
                id: q.id, name: name(q), amount: formatINR(total(q)), meta: [q.number, q.date],
                status: QUOTE_STATUS[q.status], statusVariant: TONE[q.status],
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              bar={selected.size ? (
                <ActionBar density="compact" count={selected.size} total={list.length} actions={bulkActions}
                  onToggleAll={(all) => setSelected(all ? new Set(list.map((q) => q.id)) : new Set())}
                  onClear={() => setSelected(new Set())} />
              ) : undefined}
              views={views}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <QuoteDetails
            quote={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onStatus={(st, msg) => setStatus([open.id], st, msg)}
            onDelete={() => setConfirm([open.id])}
            onInfo={(m) => toast.info(m)}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          {listHeader}
          {rows.length === 0 ? (
            <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
              <ListIntro title={Q.emptyTitle} message={Q.emptyMessage} action={{ label: Q.emptyAction, onSelect: onCreate }} />
            </Stack>
          ) : (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
              <Table
                caption={`${viewLabel(view)} — ${list.length} records`}
                columns={columns}
                rows={list}
                rowKey={(q) => q.id}
                sort={sort}
                onSortChange={setSort}
                placement="page"
                onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
                selection={{ selected, onChange: setSelected, allLabel: `Select all ${list.length} quotes`, rowLabel: (q) => `Select ${q.number}, ${name(q)}` }}
                empty={<Text tone="secondary">There are no quotes in this view.</Text>}
              />
            </Surface>
          )}
        </Stack>
      )}

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More actions for Quotes" entries={kebabEntries} />
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout} onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete quote"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{confirm && confirm.length > 1 ? `Are you sure you want to delete the ${confirm.length} selected quotes?` : Q.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

function QuoteDetails({ quote: q, onClose, onEdit, onClone, onStatus, onDelete, onInfo }: {
  quote: Quote;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onStatus: (s: QuoteStatus, message: string) => void;
  onDelete: () => void;
  onInfo: (m: string) => void;
}) {
  const pdfRef = useRef<HTMLButtonElement>(null);
  const convRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<'pdf' | 'conv' | 'more' | null>(null);
  const toggle = (m: 'pdf' | 'conv' | 'more') => setMenu((cur) => (cur === m ? null : m));
  const send = () => onStatus(q.status === 'draft' ? 'sent' : q.status, Q.sent);
  const locked = q.status === 'invoiced';

  const moreEntries: MenuEntry[] = [
    ...(q.status === 'draft' ? [{ id: 'sent', label: Q.markSent, onSelect: () => onStatus('sent', Q.markedSent) }] : []),
    ...(q.status === 'sent' || q.status === 'expired' || q.status === 'declined'
      ? [{ id: 'acc', label: Q.markAccepted, onSelect: () => onStatus('accepted', Q.accepted) }] : []),
    ...(q.status === 'sent' || q.status === 'expired' || q.status === 'accepted'
      ? [{ id: 'dec', label: Q.markDeclined, onSelect: () => onStatus('declined', Q.declined) }] : []),
    { id: 'clone', label: 'Clone', onSelect: onClone },
    { separator: true },
    { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
  ];

  return (
    <SalesTxnDetails
      number={q.number}
      onClose={onClose}
      toolbar={(
        <>
          {!locked ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button> : null}
          <Button emphasis="secondary" size="sm" icon={glyph(MAIL)} onClick={send}>Send</Button>
          <Button emphasis="secondary" size="sm" icon={glyph(SHARE)} onClick={() => onInfo('Share creates a public link to the quote; it is not part of this preview.')}>Share</Button>
          <Button ref={pdfRef} emphasis="secondary" size="sm" icon={glyph(PDF)} iconRight={caretSm}
            aria-haspopup="menu" aria-expanded={menu === 'pdf'} onClick={() => toggle('pdf')}>PDF/Print</Button>
          {!locked ? (
            <Button ref={convRef} emphasis="secondary" size="sm" iconRight={caretSm}
              aria-haspopup="menu" aria-expanded={menu === 'conv'} onClick={() => toggle('conv')}>Convert</Button>
          ) : null}
          <Button ref={moreRef} emphasis="secondary" size="sm" icon={glyph(LU_MORE)} label="More"
            aria-haspopup="menu" aria-expanded={menu === 'more'} onClick={() => toggle('more')} />
        </>
      )}
      next={q.status === 'draft' ? {
        description: Q.sendDesc,
        primary: { label: Q.sendTitle, onSelect: send },
        secondary: { label: Q.markSent, onSelect: () => onStatus('sent', Q.markedSent) },
      } : null}
    >
      <Menu anchor={pdfRef} open={menu === 'pdf'} onClose={() => setMenu(null)} label="PDF/Print" entries={[
        { id: 'pdf', label: 'PDF', onSelect: () => window.print() },
        { id: 'print', label: 'Print', onSelect: () => window.print() },
      ]} />
      <Menu anchor={convRef} open={menu === 'conv'} onClose={() => setMenu(null)} label="Convert" entries={[
        { id: 'inv', label: Q.convertInvoice, onSelect: () => onStatus('invoiced', Q.converted) },
        { id: 'so', label: Q.convertSo, onSelect: () => onInfo(Q.convertedSo) },
      ]} />
      <Menu anchor={moreRef} open={menu === 'more'} onClose={() => setMenu(null)} align="end" label="More" entries={moreEntries} />
      <Inline gap={2} align="center">
        <Text as="span" size="body-sm" tone="secondary">Status:</Text>
        <Stack gap={0} className={TEXT[q.status]}>
          <Text as="span" size="body-sm" weight="semibold" tone="inherit" className="uppercase">{QUOTE_STATUS[q.status]}</Text>
        </Stack>
        <Text as="span" size="body-sm" tone="secondary" className="max-w-txn-totals truncate" title={QUOTE_HELP[q.status]}>— {QUOTE_HELP[q.status]}</Text>
      </Inline>
      <DocumentPreview
        ribbon={{ label: QUOTE_STATUS[q.status], tone: RIBBON[q.status] }}
        org={ORG_BLOCK}
        title="Quote"
        number={`# ${q.number}`}
        billTo={billTo(q.customerId)}
        meta={[
          { label: 'Quote Date', value: q.date },
          ...(q.expiry ? [{ label: 'Expiry Date', value: q.expiry }] : []),
          ...(q.reference ? [{ label: 'Reference#', value: q.reference }] : []),
          ...(q.salesperson ? [{ label: 'Sales person', value: q.salesperson }] : []),
          { label: 'Place Of Supply', value: placeOfSupplyLine(q.customerId) },
        ]}
        lines={docLines(q.lines)}
        totals={docTotals(q.lines, q.discount, q.adjustment)}
        notes={q.notes}
        terms={q.terms}
      />
    </SalesTxnDetails>
  );
}
