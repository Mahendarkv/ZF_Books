import { useMemo, useRef, useState } from 'react';
import {
  Avatar, Banner, Button, CreatePage, DocumentPreview, FormRow, FormSection, Inline, InputField, ListIntro, Menu, Modal,
  PageHeader, ProductTable, RadioGroup, Select, Stack, StatusBadge, Text, Textarea, useToast,
} from '@canon';
import type { MenuEntry, StatusBadgeStatus, StatusRibbonTone, TableSort } from '@canon';
import { PO_COPY as P, PO_STATUS, PO_VIEWS, PURCHASE_ORDERS, SHIPMENT_PREFERENCES } from '../data/purchaseorders';
import type { PoStatus, PurchaseOrder } from '../data/purchaseorders';
import type { Progress } from '../data/salesorders';
import { VENDOR_OPTIONS, vendorOf } from '../data/vendors';
import { CUSTOMERS, ORG_STATE, PAYMENT_TERMS, PLACE_OPTIONS, gstTreatmentLabel, paymentTermLabel, placeLabel } from '../data/customers';
import { ITEMS } from '../data/items';
import { ORG_BLOCK, TERMS_PLACEHOLDER, computeTotals, taxFor, todayDdMmYyyy } from '../data/sales-txn';
import type { TxnLine } from '../data/sales-txn';
import { addressLines, docLines, docTotals, txnTotal } from '../data/sales-doc';
import { formatINR } from '../data/home';
import {
  DELETE, EDIT, LU_COG, LU_EXPORT, LU_IMPORT, LU_MORE, MAIL, PDF, TICK_BADGE,
} from '../data/books-glyphs';
import { caret, downloadCsv, glyph, newLine } from './salesKit';
import { PurchaseListPage } from './purchaseList';
import type { PurchaseColumn } from './purchaseList';
import { dateKey, sortRows } from './purchaseSort';
import { fromRows, lineColumns, rowMenu, toRows, totalRows } from './purchaseLines';
import { SalesTxnDetails } from './SalesTxnDetails';

/**
 * PURCHASE ORDERS — Books' Purchases → Purchase Orders (zohobooks_web
 * templates/purchaseorders/list.hbs, list/details.hbs, new.hbs), from @canon,
 * the purchase twin of Sales Orders:
 *  · the list: "All Purchase Orders ⌄" (Books' views), "+ New", the ⋯ menu,
 *    Date · Purchase Order# · Reference# · Vendor Name · Status · Billed Status ·
 *    Amount · Delivery Date — Billed Status as Books' empty / half / full
 *    progress dot; bulk Bulk Update / PDF / Mark as Issued / Delete; Books'
 *    "Start Managing Your Purchase Activities!" intro;
 *  · details: Edit · Send · PDF/Print ▾ · Convert to Bill · ⋯ (Mark as Issued /
 *    Mark as Canceled, Clone, Delete), the "WHAT'S NEXT?" band on a draft, the
 *    Bill status line and the PDF view — Vendor Address and Deliver To;
 *  · New / Edit / Clone: Vendor Name (its address and GST facts), Source and
 *    Destination of Supply, Delivery Address (Organization / Customer),
 *    Purchase Order#, Reference#, Date, Delivery Date, Payment Terms, Shipment
 *    Preference, the item table at purchase rates, notes and totals, Terms &
 *    Conditions; Save as Draft / Save and Send / Cancel. A purchase order posts
 *    nothing — it is a promise to buy, so it never touches the ledger.
 */

/** Four order states onto the badge's fourteen, by §2.1.8's families. */
const PO_TONE: Record<PoStatus, StatusBadgeStatus> = { draft: 'draft', issued: 'in-progress', closed: 'success', cancelled: 'cancelled' };
const BILLED_TONE: Record<Progress, StatusBadgeStatus> = { none: 'pending', partial: 'in-progress', full: 'success' };
const RIBBON: Record<PoStatus, StatusRibbonTone> = { draft: 'draft', issued: 'open', closed: 'success', cancelled: 'void' };
const BILLED: Record<Progress, string> = { none: 'Yet to Be Billed', partial: 'Partially Billed', full: 'Billed' };
const nextNumber = (rows: PurchaseOrder[]) => `PO-${String(rows.reduce((m, p) => Math.max(m, Number(p.number.replace(/\D/g, '')) || 0), 0) + 1).padStart(5, '0')}`;
const poTotal = (p: PurchaseOrder) => txnTotal(p.lines, p.discount, p.adjustment);
const vendorName = (id: string) => vendorOf(id)?.displayName ?? '';
const parse = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy || 0, (mm || 1) - 1, dd || 1).getTime(); };
const stateName = (code: string) => placeLabel(code).replace(/^\[(\w+)\] - (.*)$/, '$2');
const ORG_DELIVERY = { name: ORG_BLOCK.name, lines: ['Tamil Nadu', 'India'] };

const deliverTo = (p: Pick<PurchaseOrder, 'deliverTo' | 'deliverCustomerId'>) => {
  if (p.deliverTo === 'customer') {
    const c = CUSTOMERS.find((x) => x.id === p.deliverCustomerId);
    if (c) return { name: c.displayName, lines: addressLines(c.shipping.street1 ? c.shipping : c.billing) };
  }
  return ORG_DELIVERY;
};
const vendorAddress = (vendorId: string) => {
  const v = vendorOf(vendorId);
  return v ? { name: v.displayName, lines: [...addressLines(v.billing), ...(v.gstin ? [`GSTIN ${v.gstin}`] : [])] } : undefined;
};

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate?: (section: string, create?: boolean) => void;
}

export function PurchaseOrders({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<PurchaseOrder[]>(PURCHASE_ORDERS);
  const [view, setView] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);

  const list = useMemo(() => {
    const filtered = rows.filter((p) => {
      switch (view) {
        case 'all': return true;
        case 'billed': return p.billed === 'full';
        case 'partially_billed': return p.billed === 'partial';
        case 'tobebilled': return p.status === 'issued' && p.billed !== 'full';
        default: return p.status === view;
      }
    });
    return sortRows(filtered, sort, (p, col) => ({
      date: dateKey(p.date), number: p.number, reference: p.reference, vendor: vendorName(p.vendorId),
      status: PO_STATUS[p.status], billed: BILLED[p.billed], amount: poTotal(p), delivery: dateKey(p.deliveryDate),
    }[col] ?? dateKey(p.date)));
  }, [rows, view, sort]);

  const patch = (ids: string[], p: Partial<PurchaseOrder>, message: string) => {
    setRows((all) => all.map((x) => (ids.includes(x.id) ? { ...x, ...p } : x)));
    setSelected(new Set());
    toast.success(message);
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((p) => !ids.includes(p.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(P.deleted);
  };
  const exportCsv = (current: boolean) => downloadCsv('Purchase_Orders.csv',
    ['Purchase Order Date', 'Purchase Order Number', 'Reference#', 'Vendor Name', 'Purchase Order Status', 'Delivery Date', 'Total'],
    (current ? list : rows).map((p) => [p.date, p.number, p.reference, vendorName(p.vendorId), PO_STATUS[p.status], p.deliveryDate, poTotal(p).toFixed(2)]));

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((p) => p.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    const number = form?.mode === 'edit' && base ? base.number : nextNumber(rows);
    const initial: PurchaseOrder = base
      ? { ...base, number, ...(form?.mode === 'clone' ? { date: todayDdMmYyyy(), deliveryDate: '', status: 'draft' as const, billed: 'none' as const } : {}) }
      : {
        id: '', number, reference: '', vendorId: '', deliverTo: 'organization', deliverCustomerId: '', date: todayDdMmYyyy(), deliveryDate: '',
        paymentTerms: 'due_on_receipt', shipmentPreference: '', lines: [], discount: '0', adjustment: '0', notes: '', terms: '',
        status: 'draft', billed: 'none',
      };
    return (
      <PurchaseOrderForm
        title={form?.mode === 'edit' ? P.editPo : P.newPo}
        initial={initial}
        onCancel={close}
        onSave={(v, mode) => {
          const status: PoStatus = mode === 'send' ? 'issued' : form?.mode === 'edit' && base ? base.status : 'draft';
          const billed: Progress = form?.mode === 'edit' && base ? base.billed : 'none';
          const next = { ...v, lines: v.lines.filter((l) => l.itemId), status, billed };
          let id = base?.id ?? '';
          if (form?.mode === 'edit' && base) {
            setRows((all) => all.map((p) => (p.id === base.id ? { ...next, id: base.id } : p)));
            toast.success(P.updated);
          } else {
            id = `po-${Date.now()}`;
            setRows((all) => [{ ...next, id }, ...all]);
            toast.success(P.added);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: P.importPos, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: P.exportPos, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(false) },
    { id: 'export-v', label: 'Export Current View', onSelect: () => exportCsv(true) },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: glyph(LU_COG), onSelect: () => toast.info('Preferences open Settings → Purchase Orders.') },
    { id: 'refresh', label: 'Refresh List', onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: 'Reset Column Width', onSelect: () => undefined },
  ];

  const viewLabel = (id: string) => (id === 'all' ? 'All Purchase Orders' : PO_VIEWS.find((v) => v.id === id)?.label ?? '');
  const columns: PurchaseColumn<PurchaseOrder>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (p) => <Text as="span">{p.date}</Text> },
    {
      id: 'number', header: P.poNumber, sortable: true, locked: true,
      cell: (p) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(p.id)}>{p.number}</Text>,
    },
    { id: 'reference', header: 'Reference#', sortable: true, cell: (p) => <Text as="span" tone="secondary">{p.reference}</Text> },
    {
      id: 'vendor', header: P.vendorName, sortable: true,
      cell: (p) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={vendorName(p.vendorId)} />
          <Text as="span" truncate>{vendorName(p.vendorId)}</Text>
        </Inline>
      ),
    },
    { id: 'status', header: P.status, sortable: true, cell: (p) => <StatusBadge status={PO_TONE[p.status]}>{PO_STATUS[p.status]}</StatusBadge> },
    { id: 'billed', header: P.billedStatus, sortable: true, cell: (p) => <StatusBadge status={BILLED_TONE[p.billed]}>{BILLED[p.billed]}</StatusBadge> },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (p) => <Text as="span" weight="medium">{formatINR(poTotal(p))}</Text> },
    { id: 'delivery', header: P.deliveryDate, sortable: true, cell: (p) => <Text as="span">{p.deliveryDate}</Text> },
  ];

  const open = openId ? rows.find((p) => p.id === openId) : undefined;

  return (
    <>
      <PurchaseListPage
        caption="Purchase Orders"
        views={PO_VIEWS.map((v) => ({ id: v.id, label: viewLabel(v.id) }))}
        view={view}
        onViewChange={(v) => { setView(v); setSelected(new Set()); }}
        onCreate={onCreate}
        more={kebabEntries}
        columns={columns}
        rows={list}
        rowKey={(p) => p.id}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        allLabel={`Select all ${list.length} purchase orders`}
        rowLabel={(p) => `Select ${p.number}, ${vendorName(p.vendorId)}`}
        bulk={{
          primary: { id: 'bulk', label: 'Bulk Update', onSelect: () => toast.info('Bulk Update opens Books\' field picker, which is not part of this preview.') },
          iconActions: [{ id: 'pdf', label: 'PDF', icon: 'pdf', onSelect: () => window.print() }],
          actions: [
            { id: 'issued', label: P.markIssued, onSelect: () => patch([...selected].filter((id) => rows.find((p) => p.id === id)?.status === 'draft'), { status: 'issued' }, P.issuedToast) },
            { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
          ],
        }}
        empty={<Text tone="secondary">{P.noData}</Text>}
        intro={rows.length === 0
          ? <ListIntro title={P.emptyTitle} message={P.emptyMessage} action={{ label: P.emptyAction, onSelect: onCreate }} />
          : undefined}
        open={open ? {
          id: open.id,
          onActivate: setOpenId,
          item: (p) => ({
            id: p.id, name: vendorName(p.vendorId), amount: formatINR(poTotal(p)), meta: [p.number, p.date],
            status: PO_STATUS[p.status], statusVariant: PO_TONE[p.status],
          }),
          record: (
            <PurchaseOrderDetails
              po={open}
              onClose={() => setOpenId(null)}
              onEdit={() => setForm({ mode: 'edit', id: open.id })}
              onClone={() => setForm({ mode: 'clone', id: open.id })}
              onPatch={(p, msg) => patch([open.id], p, msg)}
              onDelete={() => setConfirm([open.id])}
              onConvert={() => onNavigate?.('bills', true)}
            />
          ),
        } : undefined}
      />


      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete purchase order"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{confirm && confirm.length > 1 ? `Are you sure you want to delete the ${confirm.length} selected purchase orders?` : P.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function PurchaseOrderDetails({ po: p, onClose, onEdit, onClone, onPatch, onDelete, onConvert }: {
  po: PurchaseOrder;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onPatch: (p: Partial<PurchaseOrder>, message: string) => void;
  onDelete: () => void;
  onConvert: () => void;
}) {
  const pdfRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<'pdf' | 'more' | null>(null);
  const toggle = (m: 'pdf' | 'more') => setMenu((cur) => (cur === m ? null : m));
  const issue = () => onPatch({ status: 'issued' }, P.issuedToast);
  const editable = p.status === 'draft' || p.status === 'issued';
  const vendor = vendorOf(p.vendorId);

  const moreEntries: MenuEntry[] = [
    ...(p.status === 'draft' ? [{ id: 'issue', label: P.markIssued, icon: glyph(TICK_BADGE), onSelect: issue }] : []),
    ...(p.status === 'issued' && p.billed === 'none' ? [{ id: 'cancel', label: P.markCancelled, onSelect: () => onPatch({ status: 'cancelled' }, P.cancelled) }] : []),
    { id: 'clone', label: 'Clone', onSelect: onClone },
    { separator: true },
    { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
  ];

  return (
    <SalesTxnDetails
      number={p.number}
      onClose={onClose}
      toolbar={(
        <>
          {editable ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button> : null}
          {p.status !== 'cancelled' ? <Button emphasis="secondary" size="sm" icon={glyph(MAIL)} onClick={() => onPatch(p.status === 'draft' ? { status: 'issued' } : {}, P.issuedToast)}>Send</Button> : null}
          <Button ref={pdfRef} emphasis="secondary" size="sm" icon={glyph(PDF)} iconRight={caret}
            aria-haspopup="menu" aria-expanded={menu === 'pdf'} onClick={() => toggle('pdf')}>PDF/Print</Button>
          {p.status === 'issued' ? <Button emphasis="secondary" size="sm" onClick={onConvert}>{P.convertToBill}</Button> : null}
          <Button ref={moreRef} emphasis="secondary" size="sm" icon={glyph(LU_MORE)} label="More"
            aria-haspopup="menu" aria-expanded={menu === 'more'} onClick={() => toggle('more')} />
        </>
      )}
      next={p.status === 'draft' ? {
        description: P.sendDesc,
        primary: { label: P.sendTitle, onSelect: issue },
        secondary: { label: P.markIssued, onSelect: issue },
      } : null}
    >
      <Menu anchor={pdfRef} open={menu === 'pdf'} onClose={() => setMenu(null)} label="PDF/Print" entries={[
        { id: 'pdf', label: 'PDF', onSelect: () => window.print() },
        { id: 'print', label: 'Print', onSelect: () => window.print() },
      ]} />
      <Menu anchor={moreRef} open={menu === 'more'} onClose={() => setMenu(null)} align="end" label="More" entries={moreEntries} />
      {p.status === 'issued' || p.status === 'closed' ? (
        <Inline gap={1} align="center">
          <Text as="span" size="body-sm">Bill</Text>
          <Stack gap={0} className={p.billed === 'none' ? 'text-txn-draft' : 'text-txn-accepted'}>
            <Text as="span" size="body-sm" tone="inherit" className="uppercase">: {BILLED[p.billed]}</Text>
          </Stack>
        </Inline>
      ) : null}
      <DocumentPreview
        ribbon={{ label: PO_STATUS[p.status], tone: RIBBON[p.status] }}
        org={ORG_BLOCK}
        title="Purchase Order"
        number={`# ${p.number}`}
        billToLabel={P.vendorAddress}
        billTo={vendorAddress(p.vendorId)}
        deliverTo={{ label: P.deliverTo, ...deliverTo(p) }}
        meta={[
          { label: 'Date', value: p.date },
          ...(p.deliveryDate ? [{ label: P.deliveryDate, value: p.deliveryDate }] : []),
          ...(p.reference ? [{ label: 'Ref#', value: p.reference }] : []),
          { label: P.paymentTerms, value: paymentTermLabel(p.paymentTerms) },
          ...(p.shipmentPreference ? [{ label: P.shipmentPreference, value: p.shipmentPreference }] : []),
          ...(vendor?.sourceOfSupply ? [{ label: P.sourceOfSupply, value: stateName(vendor.sourceOfSupply) }] : []),
          { label: P.destinationOfSupply, value: stateName(ORG_STATE) },
        ]}
        lines={docLines(p.lines)}
        totals={docTotals(p.lines, p.discount, p.adjustment)}
        notes={p.notes}
        terms={p.terms}
      />
    </SalesTxnDetails>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

function PurchaseOrderForm({ title, initial, onCancel, onSave }: {
  title: string;
  initial: PurchaseOrder;
  onCancel: () => void;
  onSave: (values: PurchaseOrder, mode: 'draft' | 'send') => void;
}) {
  const [v, setV] = useState<PurchaseOrder>(() => ({ ...initial, lines: initial.lines.length ? initial.lines : [newLine()] }));
  const [sos, setSos] = useState(() => vendorOf(initial.vendorId)?.sourceOfSupply || ORG_STATE);
  const [dos, setDos] = useState(ORG_STATE);
  const [errors, setErrors] = useState<string[]>([]);
  const set = (patch: Partial<PurchaseOrder>) => setV((cur) => ({ ...cur, ...patch }));
  const vendor = vendorOf(v.vendorId);
  const totals = useMemo(() => computeTotals(v.lines, v.discount, v.adjustment), [v.lines, v.discount, v.adjustment]);
  const delivery = deliverTo(v);

  //  Goods bought inside the state they land in carry CGST + SGST; across a
  //  state line, IGST.
  const taxOf = (from: string, to: string, intra: string, inter: string) => taxFor(from === to ? ORG_STATE : '', intra, inter);
  const retax = (lines: TxnLine[], from: string, to: string) => lines.map((l) => {
    const it = ITEMS.find((i) => i.id === l.itemId);
    return it ? { ...l, tax: taxOf(from, to, it.intraTax, it.interTax) } : l;
  });

  const save = (mode: 'draft' | 'send') => {
    const e: string[] = [];
    if (!v.vendorId) e.push(P.vendorEmpty);
    const bad = new Set(v.lines.filter((l) => !l.itemId).map((l) => l.key));
    if (bad.size === v.lines.length) e.push(P.itemEmpty);
    if (v.deliveryDate && v.date && parse(v.deliveryDate) < parse(v.date)) e.push(P.dateOrder);
    setErrors(e);
    if (e.length) return;
    onSave({ ...v, lines: v.lines.filter((l) => l.itemId) }, mode);
  };

  const itemOptions = ITEMS.filter((i) => i.purchasable && (i.active || v.lines.some((l) => l.itemId === i.id))).map((i) => ({ value: i.id, label: i.name }));
  const pickItem = (id: string): Partial<TxnLine> => {
    const it = ITEMS.find((i) => i.id === id);
    return it ? { rate: (it.purchaseRate ?? 0).toFixed(2), description: it.purchaseDescription, tax: taxOf(sos, dos, it.intraTax, it.interTax) } : {};
  };
  const setLines = (lines: TxnLine[]) => set({ lines });
  const fieldError = (msg: string) => (errors.includes(msg) ? msg : undefined);
  const general = errors.filter((e) => e !== P.vendorEmpty && e !== P.dateOrder);

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} />
      <CreatePage
        reserveEndLane
        footer={(
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={() => save('send')}>Save and Send</Button>
            <Button emphasis="secondary" onClick={() => save('draft')}>Save as Draft</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {general.length ? (
            <Stack gap={0} className="pb-8">
              <Banner tone="danger">
                <Stack gap={1}>{general.map((e) => <Text key={e} size="body" tone="inherit">{e}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}

          <FormSection
            dividerGap="tight"
            trailing={vendor ? (
              <>
                <FormRow label={P.sourceOfSupply} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} value={sos} options={PLACE_OPTIONS}
                      onChange={(n) => { setSos(n); set({ lines: retax(v.lines, n, dos) }); }} />
                  )}
                </FormRow>
                <FormRow label={P.destinationOfSupply} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} value={dos} options={PLACE_OPTIONS}
                      onChange={(n) => { setDos(n); set({ lines: retax(v.lines, sos, n) }); }} />
                  )}
                </FormRow>
              </>
            ) : undefined}
          >
            <FormRow label={P.vendorName} required error={fieldError(P.vendorEmpty)}>
              {({ id, required, error }) => (
                <Select id={id} required={required} error={error} value={v.vendorId} placeholder={P.selectVendor}
                  options={VENDOR_OPTIONS}
                  onChange={(vid) => {
                    const ven = vendorOf(vid);
                    const from = ven?.sourceOfSupply || ORG_STATE;
                    setSos(from);
                    set({ vendorId: vid, paymentTerms: ven?.paymentTerms ?? v.paymentTerms, lines: retax(v.lines, from, dos) });
                  }} />
              )}
            </FormRow>
            {vendor ? (
              <FormRow label="Billing Address">
                {() => (
                  <Stack gap={1}>
                    {addressLines(vendor.billing).map((l) => <Text key={l} size="body">{l}</Text>)}
                    <Text size="body-sm" tone="secondary">GST Treatment: {gstTreatmentLabel(vendor.gstTreatment)}</Text>
                    {vendor.gstin ? <Text size="body-sm" tone="secondary">GSTIN: {vendor.gstin}</Text> : null}
                  </Stack>
                )}
              </FormRow>
            ) : null}
            <FormRow label={P.deliveryAddress} required>
              {() => (
                <Stack gap={4}>
                  <RadioGroup label={P.deliveryAddress} hideLabel layout="inline" value={v.deliverTo}
                    onChange={(n) => set({ deliverTo: n as PurchaseOrder['deliverTo'] })}
                    options={[{ value: 'organization', label: P.organization }, { value: 'customer', label: P.customer }]} />
                  {v.deliverTo === 'customer' ? (
                    <Select ariaLabel={P.customer} value={v.deliverCustomerId} placeholder="Select Customer"
                      options={CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.id, label: c.displayName }))}
                      onChange={(n) => set({ deliverCustomerId: n })} />
                  ) : null}
                  <Stack gap={1}>
                    <Text size="body" weight="medium">{delivery.name}</Text>
                    {delivery.lines.map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
                  </Stack>
                </Stack>
              )}
            </FormRow>
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={P.date}>
                  {({ id }) => <InputField id={id} format="date" value={v.date} placeholder="dd/MM/yyyy" onChange={(e) => set({ date: e.target.value })} />}
                </FormRow>
                <FormRow label={P.deliveryDate} error={fieldError(P.dateOrder)}>
                  {({ id, error }) => (
                    <InputField id={id} error={error} format="date" value={v.deliveryDate} placeholder="dd/MM/yyyy"
                      onChange={(e) => set({ deliveryDate: e.target.value })} />
                  )}
                </FormRow>
                <FormRow label={P.paymentTerms}>
                  {({ id }) => <Select id={id} value={v.paymentTerms} options={PAYMENT_TERMS} onChange={(n) => set({ paymentTerms: n })} />}
                </FormRow>
              </>
            )}
          >
            <FormRow label={P.poNumber} required>
              {({ id, required }) => (
                <InputField id={id} required={required} aria-required={required || undefined} value={v.number}
                  onChange={(e) => set({ number: e.target.value })} />
              )}
            </FormRow>
            <FormRow label="Reference#">
              {({ id }) => <InputField id={id} value={v.reference} onChange={(e) => set({ reference: e.target.value })} />}
            </FormRow>
            <FormRow label={P.shipmentPreference}>
              {({ id }) => (
                <Select id={id} value={v.shipmentPreference} placeholder={P.shipmentHelp}
                  options={[{ value: '', label: 'None' }, ...SHIPMENT_PREFERENCES]} onChange={(n) => set({ shipmentPreference: n })} />
              )}
            </FormRow>
          </FormSection>

          {/*  §2 — not a form row: the product table takes the full width. */}
          <ProductTable
            title="Item Table"
            columns={lineColumns({ items: itemOptions })}
            rows={toRows(v.lines)}
            onRowsChange={(next) => setLines(fromRows(next, v.lines, newLine, pickItem))}
            onAddRow={() => setLines([...v.lines, newLine()])}
            onAddRows={(n) => setLines([...v.lines, ...Array.from({ length: n }, newLine)])}
            onRowMenu={(id, action) => setLines(rowMenu(v.lines, id, action, newLine))}
            totals={totalRows(totals, v.discount, v.adjustment)}
            onTotalInput={(id, n) => set(id === 'discount' ? { discount: n } : { adjustment: n })}
          />

          <FormSection last>
            <FormRow label="Customer Notes">
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} value={v.notes} onChange={(e) => set({ notes: e.target.value })} />
                  <Text size="body-sm" tone="secondary">{P.notesHelp}</Text>
                </Stack>
              )}
            </FormRow>
            <FormRow label="Terms & Conditions">
              {({ id }) => (
                <Textarea id={id} rows={3} value={v.terms} placeholder={TERMS_PLACEHOLDER} onChange={(e) => set({ terms: e.target.value })} />
              )}
            </FormRow>
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
