import { useEffect, useRef, useState } from 'react';
import {
  AppShell, Button, Field, Icon, Modal, Nav, PageHeader, Stack,
  Surface, Text, Inline, Divider, StatusBar, StatusBarItem, UtilityRail, ToastProvider,
} from '@canon';
import type { IconName, UtilityRailEntry } from '@canon';

/*  Books' right-hand rail, in rhs-navbar.ts' order. The roster has no glyph for
    Books' "?", translate, Co Create or WhatsApp marks yet, so the nearest roster
    glyphs stand in; the labels are Books'. */
//  Books' right-hand sidebar, in the cannon-2.0 Figma capture's order (node
//  6:2), with Books' own colour art and labels (rhs-navbar.ts, i18n en).
const RAIL_ART = '/illustrations/books/rail';
const BOOKS_RAIL: UtilityRailEntry[] = [
  { id: 'helper', label: 'Instant Helper', image: `${RAIL_ART}/helper.svg` },
  { id: 'zia', label: 'Ask Zia', image: `${RAIL_ART}/ask-zia.svg` },
  { id: 'cocreate', label: 'CoCreate Agent', image: `${RAIL_ART}/cocreate.svg` },
  { id: 'agent', label: 'Claude Agent', image: `${RAIL_ART}/agent.svg` },
  { id: 'announcements', label: 'Announcements', image: `${RAIL_ART}/announcements.svg` },
  { id: 'webinars', label: 'Webinars', image: `${RAIL_ART}/webinars.svg` },
  { separator: true },
  { id: 'chat', label: 'Contextual Chat', image: `${RAIL_ART}/chat.svg` },
  { separator: true },
  { id: 'notebook', label: 'Zoho Notebook', image: `${RAIL_ART}/notebook.svg` },
  { id: 'widgets', label: 'All Sidebar Widgets', image: `${RAIL_ART}/widgets.svg` },
];
import { BankConnectStep } from './BankConnectStep';
import { ExpenseCaptureStep } from './ExpenseCaptureStep';
import {
  NAV_ITEMS, NAV_SECTIONS, LABELS, setOnCreate, setOnSettings,
} from '../data/books';
import { BOOKS_MARK } from '../data/books-marks';
import { BooksTopBar } from './BooksTopBar';
import { Invoices } from './Invoices';
import { PaymentsReceived } from './PaymentsReceived';
import { CreditNotes } from './CreditNotes';
import { Bills } from './Bills';
import { PaymentsMade } from './PaymentsMade';
import { PurchaseContracts } from './PurchaseContracts';
import { SalesContracts } from './SalesContracts';
import { PurchaseOrders } from './PurchaseOrders';
import { Vendors } from './Vendors';
import { Expenses } from './Expenses';
import { ManualJournals } from './ManualJournals';
import { ChartOfAccounts } from './ChartOfAccounts';
import { Budgets } from './Budgets';
import { GstFiling } from './GstFiling';
import { Projects } from './Projects';
import { Timesheet } from './Timesheet';
import { Banking } from './Banking';
import { ScheduledInvoices } from './ScheduledInvoices';
import { Settings } from './Settings';
import { PriceLists } from './PriceLists';
import { InventoryAdjustments } from './InventoryAdjustments';
import { Assemblies } from './Assemblies';
import { Customers } from './Customers';
import { Quotes } from './Quotes';
import { SalesOrders } from './SalesOrders';
import { Home } from './Home';
import { Reports } from './Reports';
import { Items } from './Items';
import { Documents, DocumentsNav } from './Documents';
import { useDocumentsStore } from './useDocuments';
import { ModuleRecords } from './ModuleRecords';
import { useMcpState } from './useMcpState';

/**
 * BOOKS — the application.
 *
 * Composition only. There is not one class name, one colour and one pixel in
 * this file: every visual decision lives in the canon, and what is here is
 * which components go where and what state moves between them. That is the
 * whole point of the boundary — rule 4 fails the build the moment a screen
 * grows a styled bare element, which is how a second, unmanaged design system
 * starts.
 *
 * The three regions are `AppShell`'s, not this screen's. It also supplies the
 * `<main>`, which is what keeps `PageHeader` from announcing as a second
 * `banner` alongside the top bar.
 */

//  Which sections have a creation page. A list of what EXISTS, not a list of
//  string translations — the previous version was the latter and dropped
//  everything it did not name.
const CREATABLE = new Set(['invoices', 'bills', 'purchase-agreements', 'sales-contracts', 'items', 'all-items', 'price-lists', 'inventory-adjustments', 'assemblies', 'customers', 'quotes', 'sales-orders', 'payments-received', 'credit-notes', 'scheduled-invoices', 'vendors', 'expenses', 'purchase-orders', 'payments-made', 'projects', 'timesheet', 'banking', 'manual-journals', 'chart-of-accounts', 'budgets', 'custom-one']);

const VIEWS = [
  { id: 'all', label: 'All' },
  { id: 'mine', label: 'Assigned to me' },
  { id: 'recent', label: 'Recently viewed' },
];

const WHATSAPP_PRICING_URL = 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages';
const PRICING_LIVE_DATE = '1 Oct 2026';

const SUMMARY_CARDS = [
  {
    label: 'Go-live',
    value: PRICING_LIVE_DATE,
    note: 'Service-message pricing starts.',
  },
  {
    label: 'Affects',
    value: 'Service replies',
    note: 'Replies outside Meta Business Agent.',
  },
  {
    label: 'Read more',
    value: 'Help content',
    note: 'The full WhatsApp pricing doc.',
  },
];

/*  THE SETUP CHECKLIST — the five things a new organisation has to do before
    Books is useful, and the whole of the home screen.

    DATA, NOT MARKUP. The five cards are identical in every respect except their
    copy, their glyph and whether they are done, so a sixth step is a line in
    this array rather than a block in the screen — which is the same reason
    `CREATABLE` above is a list of what exists rather than a switch.

    Every `icon` is a roster name that carries REAL GEOMETRY. None of these five
    renders the dashed placeholder, which was checked rather than assumed: 31 of
    the 51 roster names have no geometry yet, and picking one of those would have
    shipped five dashed squares down the middle of the home screen. */
interface SetupStep {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  /**
   * This step configures itself IN THE CARD rather than sending the user away.
   * Only the current step's flow is rendered; a step without one is an ordinary
   * card wherever it sits in the list.
   */
  hasInlineFlow?: boolean;
}

const SETUP_STEPS: readonly SetupStep[] = [
  //  BANKING IS FIRST, and it is the one step that configures itself IN PLACE
  //  rather than sending the user somewhere — see `isExpanded`. Everything
  //  downstream needs a feed of transactions to categorise against, so this is
  //  the step that unblocks the other three.
  {
    id: 'banking',
    icon: 'bank',
    title: 'Set-up your Banking and Journals',
    description: 'Connect your bank accounts and create journals to track transactions and reconcile accounts effortlessly.',
    hasInlineFlow: true,
  },
  //  Expense and Bill were ONE card ("Create your first Bill and expense") and
  //  are now two, split rather than reordered: recording an expense is the
  //  first thing a connected account makes possible, so it sits directly under
  //  banking, while entering a bill is a separate task and stays last. One card
  //  asking for two unrelated actions could only ever be half-completed.
  {
    id: 'expense',
    icon: 'purchases',
    title: 'Create your first Expense',
    description: 'Record your expenses as they happen to maintain accurate financial records.',
    hasInlineFlow: true,
  },
  {
    id: 'invoice',
    icon: 'sales',
    title: 'Record your income by creating your first Invoice',
    description: 'Start recording income by creating and sending your first invoice to customers.',
  },
  {
    id: 'bill',
    icon: 'documents',
    title: 'Create your first Bill',
    description: 'Track your spending by adding bills to maintain accurate financial records.',
  },
];

const EXPENSE_UPLOAD_EMAIL = 'dashboardcustomization.odziqtc_xmk5st84t@localzohobooksmail.com';

type TaxIdentifier = 'nino' | 'utr';

const TAX_IDENTIFIERS = {
  nino: {
    name: 'NINO',
    fieldLabel: 'National Insurance number',
    placeholder: 'AB 12 34 56 C',
    message: 'Enter two letters, six digits, and a final letter from A to D.',
  },
  utr: {
    name: 'UTR',
    fieldLabel: 'Unique Taxpayer Reference',
    placeholder: '1234567890',
    message: 'Enter the 10-digit reference issued by HMRC.',
  },
} as const;

const AUTOMATED_STEP_IDS = new Set(['banking', 'expense']);
const MANUAL_STEP_IDS = new Set(['invoice', 'bill']);
const GRADIENT_STEP_IDS = new Set(['banking', 'expense']);

function ctaLabel(step: SetupStep): string {
  if (step.id === 'invoice') return 'Create Invoice';
  if (step.id === 'bill') return 'Create Bill';
  return 'Configure now';
}

function TaxDetailsCard() {
  const [editing, setEditing] = useState<TaxIdentifier | null>(null);
  const [draft, setDraft] = useState('');
  const [identifiers, setIdentifiers] = useState<Record<TaxIdentifier, string>>({
    nino: '',
    utr: '',
  });

  const config = editing ? TAX_IDENTIFIERS[editing] : null;
  const compactDraft = draft.replace(/\s/g, '');
  const isValid = editing === 'nino'
    ? /^[A-Z]{2}\d{6}[A-D]$/.test(compactDraft)
    : editing === 'utr' && /^\d{10}$/.test(compactDraft);

  const openEditor = (identifier: TaxIdentifier) => {
    setEditing(identifier);
    setDraft(identifiers[identifier]);
  };

  const closeEditor = () => {
    setEditing(null);
    setDraft('');
  };

  const saveIdentifier = () => {
    if (!editing || !isValid) return;
    setIdentifiers((current) => ({ ...current, [editing]: compactDraft }));
    closeEditor();
  };

  return (
    <>
      <Surface tone="default" pad={10} radius="lg" border="default">
        <Inline gap={8} align="start" wrap={false}>
          <Surface tone="sunken" pad={4} radius="lg">
            <Icon name="tax" size="lg" tone="subtle" />
          </Surface>

          <Stack gap={4} grow className="min-w-0">
            <Text as="h2" size="heading" weight="semibold" truncate>
              Add your tax details
            </Text>
            <Text size="subheading" weight="regular" tone="secondary" truncate>
              Add your National Insurance number and Unique Taxpayer Reference to keep your tax records complete.
            </Text>

            <Inline gap={12} align="center" wrap className="pt-4">
              <Button emphasis="secondary" size="lg" onClick={() => openEditor('nino')}>
                {identifiers.nino ? 'Edit NINO number' : 'Add NINO number'}
              </Button>
              <Button emphasis="secondary" size="lg" onClick={() => openEditor('utr')}>
                {identifiers.utr ? 'Edit UTR number' : 'Add UTR number'}
              </Button>
            </Inline>
          </Stack>
        </Inline>
      </Surface>

      <Modal
        open={editing !== null}
        title={`Add ${config?.name ?? 'tax'} number`}
        width="sm"
        inset
        onRequestClose={closeEditor}
        primaryAction={{
          label: `Save ${config?.name ?? 'number'}`,
          disabled: !isValid,
          onSelect: saveIdentifier,
        }}
        secondaryAction={{ label: 'Cancel', onSelect: closeEditor }}
      >
        {config ? (
          <Field
            label={config.fieldLabel}
            required
            value={draft}
            placeholder={config.placeholder}
            message={config.message}
            showMessage
            maxLength={editing === 'nino' ? 13 : 10}
            format={editing === 'utr' ? 'numeric' : 'text'}
            autoCapitalize={editing === 'nino' ? 'characters' : undefined}
            onChange={(event) => {
              const next = editing === 'nino'
                ? event.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, '')
                : event.target.value.replace(/\D/g, '');
              setDraft(next);
            }}
          />
        ) : null}
      </Modal>
    </>
  );
}

//  Decorative only — no unique copy lives here, so it can be resized, swapped
//  or dropped without taking any content with it.
function WhatsAppPricingIllustration({ compact }: { compact?: boolean }) {
  return (
    <Surface tone="sunken" pad={compact ? 3 : 5} radius="full" className="shrink-0">
      <Icon name="bell" size={compact ? 'md' : 'xl'} tone="primary" />
    </Surface>
  );
}

function PricingAnnouncement() {
  return (
    <Stack gap={6}>
      <Inline gap={5} align="center" wrap={false}>
        <WhatsAppPricingIllustration />
        <Stack gap={1} className="min-w-0">
          <Text as="h1" size="title" weight="semibold">
            Service messages are now billable
          </Text>
          <Text as="h2" size="subheading" tone="secondary">
            WhatsApp charges for every service message sent in reply to a
            customer, starting {PRICING_LIVE_DATE}.
          </Text>
        </Stack>
      </Inline>

      <Divider />

      <Inline gap={4} wrap align="stretch">
        {SUMMARY_CARDS.map((item) => (
          <Surface key={item.label} tone="default" pad={5} radius="xl" border="default" grow className="min-w-0">
            <Stack gap={2} justify="between" className="h-full">
              <Text size="label" tone="secondary">
                {item.label}
              </Text>
              <Text size="heading" weight="semibold">
                {item.value}
              </Text>
              <Text size="body-sm" tone="secondary">
                {item.note}
              </Text>
            </Stack>
          </Surface>
        ))}
      </Inline>
    </Stack>
  );
}

/** The canon's earlier Home onboarding design — kept, no longer routed (Home shows Books' Getting Started). */
export function HomeDashboard({
  onConfigure, onSeePricing, onCloseBanner, bannerOpen,
}: {
  onConfigure: (id: string) => void;
  bannerOpen: boolean;
  onSeePricing: () => void;
  onCloseBanner: () => void;
}) {
  //  WHICH steps are done, not how many. A count cannot answer "is banking
  //  done?", so ticking the third step and re-rendering would fill the first
  //  segment and leave the third card looking untouched.
  //
  //  EMPTY, and it used to be seeded. `organisation` was pre-completed here
  //  because a new org supplies its name and country during signup — but that
  //  step has moved INTO org creation and is no longer on this list at all, so
  //  there is nothing left that is already done when the checklist first opens.
  //  It starts at 0/4.
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());

  //  A toggle, not a one-way latch. "Mark as completed" is the user's own
  //  judgement rather than something the system detected, so they have to be
  //  able to take it back — and `delete` returning false IS the "was it absent"
  //  test, so the set is walked once.
  const markCompleted = (id: string) => setDone((prev) => {
    const next = new Set(prev);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  //  THE CURRENT STEP IS THE FIRST INCOMPLETE ONE, derived rather than stored.
  //  Holding it in its own state would let it disagree with `done` — tick the
  //  current step and something has to remember to advance the pointer too, and
  //  untick an earlier one and it has to move back. There is nothing to keep in
  //  sync if the list is the only source.
  //
  //  `undefined` once everything is done, which is correct: there is no next
  //  thing to do, so nothing is current and nothing is expanded.
  const currentId = SETUP_STEPS.find((step) => !done.has(step.id))?.id;

  const automatedSteps = SETUP_STEPS.filter((step) => AUTOMATED_STEP_IDS.has(step.id));
  const manualSteps = SETUP_STEPS.filter((step) => MANUAL_STEP_IDS.has(step.id));

  const renderStep = (step: SetupStep) => (
    <Surface
      key={step.id}
      tone="default"
      pad={10}
      radius="lg"
      border="default"
      className={GRADIENT_STEP_IDS.has(step.id) ? 'zf-books-onboarding-card-gradient' : undefined}
    >
      <Inline gap={8} align="start" wrap={false}>
        <Surface tone="sunken" pad={4} radius="lg">
          <Icon name={step.icon} size="lg" tone="subtle" />
        </Surface>

        <Stack gap={4} grow className="min-w-0">
          {step.id === 'expense' && !done.has(step.id) ? (
            <>
              <Text as="h2" size="heading" weight="semibold" truncate>Choose how you want to capture expenses</Text>
              <Text size="subheading" weight="regular" tone="secondary" truncate>
                Upload documents directly or forward them to your Books email and let us record them automatically.
              </Text>
            </>
          ) : (
            <>
              <Inline gap={5} align="center" wrap={false}>
                <Text as="h2" size="heading" weight="semibold" truncate className="min-w-0">{step.title}</Text>
              </Inline>

              <Text size="subheading" weight="regular" tone="secondary" truncate>{step.description}</Text>
            </>
          )}

          {(step.hasInlineFlow && step.id === currentId)
            || (step.id === 'expense' && !done.has(step.id)) ? (
            <Stack gap={8} className="pt-4">
              {step.id === 'banking' ? (
                <BankConnectStep onConnect={() => markCompleted(step.id)} />
              ) : step.id === 'expense' ? (
                <ExpenseCaptureStep
                  emailAddress={EXPENSE_UPLOAD_EMAIL}
                />
              ) : null}
            </Stack>
          ) : (
            <Inline gap={12} align="center" wrap className="pt-4">
              <Button emphasis="secondary" size="lg" onClick={() => onConfigure(step.id)}>
                {ctaLabel(step)}
              </Button>
              <Button emphasis="tertiary" size="lg" onClick={() => markCompleted(step.id)}>
                Mark as completed
              </Button>
            </Inline>
          )}
        </Stack>
      </Inline>
    </Surface>
  );

  return (
    <Stack gap={16} className="w-full max-w-4xl mx-auto p-20 zf-books-onboarding-top-gradient">
      {bannerOpen ? (
        <Surface tone="default" pad={6} radius="xl" border="default">
          <Stack gap={4}>
            <Inline justify="end">
              <Button icon="close" label="Dismiss" emphasis="tertiary" size="sm" onClick={onCloseBanner} />
            </Inline>

            <Inline gap={6} align="center" wrap>
              <WhatsAppPricingIllustration compact />
              <Stack gap={2} grow>
                <Text size="subheading" weight="semibold">
                  Service messages are now billable
                </Text>
                <Text tone="secondary">
                  WhatsApp charges for every service message sent in reply to a
                  customer, starting {PRICING_LIVE_DATE}.
                </Text>
              </Stack>
              <Button emphasis="primary" onClick={onSeePricing} className="shrink-0">
                See pricing
              </Button>
            </Inline>
          </Stack>
        </Surface>
      ) : null}

      <Stack gap={6} align="center">
          <Text as="h1" size="title-lg" weight="semibold">
            Get started with Zoho Books
          </Text>
          <Text size="subheading" weight="regular" tone="secondary" truncate className="text-center w-full">
            Automate bookkeeping with bank feeds and receipt capture, or record invoices and bills manually when you prefer direct entry.
          </Text>
      </Stack>

      <Stack gap={10}>
        <Stack gap={10}>
          <TaxDetailsCard />
          {automatedSteps.map(renderStep)}
        </Stack>

        <Inline align="center" gap={6} className="px-2" wrap={false}>
          <Surface tone="default" pad={0} grow className="bg-transparent">
            <Divider />
          </Surface>
          <Text size="body-sm" weight="regular" tone="secondary" className="shrink-0 whitespace-nowrap">
            or record manually
          </Text>
          <Surface tone="default" pad={0} grow className="bg-transparent">
            <Divider />
          </Surface>
        </Inline>

        <Stack gap={10}>
          {manualSteps.map(renderStep)}
        </Stack>
      </Stack>
    </Stack>
  );
}

function BooksApp() {
  const [collapsed, setCollapsed] = useState(false);
  const [currentId, setCurrentId] = useState('home');
  const [query, setQuery] = useState('');
  const [viewId, setViewId] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [whatsappPricingOpen, setWhatsappPricingOpen] = useState(false);
  //  Which invoice is open, or null for the list. A sub-route of `invoices`,
  //  which is why it is its own piece of state rather than a third `currentId`
  //  value — navigating away and back should land on the list, not on whichever
  //  record was last read.
  //  (Invoices now keeps its own open record; the setter stays for the callers
  //  that clear it on navigation.)
  const [, setInvoiceId] = useState<string | null>(null);
  //  The creation page is a MODE of a section, not a section of its own: it is
  //  reached from the list's New and from the nav leaf's `+`, and Cancel has to
  //  return you to whichever list you came from.
  const [creating, setCreating] = useState(false);
  //  Settings is a MODE of the whole application, not a section of it — see the
  //  early return below.
  const [settingsOpen, setSettingsOpen] = useState(false);
  //  The right-hand rail: the open tool, and whether the rail is hidden.
  const [railTool, setRailTool] = useState<string | undefined>();
  const [railCollapsed, setRailCollapsed] = useState(false);
  //  MCP, once for the whole app: Home's Claude banner can switch it on, and
  //  Settings → AI Integration shows and changes the same state (Books'
  //  mcp-connection service).
  const mcp = useMcpState();
  //  Documents' files, folders and current inbox — shared by its nav (which
  //  replaces the sidebar, Books' `hideNavPane()`) and its page. "← Back"
  //  returns to the section Documents was opened from.
  const docs = useDocumentsStore();
  const docsFrom = useRef('home');
  useEffect(() => { if (currentId !== 'documents') docsFrom.current = currentId; }, [currentId]);
  //  Where Settings opens: the directory, or straight onto a page (Home's
  //  "Connect to Claude" lands on AI Integration's MCP Client tab).
  const [settingsTarget, setSettingsTarget] = useState<{ page: string; tab?: string } | null>(null);

  //  The nav's `+` is registered once — see data/books.tsx for why it is a
  //  dispatcher rather than a prop. In an EFFECT, not in render: registering a
  //  handler is a side effect, and under StrictMode's double render it would
  //  otherwise run twice before React had committed anything.
  //  Registered in an effect for the same reason `setOnCreate` is: attaching a
  //  handler is a side effect, and StrictMode's double render would otherwise
  //  run it twice before React had committed anything.
  useEffect(() => { setOnSettings(() => setSettingsOpen(true)); }, []);

  useEffect(() => {
    setOnCreate((section) => {
      //  `section` IS the nav id now — see `create()` in data/books.tsx. The
      //  translation table that used to sit here is gone, and with it the six
      //  leaves whose `+` rendered, took a click and silently did nothing
      //  because their noun was missing from it.
      setCurrentId(section);
      setInvoiceId(null);
      //  A section with no creation page still NAVIGATES — the `+` lands you on
      //  the section it belongs to rather than doing nothing, which is the
      //  honest behaviour while the page is unbuilt. `CREATABLE` is a fact about
      //  what exists, so a leaf gains its create mode the day its page does.
      setCreating(CREATABLE.has(section));
    });
  }, []);

  const page = LABELS[currentId] ?? 'Home';
  const view = VIEWS.find((v) => v.id === viewId)?.label ?? 'All';

  //  SEVEN branches now, across four sections, two of which have a create MODE
  //  and one of which has a detail sub-route. THIS IS PAST THE MOMENT a router
  //  earns its place — the chain encodes ordering rather than mapping an id to a
  //  screen (`&& creating` has to be tested before the bare section, and the
  //  invoice detail before the invoice list), and getting that order wrong is
  //  the first thing a hand-rolled route table does. Every section added from
  //  here makes it worse. Still deliberate, still flagged, and now overdue.
  const done = () => setCreating(false);

  const screen = currentId === 'home' ? (
    //  Books' Home: greeting header, tabs, banner, dashboard panels. The
    //  canon's onboarding design is its Getting Started tab, wired as before:
    //  `onConfigure` lands you on the section the step is about.
    <Home
      onNavigate={(section, create) => {
        setCurrentId(section);
        setInvoiceId(null);
        setCreating(Boolean(create) && CREATABLE.has(section));
      }}
      onOpenMcp={() => { setSettingsTarget({ page: 'ai-integration', tab: 'mcp' }); setSettingsOpen(true); }}
      mcp={mcp}
    />
  )
    //  Books' Purchases → Purchase Contracts (the canon's "purchase-agreements"
    //  leaf): list, record (ERP details), form — the twin of Sales Contracts.
    : currentId === 'purchase-agreements' ? (
      <PurchaseContracts key="purchase-agreements" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    //  Books' Sales → Sales Contracts: list, record (ERP details), form; the
    //  creation page is a MODE of the section, reached from New and the nav `+`.
    : currentId === 'sales-contracts' ? (
      <SalesContracts key="sales-contracts" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    //  Books' Purchases → Bills and Payments Made: list, record, form, sharing one
    //  payables ledger (usePayables) — the twins of Invoices and Payments Received.
    : currentId === 'bills' ? (
      <Bills key="bills" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    : currentId === 'payments-made' ? (
      <PaymentsMade key="payments-made" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section) => { setCurrentId(section); setInvoiceId(null); setCreating(false); }} />
    )
    //  Books' Reports Center and every report behind it.
    : currentId === 'reports' ? <Reports key="reports" />
    //  Books' Documents (its own nav replaces the sidebar — see `nav` below).
    : currentId === 'documents' ? (
      <Documents key="documents" store={docs}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    //  Custom Modules → Deliveries: the Delivery module's records (Settings →
    //  Custom Modules defines its fields).
    : currentId === 'custom-one' ? (
      <ModuleRecords key="custom-one" moduleId="delivery" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    //  Books' Items menu: the list, a record beside it, and the item form.
    : currentId === 'items' || currentId === 'all-items' ? (
      <Items key="items" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    //  Items' other two entries: Books' Price Lists and Inventory Adjustments.
    : currentId === 'price-lists' ? (
      <PriceLists key="price-lists" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'inventory-adjustments' ? (
      <InventoryAdjustments key="inventory-adjustments" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section) => { setCurrentId(section); setCreating(false); }} />
    )
    //  Books' Inventory → Assemblies: the list, a record beside it, the form.
    : currentId === 'assemblies' ? (
      <Assemblies key="assemblies" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    //  Books' Sales → Customers, Quotes and Sales Orders: list, record, form.
    : currentId === 'customers' ? (
      <Customers key="customers" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    : currentId === 'quotes' ? (
      <Quotes key="quotes" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'sales-orders' ? (
      <SalesOrders key="sales-orders" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    //  Books' Recurring Invoices, under this org's "Scheduled Invoices" label.
    : currentId === 'scheduled-invoices' ? (
      <ScheduledInvoices key="scheduled-invoices" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    //  Books' Purchases → Vendors, Expenses and Purchase Orders: list, record, form.
    : currentId === 'vendors' ? (
      <Vendors key="vendors" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    : currentId === 'expenses' ? (
      <Expenses key="expenses" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    //  Books' Accountant → Manual Journals, Chart of Accounts and Budgets, and
    //  Filing & Compliance → GST Filing, over one posted ledger (useAccounting).
    : currentId === 'manual-journals' ? (
      <ManualJournals key="manual-journals" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'chart-of-accounts' ? (
      <ChartOfAccounts key="chart-of-accounts" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'budgets' ? (
      <Budgets key="budgets" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'gst-filing' ? <GstFiling key="gst-filing" />
    //  Books' Time Tracking → Projects and Timesheet (one store, useTimeTracking),
    //  and Banking: list, record, form.
    : currentId === 'projects' ? (
      <Projects key="projects" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'timesheet' ? (
      <Timesheet key="timesheet" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'banking' ? (
      <Banking key="banking" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done} />
    )
    : currentId === 'purchase-orders' ? (
      <PurchaseOrders key="purchase-orders" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setInvoiceId(null); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    //  Books' Sales → Invoices, Payments Received and Credit Notes: list, record,
    //  form, sharing one receivables ledger (useSales).
    : currentId === 'invoices' ? (
      <Invoices key="invoices" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section, create) => { setCurrentId(section); setCreating(Boolean(create) && CREATABLE.has(section)); }} />
    )
    : currentId === 'payments-received' ? (
      <PaymentsReceived key="payments-received" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section) => { setCurrentId(section); setCreating(false); }} />
    )
    : currentId === 'credit-notes' ? (
      <CreditNotes key="credit-notes" creating={creating} onCreate={() => setCreating(true)} onCreateDone={done}
        onNavigate={(section) => { setCurrentId(section); setCreating(false); }} />
    )
    : null;

  /*  SETTINGS REPLACES THE SHELL.
      Not a branch inside the body — a return before it. ZF-SETTINGS-BAR.md §1:
      the settings bar replaces the global top bar rather than stacking under
      it, and that swap is what tells the user they have left the product. Keep
      the nav and the dark bar on screen and the page says the opposite.

      It is also the only way `role="banner"` stays unique: SettingsBar claims
      it, and TopBar already has it. */
  if (settingsOpen) {
    return (
      <Settings
        initialPageId={settingsTarget?.page}
        initialTab={settingsTarget?.tab}
        mcp={mcp}
        onClose={() => { setSettingsOpen(false); setSettingsTarget(null); }}
      />
    );
  }

  return (
    <>
      <AppShell
        //  Books' page is white (Figma 1:4957), not the canon's tinted canvas.
        surface="default"
        nav={currentId === 'documents' ? (
          <DocumentsNav store={docs} onBack={() => { setCurrentId(docsFrom.current); setCreating(false); }} />
        ) : (
          <Nav
            items={NAV_ITEMS}
            sections={NAV_SECTIONS}
            currentId={currentId}
            onNavigate={(id) => { setCurrentId(id); setInvoiceId(null); setCreating(false); }}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            product={{ name: 'Books', mark: BOOKS_MARK }}
          />
        )}
        topBar={(
          //  Books' top bar with its menus and flyouts (BooksTopBar.tsx). The
          //  scope follows the page until a module is picked from the caret.
          <BooksTopBar
            page={page}
            query={query}
            onQueryChange={setQuery}
            onNavigate={(section, create) => {
              setCurrentId(section);
              setInvoiceId(null);
              setCreating(Boolean(create) && CREATABLE.has(section));
            }}
          />
        )}
        //  Books' right-hand tool rail and bottom chat strip
        //  (rhs-sidebar.hbs / rhs-navbar.ts; the $wms-chatbar-height strip).
        rail={(
          <UtilityRail
            entries={BOOKS_RAIL}
            label="Tools"
            selectedId={railTool}
            onSelect={(id) => setRailTool((t) => (t === id ? undefined : id))}
            collapsed={railCollapsed}
            onCollapsedChange={setRailCollapsed}
          />
        )}
        statusBar={(
          <StatusBar end={(
            <>
              <Text as="span" size="body-sm" tone="tertiary">Mon to Fri 9:00AM - 7:00PM</Text>
              <Button size="sm" icon="users">Chat with our experts</Button>
              <Button size="sm" emphasis="tertiary" intent="neutral" icon="search" label="Search" />
            </>
          )}>
            <StatusBarItem icon="pin" label="My Pins" />
            <StatusBarItem icon="mail" label="Chats" badge={2} />
            <StatusBarItem icon="users" label="Contacts" />
          </StatusBar>
        )}
      >
        {/* Inside <main>, and scrolling with the body — §7: "if it is about the
            current page, it does not belong in the top bar". */}
        {screen ?? (
          <>
            <PageHeader
              type="list"
              title={`${view} ${page}`}
              views={VIEWS.map((v) => ({ id: v.id, label: `${v.label} ${page}` }))}
              onViewChange={setViewId}
              viewMenuOpen={viewMenuOpen}
              onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
              //  NOT `() => {}`. This placeholder stands in for every section whose
              //  screen is unbuilt, and it was rendering a New button that took a
              //  click and did nothing — the same defect as the nav `+`, in the other
              //  half of the app. There is no creation page to open, so the honest
              //  thing is to say so rather than to look live.
              cta={{
                label: 'New',
                icon: 'plus',
                disabled: true,
                onSelect: () => {},
              }}
            />

            <Stack gap={8} className="p-10">
              <Surface pad={10} border="default">
                <Stack gap={4}>
                  <Text size="heading">The body</Text>
                  <Text tone="secondary">
                    Whatever the route renders goes here. It scrolls; the rail and the
                    bar do not.
                  </Text>
                </Stack>
              </Surface>

              <Surface tone="sunken" pad={10} radius="md">
                <Stack gap={4}>
                  <Text size="subheading">What to look at</Text>
                  <Text tone="secondary">
                    Press Tab from the address bar — the first stop is a skip link that
                    jumps the whole rail. Press / to focus search. Collapse the rail
                    with the control at its foot and hover a parent row to get its
                    flyout. Most glyphs are dashed placeholders: 31 of the 51 roster
                    icons have no geometry yet, and the placeholder is how we track
                    that rather than hide it.
                  </Text>
                </Stack>
              </Surface>
            </Stack>
          </>
        )}
      </AppShell>

      <Modal
        open={whatsappPricingOpen}
        title="WhatsApp pricing is live for service messages"
        width="xl"
        inset
        onRequestClose={() => {
          setWhatsappPricingOpen(false);
        }}
        primaryAction={{
          label: 'See pricing',
          onSelect: () => {
            window.open(WHATSAPP_PRICING_URL, '_blank', 'noopener,noreferrer');
            setWhatsappPricingOpen(false);
          },
        }}
        secondaryAction={{
          label: 'Dismiss',
          onSelect: () => setWhatsappPricingOpen(false),
        }}
      >
        <PricingAnnouncement />
      </Modal>
    </>
  );
}

/*  Books raises its toasts (zf-notification) from Home and Settings alike —
    "MCP access has been updated.", "Successfully Copied" — so the provider
    sits above both, outside the settings/app swap.  */
export function Books() {
  return (
    <ToastProvider>
      <BooksApp />
    </ToastProvider>
  );
}
