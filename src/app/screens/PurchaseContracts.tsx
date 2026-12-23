import { useMemo, useRef, useState } from 'react';
import {
  Avatar, Button, ColumnConfig, DescriptionList, EntityStatus, Field, Inline, Menu, MiniList, Modal, PageChrome,
  PageHeader, SplitView, Stack, StatusBadge, Surface, Table, Tabs, Text, Textarea, WhatsNext, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, StatusBadgeStatus, TableColumn, TableSort } from '@canon';
import {
  PC_BADGE, PC_COPY as C, PC_STATUS_LABEL, PC_TOASTS, PC_VIEWS, nextPurchaseContractNumber,
} from '../data/purchaseagreements';
import type { PurchaseContract, PurchaseContractStatus } from '../data/purchaseagreements';
import type { ContractItem } from '../data/salescontracts';
import { ITEMS } from '../data/items';
import { paymentTermLabel } from '../data/customers';
import { TODAY } from '../data/invoices';
import { formatINR } from '../data/home';
import { logNow } from './useContracts';
import { updatePayables, usePayables, vendorName, vendorOf } from './usePayables';
import { ActionBand, MenuButton } from './salesParts';
import { glyph, sparkle } from './salesKit';
import { PurchaseContractForm } from './NewPurchaseAgreement';
import {
  CLOSE, CLOSE_FILLED, CONVERT, DELETE, EDIT, INFINITY, LU_MORE, LU_REFRESH, MAIL, SUBMIT_APPROVAL,
} from '../data/books-glyphs';

/**
 * PURCHASES → PURCHASE CONTRACTS — Books' Purchase Contracts module (zohobooks_web
 * templates/purchasecontracts/list.hbs, list/details.hbs, new.hbs,
 * controllers/purchasecontracts/list.ts, list/details.ts `menuActionsList` /
 * `navTabList` / `whatsNextObj`), the twin of Sales Contracts, composed from @canon:
 *  · the list: "All Purchase Contracts ⌄" (Draft / Published / Active / On Hold /
 *    Terminated / Expired), "+ New", ⋯ Refresh List; Contract Name · Purchase
 *    Contract# · Vendor Name · Status (Books' text colours) · End Date ("Never
 *    Expires") · Contract Value; Books has no intro page here — an empty list
 *    shows "There are no purchase contracts";
 *  · a contract beside the 360 list, in Books' ERP details layout: the title and
 *    #number, the action bar (Edit · Publish · Create Purchase Order · Mark as On
 *    Hold · Terminate · Delete, in the states Books shows them), the on-hold /
 *    terminated reason banner, WHAT'S NEXT? (Create a Purchase Order for this
 *    contract), the vendor card with the fold badge (`EntityStatus`), Contract
 *    Value and Payment Term Type, then the tabs — Overview, Contract Items,
 *    Related Transactions (Filter By Purchase Orders / Bills), Activity Logs;
 *  · New / Edit (NewPurchaseAgreement.tsx), the Publish, On Hold, Terminate and
 *    Delete dialogs.
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string, create?: boolean) => void;
}

type Confirm = { kind: 'delete' | 'publish' | 'terminate' | 'onhold'; id: string } | null;

const money = (v: string) => (v.trim() ? formatINR(Number(v) || 0) : '');
const log = (text: string) => logNow(text, 'Jenner Dopeson', TODAY);

/**
 * The six purchase contract states onto the badge: Published is approved and
 * not yet in use, Active is in flight, On Hold waits on someone, Terminated was
 * cancelled before its end, Expired ran out, Draft is dormant.
 */
const PC_TONE: Record<PurchaseContractStatus, StatusBadgeStatus> = {
  draft: 'draft', published: 'approved', active: 'in-progress', onhold: 'pending', terminated: 'cancelled', expired: 'expired',
};
/** dd/MM/yyyy → a sortable yyyyMMdd. */
const dayKey = (d: string) => d.split('/').reverse().join('');

export function PurchaseContracts({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const { contracts: rows } = usePayables();
  const [view, setView] = useState('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'number', direction: 'desc' });
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'name', label: C.colName, visible: true },
    { id: 'number', label: C.colNumber, visible: true, locked: true },
    { id: 'vendor', label: C.colVendor, visible: true },
    { id: 'status', label: C.colStatus, visible: true },
    { id: 'end', label: C.colEnd, visible: true },
    { id: 'total', label: C.colTotal, visible: true },
  ]);

  const list = useMemo(() => rows.filter((r) => view === 'all' || r.status === view), [rows, view]);
  const setRows = (fn: (all: PurchaseContract[]) => PurchaseContract[]) => updatePayables((st) => ({ contracts: fn(st.contracts) }));
  const move = (id: string, status: PurchaseContractStatus, text: string, message: string, extra: Partial<PurchaseContract> = {}) => {
    setRows((all) => all.map((r) => (r.id === id ? { ...r, ...extra, status, logs: [log(text), ...r.logs] } : r)));
    toast.success(message);
  };

  /* ── the form ──────────────────────────────────────────────────────────── */
  if (creating || editId) {
    const base = editId ? rows.find((r) => r.id === editId) : undefined;
    const close = () => { setEditId(null); if (creating) onCreateDone(); };
    return (
      <PurchaseContractForm
        initial={base}
        number={base?.number ?? nextPurchaseContractNumber(rows)}
        onCancel={close}
        onSave={(pc, publish) => {
          const status: PurchaseContractStatus = publish ? 'published' : (base?.status ?? 'draft');
          const extra = publish ? [log('Purchase Contract published.')] : [];
          let id = pc.id;
          if (base) {
            setRows((all) => all.map((r) => (r.id === pc.id ? { ...pc, status, logs: [...extra, log('Purchase Contract updated.'), ...base.logs] } : r)));
            toast.success(publish ? PC_TOASTS.published : PC_TOASTS.updated);
          } else {
            id = `pc-${Date.now()}`;
            setRows((all) => [{ ...pc, id, status, logs: [...extra, log('Purchase Contract created.')] }, ...all]);
            toast.success(publish ? PC_TOASTS.published : PC_TOASTS.created);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  /* ── list ──────────────────────────────────────────────────────────────── */
  const kebabEntries: MenuEntry[] = [
    { id: 'refresh', label: C.refresh, icon: glyph(LU_REFRESH), onSelect: () => setView((v) => v) },
  ];
  const viewLabel = PC_VIEWS.find((v) => v.id === view)?.label ?? PC_VIEWS[0].label;

  //  Sort on the VALUE, never on the rendered cell — dates as yyyyMMdd, values as numbers.
  const sorted = [...list].sort((a, b) => {
    const key = (r: PurchaseContract): string | number => ({
      name: r.title, number: r.number, vendor: vendorName(r.vendorId), status: PC_STATUS_LABEL[r.status],
      end: r.neverExpires ? '99999999' : dayKey(r.endDate), total: Number(r.total) || 0,
    }[sort.columnId] ?? r.number);
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  const allColumns: TableColumn<PurchaseContract>[] = [
    { id: 'name', header: C.colName, sortable: true, cell: (r) => <Text as="span" truncate>{r.title}</Text> },
    {
      //  The identifying column is the way in — a real link, `primary/text`.
      id: 'number', header: C.colNumber, sortable: true,
      cell: (r) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(r.id)}>{r.number}</Text>,
    },
    {
      id: 'vendor', header: C.colVendor, sortable: true,
      cell: (r) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={vendorName(r.vendorId)} />
          <Text as="span" truncate>{vendorName(r.vendorId)}</Text>
        </Inline>
      ),
    },
    { id: 'status', header: C.colStatus, sortable: true, cell: (r) => <StatusBadge status={PC_TONE[r.status]}>{PC_STATUS_LABEL[r.status]}</StatusBadge> },
    {
      id: 'end', header: C.colEnd, sortable: true,
      cell: (r) => (r.neverExpires ? <Text as="span" tone="tertiary">{C.neverExpires}</Text> : <Text as="span">{r.endDate}</Text>),
    },
    { id: 'total', header: C.colTotal, align: 'end', sortable: true, cell: (r) => <Text as="span" weight="medium">{money(r.total)}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id))
    .filter((c): c is TableColumn<PurchaseContract> => Boolean(c));

  const open = openId ? rows.find((r) => r.id === openId) : undefined;
  const target = confirm ? rows.find((r) => r.id === confirm.id) : undefined;
  const askReason = (kind: 'terminate' | 'onhold', id: string) => { setReason(''); setReasonError(false); setConfirm({ kind, id }); };

  return (
    <>
      {open ? (
        //  The mini list is where the user came from (CLAUDE.md "Every detail view…").
        <SplitView
          list={(
            <MiniList
              label={C.title}
              items={sorted.map((r) => ({
                id: r.id, name: r.title, amount: money(r.total), meta: [`#${r.number}`, vendorName(r.vendorId)],
                status: PC_STATUS_LABEL[r.status], statusVariant: PC_TONE[r.status],
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              views={PC_VIEWS}
              viewId={view}
              onViewChange={setView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <PurchaseContractDetails
            key={open.id}
            pc={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setEditId(open.id)}
            onPublish={() => setConfirm({ kind: 'publish', id: open.id })}
            onCreatePo={() => { toast.info(`Purchase Orders keep their own list — pick ${vendorName(open.vendorId)} and the contract's items there.`); onNavigate('purchase-orders', true); }}
            onOnHold={() => askReason('onhold', open.id)}
            onTerminate={() => askReason('terminate', open.id)}
            onDelete={() => setConfirm({ kind: 'delete', id: open.id })}
          />
        </SplitView>
      ) : (
        <>
          <PageChrome>
            <PageHeader
              type="list"
              title={viewLabel}
              views={PC_VIEWS}
              onViewChange={setView}
              viewMenuOpen={viewMenuOpen}
              onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
              cta={{ label: C.newLabel, icon: 'plus', onSelect: onCreate }}
              trailing={[{
                id: 'more', label: 'More actions for Purchase Contracts', icon: 'more', ref: kebab, expanded: kebabOpen,
                onSelect: () => setKebabOpen((o) => !o),
              }]}
            />
          </PageChrome>
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
            <Table
              caption={`${viewLabel} — ${sorted.length} records`}
              columns={columns}
              rows={sorted}
              rowKey={(r) => r.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              //  Books has no intro page here — an empty list says so in the table.
              empty={<Text tone="secondary">{C.noData}</Text>}
            />
          </Surface>
          <ColumnConfig
            open={configOpen}
            onClose={() => setConfigOpen(false)}
            items={layout}
            onSave={(next) => { setLayout(next); setConfigOpen(false); }}
          />
        </>
      )}

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More Actions" entries={kebabEntries} />

      <Modal
        open={confirm?.kind === 'delete' || confirm?.kind === 'publish'}
        variant="confirm"
        width="sm"
        title={confirm?.kind === 'publish' ? C.publishTitle : C.deleteTitle}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: confirm?.kind === 'publish' ? C.publish : C.confirm,
          onSelect: () => {
            if (!confirm) return;
            if (confirm.kind === 'publish') {
              move(confirm.id, 'published', 'Purchase Contract published.', PC_TOASTS.published, { reason: '' });
            } else {
              setRows((all) => all.filter((r) => r.id !== confirm.id));
              if (openId === confirm.id) setOpenId(null);
              toast.success(PC_TOASTS.deleted);
            }
            setConfirm(null);
          },
        }}
        secondaryAction={{ label: C.cancel, onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{confirm?.kind === 'publish' ? C.publishConfirm : C.deleteConfirm}</Text>
      </Modal>

      <Modal
        open={confirm?.kind === 'terminate' || confirm?.kind === 'onhold'}
        width="sm"
        title={confirm?.kind === 'onhold' ? C.markOnHold : C.terminate}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: C.confirm,
          onSelect: () => {
            if (!confirm || !target) return;
            if (!reason.trim()) { setReasonError(true); return; }
            if (confirm.kind === 'onhold') {
              move(target.id, 'onhold', 'Purchase Contract marked as on hold.', PC_TOASTS.onHold, { reason: reason.trim() });
            } else {
              move(target.id, 'terminated', 'Purchase Contract terminated.', PC_TOASTS.terminated, { reason: reason.trim() });
            }
            setConfirm(null);
          },
        }}
        secondaryAction={{ label: C.cancel, onSelect: () => setConfirm(null) }}
      >
        <Stack gap={4}>
          <Text size="body">{confirm?.kind === 'onhold' ? C.onHoldDesc : C.terminateDesc}</Text>
          <Field label={confirm?.kind === 'onhold' ? C.onHoldReason : C.terminateReason} required error={reasonError}>
            {({ id, required, error, describedBy }) => (
              <Textarea id={id} rows={3} required={required} error={error} aria-describedby={describedBy} value={reason}
                onChange={(e) => { setReason(e.target.value); setReasonError(false); }} />
            )}
          </Field>
        </Stack>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

interface ItemRow { key: string; item?: ContractItem; unit: string; method: string; start: string; end: string; volume: boolean; price: string }

function PurchaseContractDetails({ pc, onClose, onEdit, onPublish, onCreatePo, onOnHold, onTerminate, onDelete }: {
  pc: PurchaseContract;
  onClose: () => void;
  onEdit: () => void;
  onPublish: () => void;
  onCreatePo: () => void;
  onOnHold: () => void;
  onTerminate: () => void;
  onDelete: () => void;
}) {
  const [tab, setTab] = useState('overview');
  const [filter, setFilter] = useState<'po' | 'bill'>('po');
  const vendor = vendorOf(pc.vendorId);
  const live = pc.status === 'published' || pc.status === 'active';
  //  Books lists Related Transactions once a contract can have any (navTabList).
  const related = pc.status !== 'draft';
  const tabs = [
    { id: 'overview', label: C.overview }, { id: 'items', label: C.items },
    ...(related ? [{ id: 'related', label: C.related }] : []), { id: 'logs', label: C.logs },
  ];
  const active = tabs.some((t) => t.id === tab) ? tab : 'overview';

  const fields = [
    { label: C.contractNo, value: pc.number },
    { label: C.contractName, value: pc.title },
    { label: C.reference, value: pc.reference || '-' },
    { label: C.currency, value: pc.currency },
    { label: C.contractValue, value: money(pc.total) || '-' },
    { label: C.contractStart, value: pc.startDate || '-' },
    { label: C.contractEnd, value: pc.neverExpires ? C.neverExpires : pc.endDate || '-' },
    { label: C.paymentTerms, value: paymentTermLabel(pc.paymentTerms) || '-' },
    { label: C.reminder, value: pc.reminder || '-' },
    { label: C.location, value: pc.location || '-' },
  ];
  const itemRows: ItemRow[] = pc.items.flatMap((it) => it.tiers.map((t, i) => ({
    key: t.key, item: i === 0 ? it : undefined, unit: i === 0 ? it.unit : '', method: i === 0 ? (it.method === 'volume' ? 'Volume Pricing' : 'Unit Pricing') : '',
    start: t.start, end: t.end, volume: it.method === 'volume', price: formatINR(Number(t.price) || 0),
  })));
  const banner = pc.status === 'terminated' ? C.terminateReason : pc.status === 'onhold' ? C.onHoldReason : '';

  const card = 'shadow-erp-card';
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Stack gap={0} className="min-w-0">
          <Text as="h2" size="heading" weight="regular">{pc.title}</Text>
          <Text size="body-sm" tone="secondary">#{pc.number}</Text>
        </Stack>
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
      </Inline>
      <ActionBand>
        {pc.status === 'draft' ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>{C.edit}</Button> : null}
        {pc.status === 'draft' || pc.status === 'onhold'
          ? <Button emphasis="secondary" size="sm" icon={glyph(SUBMIT_APPROVAL)} onClick={onPublish}>{C.publish}</Button> : null}
        {live ? <Button emphasis="secondary" size="sm" icon={glyph(CONVERT)} onClick={onCreatePo}>{C.createPo}</Button> : null}
        {live || pc.status === 'onhold' ? (
          <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={[
            ...(live ? [{ id: 'onhold', label: C.markOnHold, onSelect: onOnHold }] : []),
            { id: 'terminate', label: C.terminate, onSelect: onTerminate },
            { separator: true },
            { id: 'delete', label: C.delete, icon: glyph(DELETE), onSelect: onDelete },
          ]} />
        ) : pc.status !== 'expired' ? <Button emphasis="secondary" size="sm" icon={glyph(DELETE)} onClick={onDelete}>{C.delete}</Button> : null}
      </ActionBand>

      <Stack gap={0} className="flex-1 min-h-0 overflow-auto bg-contract-body">
        {banner ? (
          <Inline gap={3} align="center" className="px-10 py-bs-3 bg-contract-banner">
            <Stack gap={0} className="flex-none size-icon-sm text-contract-banner-icon">{CLOSE_FILLED}</Stack>
            <Inline gap={1} align="center" wrap>
              <Stack gap={0} className="text-contract-banner-text">
                <Text as="span" size="body" weight="medium" tone="inherit">{banner}</Text>
              </Stack>
              <Text as="span" size="body">: {pc.reason}</Text>
            </Inline>
          </Inline>
        ) : null}

        <Stack gap={10} className="p-10">
          {live ? (
            <WhatsNext icon={sparkle} description={C.createPoDesc} primary={{ label: C.createPo, onSelect: onCreatePo }} />
          ) : null}
          <Surface tone="default" radius="card" pad={0} className={`relative ${card}`}>
            <EntityStatus label={PC_STATUS_LABEL[pc.status]} tone={PC_BADGE[pc.status]} />
            <Inline gap={10} align="center" className="px-10 pt-12 pb-10">
              <Inline gap={4} align="center" className="flex-1 min-w-0">
                <Avatar name={vendorName(pc.vendorId)} size="md" />
                <Stack gap={1} className="min-w-0">
                  <Stack gap={0} className="text-books-15"><Text size="inherit" weight="medium">{vendorName(pc.vendorId)}</Text></Stack>
                  <Inline gap={2} align="center">
                    <Stack gap={0} className="flex-none size-icon-xs text-text-secondary">{MAIL}</Stack>
                    <Text size="body" tone="secondary">{vendor?.email || '-'}</Text>
                  </Inline>
                </Stack>
              </Inline>
              <Stack gap={1} className="flex-1 min-w-0">
                <Text size="body-sm" tone="secondary">{C.value}</Text>
                <Stack gap={0} className="text-books-15"><Text size="inherit" weight="semibold">{money(pc.total) || '-'}</Text></Stack>
              </Stack>
              <Stack gap={1} className="flex-1 min-w-0">
                <Text size="body-sm" tone="secondary">{C.termType}</Text>
                <Stack gap={0} className="text-books-15"><Text size="inherit" weight="semibold">{paymentTermLabel(pc.paymentTerms) || '-'}</Text></Stack>
              </Stack>
            </Inline>
          </Surface>

          <Surface tone="default" radius="card" pad={0} className={`overflow-hidden ${card}`}>
            <Tabs items={tabs} size="md" labels="plain" label={`${pc.title} details`} value={active} onChange={setTab}>
              {active === 'overview' ? (
                <Stack gap={8} className="px-15 pb-bs-6">
                  <Text as="h3" size="body-lg" weight="medium">{C.details}</Text>
                  <Inline gap={20} align="start">
                    <DescriptionList layout="inline" items={fields.filter((_, i) => i % 2 === 0)} className="flex-1 min-w-0" />
                    <DescriptionList layout="inline" items={fields.filter((_, i) => i % 2 === 1)} className="flex-1 min-w-0" />
                  </Inline>
                  <Stack gap={2}>
                    <Text as="h3" size="subheading" weight="medium">{C.notes}</Text>
                    <Text size="body">{pc.notes || '-'}</Text>
                  </Stack>
                </Stack>
              ) : active === 'items' ? (
                <Stack gap={5} className="px-15 pb-bs-6">
                  <Text as="h3" size="subheading" weight="medium">{C.itemsList}</Text>
                  <Table
                    caption={C.items}
                    columns={[
                      {
                        id: 'item', header: 'Item Name',
                        cell: (r: ItemRow) => (r.item ? (
                          <Stack gap={2}>
                            <Text size="body">{ITEMS.find((x) => x.id === r.item?.itemId)?.name}</Text>
                            {r.item.description ? <Text size="body-sm" tone="secondary">{r.item.description}</Text> : null}
                          </Stack>
                        ) : null),
                      },
                      { id: 'unit', header: 'Unit', cell: (r: ItemRow) => <Text as="span">{r.unit}</Text> },
                      { id: 'method', header: 'Pricing Method', cell: (r: ItemRow) => <Text as="span">{r.method}</Text> },
                      {
                        id: 'range', header: 'Quantity Range',
                        cell: (r: ItemRow) => (r.volume ? (
                          <Inline gap={2} align="center">
                            <Text as="span" size="body">{r.start} -</Text>
                            {r.end ? <Text as="span" size="body">{r.end}</Text> : <Stack gap={0} className="w-icon-sm h-icon-xs">{INFINITY}</Stack>}
                          </Inline>
                        ) : null),
                      },
                      { id: 'price', header: 'Price', align: 'end', cell: (r: ItemRow) => <Text as="span" weight="medium">{r.price}</Text> },
                    ]}
                    rows={itemRows}
                    rowKey={(r) => r.key}
                  />
                </Stack>
              ) : active === 'related' ? (
                <Stack gap={5} className="px-15 pb-bs-6">
                  <Inline gap={0}>
                    <MenuButton label={`${C.filterBy}: ${filter === 'po' ? C.purchaseOrders : C.bills}`} entries={[
                      { id: 'po', label: C.purchaseOrders, onSelect: () => setFilter('po') },
                      { id: 'bill', label: C.bills, onSelect: () => setFilter('bill') },
                    ]} />
                  </Inline>
                  <Table
                    caption={C.related}
                    columns={[
                      { id: 'number', header: filter === 'po' ? 'Purchase Order#' : 'Bill#', cell: (r: { id: string }) => <Text as="span">{r.id}</Text> },
                      { id: 'date', header: 'Date', cell: () => null },
                      { id: 'status', header: 'Status', cell: () => null },
                      { id: 'amount', header: 'Amount', align: 'end', cell: () => null },
                    ]}
                    rows={[] as { id: string }[]}
                    rowKey={(r) => r.id}
                    empty={<Text tone="secondary">{C.noTxns}</Text>}
                  />
                </Stack>
              ) : (
                <Stack gap={0} className="px-15 pb-bs-6">
                  {pc.logs.map((l, i) => (
                    <Inline key={`${l.date}-${l.time}-${i}`} gap={10} align="start" className="py-bs-3 border-0 border-b border-solid border-list-rule">
                      <Stack gap={1} className="flex-none w-field-label">
                        <Text size="body">{l.date}</Text>
                        <Text size="body-sm" tone="secondary">{l.time}</Text>
                      </Stack>
                      <Stack gap={1} className="flex-1 min-w-0">
                        <Text size="body">{l.text}</Text>
                        <Text size="body-sm" tone="secondary">by {l.by}</Text>
                      </Stack>
                    </Inline>
                  ))}
                </Stack>
              )}
            </Tabs>
          </Surface>
        </Stack>
      </Stack>
    </Stack>
  );
}
