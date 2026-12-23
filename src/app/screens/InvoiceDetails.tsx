import { useState } from 'react';
import {
  Button, Disclosure, DocumentPreview, Inline, Modal, Stack, Table, Text, WhatsNext,
} from '@canon';
import type { MenuEntry } from '@canon';
import { INVOICE_COPY } from '../data/invoices';
import type { Invoice } from '../data/invoices';
import { ITEMS } from '../data/items';
import { placeLabel } from '../data/customers';
import { ORG_BLOCK, fmt2 } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  creditedOn, customerCredits, customerOf, invoiceBalance, invoiceStatus, invoiceTotals, paidOn, useSales,
} from './useSales';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { INVOICE_RIBBON, addressLines, glyph, sparkle } from './salesKit';
import {
  ATTACH, CLONE, COMMENTS, CONVERT_DRAFT, CREATE_CREDIT_NOTE, CURRENCY, DELETE, EDIT, LU_MORE, MAIL, MAKE_RECURRING,
  MARK_AS, PAYMENT_RECEIVED, PDF, PREFERENCE, PRINT, REMINDERS, SCHEDULE_MAIL, SHARE, VIEW_JOURNAL_ACTION, VOID, WRITE_OFF,
} from '../data/books-glyphs';

/**
 * An invoice's details beside the 360 list — Books' invoices/list/details.hbs
 * and controllers/invoices/list/details.js, composed from @canon:
 *  · the header: INV-000001, attachments, Comments & History, ✕;
 *  · the action band (`menuActionsList`): Edit, Send ⌄ (Send Email / Schedule
 *    Email), Share, Reminders ⌄, PDF/Print ⌄, Record Payment ⌄ (Record Payment /
 *    Write Off) and ⋯ — Mark As Sent, Make Recurring, Create Credit Note, Clone,
 *    Convert to Draft, Void, View Journal, Delete, Invoice Preferences — each
 *    shown in the states Books shows it;
 *  · WHAT'S NEXT? (`WhatsNext`) — send a draft, record a payment, with Books'
 *    "Credits Available … Apply Now" above it;
 *  · Payments Received and Credits Applied, when there are any;
 *  · the invoice sheet (`DocumentPreview`, TAX INVOICE) with the status ribbon.
 */

export interface InvoiceDetailsProps {
  invoice: Invoice;
  onClose: () => void;
  onEdit: () => void;
  onSend: () => void;
  onMarkSent: () => void;
  onRecordPayment: () => void;
  onCreditNote: () => void;
  onApplyCredits: () => void;
  onClone: () => void;
  onVoid: () => void;
  onConvertDraft: () => void;
  onDelete: () => void;
  onOpenPayment: (id: string) => void;
  onOpenCreditNote: (id: string) => void;
  onInfo: (message: string) => void;
}

export function InvoiceDetails(p: InvoiceDetailsProps) {
  const { invoice: inv } = p;
  const s = useSales();
  const [journal, setJournal] = useState(false);
  const [comments, setComments] = useState(false);
  const status = invoiceStatus(s, inv);
  const totals = invoiceTotals(inv);
  const balance = invoiceBalance(s, inv);
  const paid = paidOn(s, inv.id);
  const credited = creditedOn(s, inv.id);
  const customer = customerOf(inv.customerId);
  const credits = customerCredits(s, inv.customerId);
  const canPay = inv.state === 'sent' && balance > 0;
  const payments = s.payments.flatMap((pm) => pm.applied.filter((a) => a.invoiceId === inv.id && pm.state === 'paid')
    .map((a) => ({ key: `${pm.id}-${a.invoiceId}`, payment: pm, amount: a.amount })));
  const creditRows = s.creditNotes.flatMap((cn) => cn.applied.filter((a) => a.invoiceId === inv.id && cn.state === 'open')
    .map((a) => ({ key: `${cn.id}-${a.invoiceId}-${a.date}`, cn, amount: a.amount, date: a.date })));
  const soon = (what: string) => () => p.onInfo(`${what} opens Books' own dialog, which is not part of this preview.`);

  const more: MenuEntry[] = [
    ...(inv.state === 'draft' ? [{ id: 'sent', label: INVOICE_COPY.markSent, icon: glyph(MARK_AS), onSelect: p.onMarkSent }] : []),
    ...(inv.state !== 'void' ? [
      { id: 'recurring', label: INVOICE_COPY.makeRecurring, icon: glyph(MAKE_RECURRING), onSelect: soon(INVOICE_COPY.makeRecurring) },
    ] : []),
    ...(inv.state === 'sent' ? [
      { id: 'cn', label: INVOICE_COPY.createCreditNote, icon: glyph(CREATE_CREDIT_NOTE), onSelect: p.onCreditNote },
    ] : []),
    { id: 'clone', label: INVOICE_COPY.clone, icon: glyph(CLONE), onSelect: p.onClone },
    ...(inv.state === 'void' ? [{ id: 'draft', label: INVOICE_COPY.convertDraft, icon: glyph(CONVERT_DRAFT), onSelect: p.onConvertDraft }] : []),
    //  Books offers Void only while nothing has been paid (total === balance).
    ...(inv.state === 'sent' && paid + credited === 0 ? [{ id: 'void', label: INVOICE_COPY.void, icon: glyph(VOID), onSelect: p.onVoid }] : []),
    { separator: true },
    ...(inv.state !== 'draft' ? [{ id: 'journal', label: INVOICE_COPY.viewJournal, icon: glyph(VIEW_JOURNAL_ACTION), onSelect: () => setJournal(true) }] : []),
    { id: 'delete', label: INVOICE_COPY.delete, icon: glyph(DELETE), onSelect: p.onDelete },
    { separator: true },
    { id: 'prefs', label: INVOICE_COPY.invoicePreferences, icon: glyph(PREFERENCE), onSelect: soon(INVOICE_COPY.invoicePreferences) },
  ];

  const whatsNext = inv.state === 'draft' ? (
    <WhatsNext icon={sparkle} description={INVOICE_COPY.sendDesc}
      primary={{ label: INVOICE_COPY.sendInvoice, onSelect: p.onSend }}
      secondary={{ label: INVOICE_COPY.markSent, onSelect: p.onMarkSent }} />
  ) : canPay ? (
    <WhatsNext icon={sparkle} description={INVOICE_COPY.recordDesc}
      learnMore={{ label: INVOICE_COPY.learnMore, href: 'https://www.zoho.com/in/books/help/invoice/invoice-payments.html' }}
      primary={{ label: INVOICE_COPY.recordPayment, onSelect: p.onRecordPayment }}
      notices={credits > 0 ? (
        <Inline gap={2} align="center">
          <Stack gap={0} className="size-icon-sm">{CURRENCY}</Stack>
          <Text size="body">{INVOICE_COPY.creditsAvailable}: <Text as="span" size="body" weight="semibold">{formatINR(credits)}</Text></Text>
          <button type="button" onClick={p.onApplyCredits}
            className="p-0 border-0 bg-transparent cursor-pointer text-body text-sales-link">{INVOICE_COPY.applyNow}</button>
        </Inline>
      ) : undefined} />
  ) : null;

  const sheetTotals = [
    { label: 'Sub Total', value: fmt2(totals.subTotal) },
    ...(totals.discount ? [{ label: `Discount (${inv.discount}%)`, value: `(-) ${fmt2(totals.discount)}` }] : []),
    ...totals.taxes.map((t) => ({ label: t.label, value: fmt2(t.amount) })),
    ...(totals.withholding ? [{ label: `${inv.withholding.kind} (${totals.withholding.label})`, value: fmt2(totals.withholding.amount) }] : []),
    ...(totals.adjustment ? [{ label: 'Adjustment', value: fmt2(totals.adjustment) }] : []),
    { label: 'Total', value: formatINR(totals.total), strong: true },
    ...(paid ? [{ label: `${INVOICE_COPY.paymentMade}`, value: `(-) ${fmt2(paid)}` }] : []),
    ...(credited ? [{ label: INVOICE_COPY.creditsAppliedRow, value: `(-) ${fmt2(credited)}` }] : []),
    ...(inv.state !== 'draft' ? [{ label: INVOICE_COPY.balanceDue, value: formatINR(balance), strong: true }] : []),
  ];

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader
        title={inv.number}
        onClose={p.onClose}
        tools={(
          <>
            <Button emphasis="tertiary" intent="neutral" icon={glyph(ATTACH)} label={`Attachments (${inv.attachments.length})`}
              onClick={() => p.onInfo(inv.attachments.length ? inv.attachments.join(', ') : 'No files attached.')} />
            <Button emphasis="tertiary" intent="neutral" icon={glyph(COMMENTS)} label={INVOICE_COPY.comments}
              aria-pressed={comments} onClick={() => setComments((c) => !c)} />
          </>
        )}
      />
      <ActionBand>
        {inv.state !== 'void' ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={p.onEdit}>{INVOICE_COPY.edit}</Button> : null}
        {inv.state !== 'void' ? (
          <MenuButton label={INVOICE_COPY.send} icon={glyph(MAIL)} entries={[
            { id: 'email', label: INVOICE_COPY.sendEmail, icon: glyph(MAIL), onSelect: p.onSend },
            ...(inv.state === 'draft' ? [{ id: 'schedule', label: INVOICE_COPY.scheduleEmail, icon: glyph(SCHEDULE_MAIL), onSelect: soon(INVOICE_COPY.scheduleEmail) }] : []),
          ]} />
        ) : null}
        <Button emphasis="secondary" size="sm" icon={glyph(SHARE)} title={INVOICE_COPY.shareLink}
          onClick={() => { void navigator.clipboard?.writeText(`https://books.zoho.in/portal/meedium/secure?inv=${inv.number}`); p.onInfo('Invoice link copied to clipboard.'); }}>
          {INVOICE_COPY.share}
        </Button>
        {canPay ? (
          <MenuButton label={INVOICE_COPY.reminders} icon={glyph(REMINDERS)} entries={[
            { id: 'remind', label: INVOICE_COPY.sendEmail, icon: glyph(MAIL), onSelect: soon('Send payment reminder') },
            { separator: true },
            { id: 'stop', label: INVOICE_COPY.stopReminders, onSelect: soon(INVOICE_COPY.stopReminders) },
          ]} />
        ) : null}
        <MenuButton label={INVOICE_COPY.pdfPrint} icon={glyph(PDF)} entries={[
          { id: 'pdf', label: INVOICE_COPY.pdf, icon: glyph(PDF), onSelect: () => window.print() },
          { id: 'print', label: INVOICE_COPY.print, icon: glyph(PRINT), onSelect: () => window.print() },
        ]} />
        {canPay ? (
          <MenuButton label={INVOICE_COPY.recordPayment} icon={glyph(PAYMENT_RECEIVED)} entries={[
            { id: 'record', label: INVOICE_COPY.recordPayment, icon: glyph(PAYMENT_RECEIVED), onSelect: p.onRecordPayment },
            { id: 'writeoff', label: INVOICE_COPY.writeOff, icon: glyph(WRITE_OFF), onSelect: soon(INVOICE_COPY.writeOff) },
          ]} />
        ) : null}
        <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={more} />
      </ActionBand>

      <Inline gap={0} align="stretch" className="flex-1 min-h-0">
        <Stack gap={0} className="flex-1 min-w-0 min-h-0 overflow-auto">
          {whatsNext ? <Stack gap={0} className="m-bs-5 mb-0">{whatsNext}</Stack> : null}
          {payments.length ? (
            <Stack gap={4} className="mx-bs-5 mt-bs-5">
              <Disclosure label={INVOICE_COPY.paymentsReceived} meta={[{ label: String(payments.length) }]}>
                <Table
                  placement="card"
                  caption={INVOICE_COPY.paymentsReceived}
                  columns={[
                    { id: 'date', header: 'Date', cell: (r) => <Text as="span">{r.payment.date}</Text> },
                    {
                      id: 'no', header: 'Payment #', cell: (r) => (
                        <Text as="a" href="#" tone="link" weight="medium" onClick={() => p.onOpenPayment(r.payment.id)}>{r.payment.number}</Text>
                      ),
                    },
                    { id: 'ref', header: 'Reference#', cell: (r) => <Text as="span" tone="secondary">{r.payment.reference}</Text> },
                    { id: 'mode', header: 'Payment Mode', cell: (r) => <Text as="span">{r.payment.mode}</Text> },
                    { id: 'amount', header: 'Amount', align: 'end', cell: (r) => <Text as="span" weight="medium">{formatINR(r.amount)}</Text> },
                  ]}
                  rows={payments}
                  rowKey={(r) => r.key}
                />
              </Disclosure>
            </Stack>
          ) : null}
          {creditRows.length ? (
            <Stack gap={4} className="mx-bs-5 mt-bs-5">
              <Disclosure label={INVOICE_COPY.creditsApplied} meta={[{ label: String(creditRows.length) }]}>
                <Table
                  placement="card"
                  caption={INVOICE_COPY.creditsApplied}
                  columns={[
                    { id: 'date', header: 'Date', cell: (r) => <Text as="span">{r.date}</Text> },
                    {
                      id: 'no', header: 'Credit Note#', cell: (r) => (
                        <Text as="a" href="#" tone="link" weight="medium" onClick={() => p.onOpenCreditNote(r.cn.id)}>{r.cn.number}</Text>
                      ),
                    },
                    { id: 'amount', header: 'Amount', align: 'end', cell: (r) => <Text as="span" weight="medium">{formatINR(r.amount)}</Text> },
                  ]}
                  rows={creditRows}
                  rowKey={(r) => r.key}
                />
              </Disclosure>
            </Stack>
          ) : null}
          <Stack gap={0} className="px-bs-5 py-bs-6">
            <DocumentPreview
              ribbon={{ label: statusRibbonText(status), tone: INVOICE_RIBBON[status] }}
              org={ORG_BLOCK}
              title={INVOICE_COPY.docTitle}
              number={`# ${inv.number}`}
              billTo={customer ? { name: customer.displayName, lines: [...addressLines(customer), ...(customer.gstin ? [`GSTIN ${customer.gstin}`] : [])] } : undefined}
              meta={[
                { label: 'Invoice Date', value: inv.date },
                { label: 'Terms', value: termsText(inv.paymentTerms) },
                { label: 'Due Date', value: inv.dueDate },
                ...(inv.orderNumber ? [{ label: 'P.O.#', value: inv.orderNumber }] : []),
                { label: 'Place Of Supply', value: placeLabel(inv.placeOfSupply).replace(/^\[\w+\] - /, '') },
              ]}
              lines={inv.lines.map((l) => ({
                key: l.key,
                name: ITEMS.find((x) => x.id === l.itemId)?.name ?? '',
                description: l.description,
                qty: fmt2(Number(l.qty) || 0),
                rate: fmt2(Number(l.rate) || 0),
                amount: fmt2((Number(l.qty) || 0) * (Number(l.rate) || 0) * (1 - (Number(l.discount) || 0) / 100)),
              }))}
              totals={sheetTotals}
              notes={inv.notes}
              terms={inv.terms}
            />
          </Stack>
        </Stack>
        {comments ? (
          <Stack gap={6} className="flex-none w-list-column min-h-0 overflow-auto px-bs-5 py-bs-5 border-0 border-s border-solid border-list-rule">
            <Text as="h3" size="body-lg" weight="semibold">{INVOICE_COPY.comments}</Text>
            {inv.history.map((h) => (
              <Stack key={`${h.date}-${h.time}-${h.text}`} gap={1}>
                <Text size="body-sm" tone="secondary">{h.date} {h.time}</Text>
                <Text size="body">{h.text}</Text>
                <Text size="body-sm" tone="secondary">by <Text as="span" size="body-sm" weight="medium">{h.by}</Text></Text>
              </Stack>
            ))}
          </Stack>
        ) : null}
      </Inline>

      <Modal open={journal} title={`${INVOICE_COPY.viewJournal} — ${inv.number}`} width="md"
        onRequestClose={() => setJournal(false)} secondaryAction={{ label: 'Close', onSelect: () => setJournal(false) }}>
        <Table
          placement="card"
          caption="Journal"
          columns={[
            { id: 'account', header: 'Account', cell: (r) => <Text as="span">{r.account}</Text> },
            { id: 'debit', header: 'Debit', align: 'end', cell: (r) => <Text as="span">{r.debit ? fmt2(r.debit) : ''}</Text> },
            { id: 'credit', header: 'Credit', align: 'end', cell: (r) => <Text as="span">{r.credit ? fmt2(r.credit) : ''}</Text> },
          ]}
          rows={[
            { id: 'ar', account: 'Accounts Receivable', debit: totals.total, credit: 0 },
            { id: 'sales', account: 'Sales', debit: 0, credit: totals.subTotal - totals.discount },
            ...totals.taxes.map((t) => ({ id: t.label, account: `Output ${t.label.split(' ')[0]}`, debit: 0, credit: t.amount })),
            ...(totals.adjustment ? [{ id: 'adj', account: 'Other Charges', debit: 0, credit: totals.adjustment }] : []),
          ]}
          rowKey={(r) => r.id}
        />
      </Modal>
    </Stack>
  );
}

const statusRibbonText = (s: ReturnType<typeof invoiceStatus>) =>
  ({ draft: 'Draft', sent: 'Sent', overdue: 'Overdue', partially_paid: 'Partially Paid', paid: 'Paid', void: 'Void' })[s];

const termsText = (v: string) => ({
  net_15: 'Net 15', net_30: 'Net 30', net_45: 'Net 45', net_60: 'Net 60', due_end_of_month: 'Due end of the month',
  due_end_of_next_month: 'Due end of next month', due_on_receipt: 'Due on Receipt',
} as Record<string, string>)[v] ?? v;

