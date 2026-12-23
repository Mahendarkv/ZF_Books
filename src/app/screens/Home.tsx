import { useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import {
  AreaChart, Banner, BarChart, Button, ChartKey, Checkbox, ComboSelect, DashboardGrid, DashboardPanel, Divider,
  DonutChart, EmbedFrame, Field, FieldInput, FilterDropdown, Inline, LinkedMarks, Menu, Modal, PatternBand,
  PrefAlert, PromoBanner, PromptStrip, RadioGroup, ReactionPicker, Segmented, Select, StackedBar, Stack, Surface,
  Tabs, Text, Textarea, VerticalTabs,
} from '@canon';
import {
  BANKS, CASH_FLOW, HOME_HEADER, HOME_TABS, INCOME_EXPENSE, MCP_IDEAS, MCP_IDEAS_COPY, PAYABLES, PERIODS, PROJECTS,
  RECEIVABLES, TOP_EXPENSES, WATCHLIST, formatINR,
} from '../data/home';
import type { AgingPanel } from '../data/home';
import { CLAUDE_CONNECTOR_URL } from '../data/mcp';
import {
  IDEA_ALERT, IDEA_ASK, IDEA_CASHFLOW, IDEA_DASHBOARD, IDEA_QUOTE, IDEA_REMINDER, IDEA_TRANSACTION, LOCK_OUTLINE,
} from '../data/mcp-marks';
import { GettingStarted, HomeFooter, RecentUpdates, ZiaSummary } from './HomeTabs';
import { FEEDBACK } from '../data/home-footer';
import { useBranding } from './useBranding';
import { ARROW_THIN_RIGHT, DOWN, NEWTAB, ORG, PLUS_CIRCLED, SPARKLE, STAR_EMPTY } from '../data/books-glyphs';
import { McpEnableConfirmModal } from './McpEnableConfirm';
import type { McpState } from './useMcpState';

/**
 * HOME, as Books draws it (zohobooks_web app/templates/home.hbs +
 * home/dashboard.hbs): a greeting header, the home tabs, one banner, and the
 * dashboard's panels in Books' order — Total Receivables, Total Payables, Cash
 * Flow, Income and Expense, Top Expenses, Projects, Bank and Credit Cards,
 * Account Watchlist.
 *
 * Getting Started, Recent Updates and Zia's Summary are Books' own tabs
 * (HomeTabs.tsx). The canon's earlier onboarding design is kept in Books.tsx
 * (HomeDashboard) but no longer on the page.
 */

/** Books' amount format for this org — "₹11,122.00", "₹-1,326,201.79". */
const money = formatINR;
/** Books' chart axes count in K and M ("-200 K", "1.5 M"), not lakh and crore. */
const tickKM = (n: number) => {
  const a = Math.abs(n);
  const f = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, ''));
  if (a >= 1e6) return `${n < 0 ? '-' : ''}${f(a / 1e6)} M`;
  if (a >= 1e3) return `${n < 0 ? '-' : ''}${f(a / 1e3)} K`;
  return String(n);
};

export interface HomeProps {
  /** Navigate to a nav section; `create` opens its creation page where one exists. */
  onNavigate: (section: string, create?: boolean) => void;
  /** Settings → AI Integration → MCP Client — where "Connect to Claude" lands while MCP is off. */
  onOpenMcp: () => void;
  /** The app's MCP state (Books' mcp-connection service): the banner can switch MCP on. */
  mcp: McpState;
}

export function Home({ onNavigate, onOpenMcp, mcp }: HomeProps) {
  const [tab, setTab] = useState('dashboard');
  const [newDashboard, setNewDashboard] = useState(false);

  return (
    //  Books' header strip — greeting and tabs — over its line-drawn doodles.
    <PatternBand pattern="/illustrations/home-header-pattern.svg" className="w-full min-h-0">
      <HomeHeader locationDisabled={tab !== 'dashboard'} />
      <Tabs
        //  Books' home tabs: 15 regular, every label in the default ink, the
        //  3px bar alone marking the open one. 14 (`md`) is the nearest step.
        size="md"
        labels="plain"
        label="Home"
        //  Books' ✧ is its own `pro_inv_checklist` sparkle, 12px.
        items={HOME_TABS.map((t) => (t.id === 'zia-summary' ? { ...t, icon: SPARKLE } : t))}
        value={tab}
        onChange={setTab}
        inset="bleed"
        trailing={tab === 'dashboard' ? (
          //  Books' `ac-plus` (a #408DFB disc, white plus), 12px in the 14 slot.
          <Button emphasis="tertiary" icon={<img src="/illustrations/books/home/ac-plus.svg" alt="" className="block size-icon-xs m-px" />} className="me-10" onClick={() => setNewDashboard(true)}>
            New Dashboard
          </Button>
        ) : undefined}
      >
        {tab === 'dashboard' ? (
          <Dashboard onNavigate={onNavigate} onOpenMcp={onOpenMcp} mcp={mcp} />
        ) : tab === 'getting-started' ? (
          <GettingStarted onNavigate={onNavigate} />
        ) : tab === 'recent-updates' ? (
          <RecentUpdates />
        ) : (
          <ZiaSummary onNavigate={onNavigate} />
        )}
      </Tabs>
      <NewDashboardModal open={newDashboard} onClose={() => setNewDashboard(false)} />
    </PatternBand>
  );
}

/* ── the header ──────────────────────────────────────────────────────────── */

function HomeHeader({ locationDisabled }: { locationDisabled: boolean }) {
  const [location, setLocation] = useState(HOME_HEADER.locations[0]);
  //  The logo uploaded in Settings → Organization Profile / Branding.
  const { logo } = useBranding();

  return (
    <Inline gap={10} align="start" justify="between" wrap className="px-10 pt-10 pb-6">
      <Inline gap={6} align="center">
        {/*  The org's logo; Books' placeholder when none is uploaded — a 48
             white tile with an 8 radius on the divider rule (.home-org-logo). */}
        <Surface tone="default" border="divider" radius="lg" pad={0} className="size-org-mark grid place-items-center">
          {/*  Books' `zfi-org` building, 18px in #838195 — or, once one is
               uploaded, the org's logo at 80% of the tile (home.hbs `.logo-img`). */}
          {logo
            ? <img src={logo} alt={`${HOME_HEADER.org} logo`} className="block w-4/5 h-auto max-h-4/5 object-contain" />
            : <Stack gap={0} className="size-books-icon-lg text-homehead-tile-glyph">{ORG}</Stack>}
        </Surface>
        <Stack gap={1}>
          {/*  Books: "Hello, {name}" at 18 medium, the org muted beneath. */}
          <Text as="h1" size="heading" weight="medium">{HOME_HEADER.greeting}</Text>
          <Inline gap={3} align="center">
            <Text as="span" size="body" tone="tertiary">{HOME_HEADER.org}</Text>
            <Text as="span" size="body" tone="tertiary" aria-hidden>•</Text>
            {/*  Books' location picker (Common::AutoComplete, home.hbs:27-45): an
                 inline filter whose list OVERLAYS the header, so opening it moves
                 nothing. Disabled on every tab but Dashboard, as Books has it. */}
            <FilterDropdown
              label="Location"
              options={HOME_HEADER.locations.map((l) => ({ id: l, label: l }))}
              value={location}
              onChange={setLocation}
              disabled={locationDisabled}
            />
          </Inline>
        </Stack>
      </Inline>

      {/*  Books' helpline: 12, the number bold; the two lines under it 10 —
           off the scale, so `caption` (11), the nearest step. */}
      <Stack gap={0} align="end">
        <Text size="body-sm">
          {HOME_HEADER.helpline.label}{' '}
          <Text as="strong" size="body-sm" weight="semibold">{HOME_HEADER.helpline.number}</Text>
        </Text>
        <Text size="caption" tone="tertiary">{HOME_HEADER.hours}</Text>
        <Text size="caption" tone="tertiary">{HOME_HEADER.languages}</Text>
      </Stack>

    </Inline>
  );
}

/* ── the dashboard ───────────────────────────────────────────────────────── */

/*  Per-browser memory for the feedback strip. Wrapped: storage can throw or be
    empty (private windows, blocked site data), and the strip must still work.  */
const FEEDBACK_DISMISSED = 'zf-books-feedback-dismissed';
function readFlag(key: string) {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}
function writeFlag(key: string) {
  try { localStorage.setItem(key, '1'); } catch { /* storage unavailable — this session only */ }
}

/*  Books' "Love using Zoho Books? Share your feedback!" (zb-feedback-modal.hbs /
    .ts): rate with a reaction; "Could be better" asks how to improve (required),
    the others ask what you like, the software you used before (required; "Others"
    needs its name) and consent to be contacted. No ✕ — Cancel or Submit.  */
function FeedbackDialog({ onClose, onSubmitted }: {
  onClose: () => void;
  onSubmitted: (level: number, consent: boolean) => void;
}) {
  const [rating, setRating] = useState<string | null>(null);
  const [comments, setComments] = useState('');
  const [liked, setLiked] = useState<string[]>([]);
  const [software, setSoftware] = useState('');
  const [other, setOther] = useState('');
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const level = FEEDBACK.reactions.find((r) => r.id === rating)?.level;
  const poor = level === 0;
  const submit = () => {
    if (level === undefined) return;
    const errs: string[] = [];
    if (!poor) {
      if (!software) errs.push(FEEDBACK.selectSoftware);
      else if (software === 'Others' && !other.trim()) errs.push(FEEDBACK.enterSoftware);
    }
    if (errs.length) { setErrors(errs); return; }
    onSubmitted(level, consent);
  };
  return (
    <Modal
      open
      variant="classic"
      width="lg"
      title={FEEDBACK.title}
      showClose={false}
      onRequestClose={onClose}
      primaryAction={{ label: FEEDBACK.submit, onSelect: submit, disabled: !rating || (poor && !comments.trim()) }}
      secondaryAction={{ label: FEEDBACK.cancel, onSelect: onClose }}
    >
      {errors.length ? <PrefAlert tone="danger" items={errors} className="mb-bs-4" /> : null}
      {/*  Books' rating panel: #F7F8FB under its doodle texture, a #EEF0F6 edge. */}
      <Stack gap={0} className="py-bs-3 rounded-lg border border-solid border-feedback-panel-edge bg-feedback-panel bg-feedback-pattern bg-cover">
        <Stack gap={0} className="w-3/4 mx-auto">
          <Stack gap={0} className="my-bs-5 text-center">
            <Text as="h3" size="inherit" weight="inherit" className="m-0 text-books-18 font-medium">{FEEDBACK.rate}</Text>
          </Stack>
          <ReactionPicker
            className="mb-bs-5"
            label={FEEDBACK.rate}
            reactions={FEEDBACK.reactions}
            value={rating}
            onChange={(id) => { setRating(id); setErrors([]); }}
          />
        </Stack>
      </Stack>

      {rating ? (
        <Stack gap={0} className="mt-bs-7">
          {poor ? (
            <Stack gap={2} className="w-3/4">
              <Text id="fb-improve" size="body">{FEEDBACK.improve}</Text>
              <Textarea aria-labelledby="fb-improve" rows={3} maxLength={500} placeholder={FEEDBACK.comments}
                value={comments} onChange={(e) => setComments(e.target.value)} />
            </Stack>
          ) : (
            <>
              <Stack gap={0} className="mt-bs-5">
                <Text size="body" className="mb-bs-2">{FEEDBACK.likes}</Text>
                <Inline gap={0} wrap>
                  {FEEDBACK.features.map((f) => (
                    <Stack key={f} gap={0} className="w-feedback-chip me-bs-3 mb-bs-3 px-bs-3 py-bs-3 rounded-md bg-feedback-panel">
                      <Checkbox
                        label={f}
                        selection={liked.includes(f) ? 'checked' : 'unchecked'}
                        onSelectionChange={(next) => setLiked((l) => (next === 'checked' ? [...l, f] : l.filter((x) => x !== f)))}
                      />
                    </Stack>
                  ))}
                </Inline>
              </Stack>
              <Stack gap={0} className="mt-bs-5">
                <Text id="fb-previous" size="body" className="mb-bs-2">{FEEDBACK.previous}</Text>
                <Inline gap={0} align="center">
                  <Stack gap={0} className="w-2/5">
                    <ComboSelect
                      ariaLabelledby="fb-previous"
                      placeholder={FEEDBACK.selectSoftware}
                      options={FEEDBACK.softwares.map((x) => ({ value: x, label: x }))}
                      value={software}
                      onChange={(v) => { setSoftware(v); setErrors([]); }}
                    />
                  </Stack>
                  {software === 'Others' ? (
                    <Stack gap={0} className="w-2/5 ms-bs-5">
                      <FieldInput ariaLabel={FEEDBACK.enterSoftware} placeholder={FEEDBACK.enterSoftware}
                        value={other} onChange={setOther} />
                    </Stack>
                  ) : null}
                </Inline>
              </Stack>
              <Stack gap={0} className="mt-bs-7">
                <Checkbox label={FEEDBACK.consent} selection={consent ? 'checked' : 'unchecked'}
                  onSelectionChange={(next) => setConsent(next === 'checked')} />
              </Stack>
            </>
          )}
        </Stack>
      ) : null}
    </Modal>
  );
}

const openConnector = () => window.open(CLAUDE_CONNECTOR_URL, '_blank', 'noopener,noreferrer');

function Dashboard({ onNavigate, onOpenMcp, mcp }: Pick<HomeProps, 'onNavigate' | 'onOpenMcp' | 'mcp'>) {
  const [bannerOpen, setBannerOpen] = useState(true);
  //  Books' McpClaudeBanner: the ideas dialog, and the enable step it hands over to.
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [enableOpen, setEnableOpen] = useState(false);
  //  Books' feedback strip (dashboard.hbs:1080-1097): closing it, or sending
  //  feedback, retires it for good (Books clears the org's OTB banner flag).
  const [stripOpen, setStripOpen] = useState(() => !readFlag(FEEDBACK_DISMISSED));
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [thanks, setThanks] = useState<{ level: number; consent: boolean } | null>(null);
  const retireStrip = () => { setStripOpen(false); writeFlag(FEEDBACK_DISMISSED); };

  return (
    <>
    <Stack gap={10}>
      {/*  ONE banner at a time, as Books' activeBanner picks the first that
           applies. On the zoho_mcp branch the Claude banner leads the list. */}
      {bannerOpen ? (
        <PromoBanner
          tone="wash"
          art={<img src="/illustrations/mcp-claude-banner.png" alt="" className="size-full object-cover" />}
          title="Make Claude Work on Your Books"
          description="Connect Zoho Books to Claude using the Model Context Protocol (MCP) to get financial insights, analyze business performance, and create records using simple prompts. You control what Claude can access and the actions it can perform."
          action={
            <>
              <Button emphasis="secondary" aria-haspopup="dialog" onClick={() => setIdeasOpen(true)}>See What You Can Do</Button>
              {/*  Books' getConnector: with MCP on, Claude's Zoho Books connector
                   page in a new tab; otherwise the MCP Client tab, to switch it on. */}
              <Button iconRight={<Stack gap={0} className="size-icon-sm">{NEWTAB}</Stack>} onClick={mcp.enabled ? openConnector : onOpenMcp}>Connect to Claude</Button>
            </>
          }
          onDismiss={() => setBannerOpen(false)}
        />
      ) : null}

      {/*  Books caps the panels at 1000; the banner above runs the full width. */}
      <DashboardGrid className="max-w-dashboard">
        <AgingWidget panel={RECEIVABLES} onNavigate={onNavigate} />
        <AgingWidget panel={PAYABLES} onNavigate={onNavigate} />
        <CashFlowWidget />
        <IncomeExpenseWidget />
        <TopExpensesWidget />
        <ProjectsWidget onNavigate={onNavigate} />
        <BanksWidget onNavigate={onNavigate} />
        <WatchlistWidget />
      </DashboardGrid>

      {/*  "Connect Now" swaps the ideas for the enable step; backing out of that
           step returns to the ideas; enabling lands on the MCP page, which then
           lists the servers to connect (mcp-claude-banner.ts). Each is mounted
           only while open, so it starts fresh every time. */}
      {ideasOpen ? (
        <IdeasModal
          onClose={() => setIdeasOpen(false)}
          onConnect={() => { setIdeasOpen(false); setEnableOpen(true); }}
          onLearnMore={openConnector}
        />
      ) : null}
      {enableOpen ? (
        <McpEnableConfirmModal
          onClose={() => { setEnableOpen(false); setIdeasOpen(true); }}
          onEnable={(permissions) => { mcp.enable(permissions); setEnableOpen(false); onOpenMcp(); }}
        />
      ) : null}

      {stripOpen ? (
        <PromptStrip
          icon={STAR_EMPTY}
          title={FEEDBACK.strip}
          action={<Button onClick={() => setFeedbackOpen(true)}>{FEEDBACK.cta}</Button>}
          onDismiss={retireStrip}
          dismissLabel={FEEDBACK.close}
        />
      ) : null}
      {feedbackOpen ? (
        <FeedbackDialog
          onClose={() => setFeedbackOpen(false)}
          onSubmitted={(level, consent) => { setFeedbackOpen(false); retireStrip(); setThanks({ level, consent }); }}
        />
      ) : null}
      <Modal
        open={thanks !== null}
        variant="notice"
        width="sm"
        title={FEEDBACK.thanks.title}
        icon={<img src={FEEDBACK.thanks.art} alt="" className="block size-full" />}
        onRequestClose={() => setThanks(null)}
        secondaryAction={{ label: FEEDBACK.thanks.close, onSelect: () => setThanks(null) }}
      >
        {thanks?.level === 0 ? FEEDBACK.thanks.poor
          : thanks?.consent ? FEEDBACK.thanks.withConsent : FEEDBACK.thanks.withoutConsent}
      </Modal>
    </Stack>
    <HomeFooter />
    </>
  );
}

/** Books' "+ New" trigger: a filled plus disc and the word, opening the create menu. */
function NewButton({ refProp, open, onToggle }: { refProp: RefObject<HTMLButtonElement | null>; open: boolean; onToggle: () => void }) {
  return (
    //  Books' `plus-circled-filled` in #188DFA (invoice-aging.hbs:14).
    <Button ref={refProp} emphasis="tertiary" size="sm" icon={<Stack gap={0} className="size-full text-homehead-new-glyph">{PLUS_CIRCLED}</Stack>} aria-haspopup="menu" aria-expanded={open} onClick={onToggle}>
      New
    </Button>
  );
}

/** Total Receivables / Total Payables — invoice-aging.hbs / bill-aging.hbs. */
function AgingWidget({ panel, onNavigate }: { panel: AgingPanel; onNavigate: HomeProps['onNavigate'] }) {
  const newRef = useRef<HTMLButtonElement>(null);
  const ageRef = useRef<HTMLButtonElement>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [ageOpen, setAgeOpen] = useState(false);

  return (
    <DashboardPanel
      size="sm"
      title={panel.title}
      description={panel.description}
      action={<NewButton refProp={newRef} open={newOpen} onToggle={() => setNewOpen((o) => !o)} />}
    >
      <Stack gap={6}>
        {/*  Books: a 13 label in neutral/1500 over an 18 medium total. */}
        <Stack gap={1}>
          <Text size="body" tone="secondary">{panel.totalLabel}</Text>
          <Text size="heading" weight="medium">{money(panel.current + panel.overdue)}</Text>
        </Stack>
        <StackedBar
          label={`${panel.totalLabel} by age`}
          format={money}
          segments={[
            { id: 'current', label: 'Current', value: panel.current, slot: 1 },
            {
              id: 'overdue', label: 'Overdue', value: panel.overdue, slot: 5,
              trailing: (
                <Button ref={ageRef} emphasis="tertiary" intent="neutral" size="sm" icon={<Stack gap={0} className="size-full p-1 box-border">{DOWN}</Stack>}
                  label={`${panel.title}: overdue by age`} aria-haspopup="menu" aria-expanded={ageOpen}
                  onClick={() => setAgeOpen((o) => !o)} />
              ),
            },
          ]}
        />
      </Stack>
      <Menu anchor={newRef} open={newOpen} onClose={() => setNewOpen(false)} align="end" label={`New, from ${panel.title}`}
        entries={panel.create.map((c) => ({ id: c.id, label: c.label, icon: <img src="/illustrations/books/home/plus-light.svg" alt="" className="block size-icon-sm" />, onSelect: () => onNavigate(c.section, c.create) }))} />
      <Menu anchor={ageRef} open={ageOpen} onClose={() => setAgeOpen(false)} align="start" label="Overdue by age"
        entries={panel.buckets.map((b) => ({ id: b.label, label: `${b.label}   ${money(b.value)}` }))} />
    </DashboardPanel>
  );
}

/** Cash Flow — cash-flow.hbs: Books' line chart left (8 of 12), the balance column right (4 of 12). */
function CashFlowWidget() {
  const [period, setPeriod] = useState('this-fy');
  const d = CASH_FLOW[period];
  const row = (key: ReactNode, caption: string, value: string, sign?: string) => (
    <Stack gap={1} align="end">
      <Inline gap={2} align="center">
        {key}
        <Text as="span" size="body" tone="secondary">{caption}</Text>
      </Inline>
      <Text as="span" size="subheading">
        {value}{sign ? ` ( ${sign} )` : ''}
      </Text>
    </Stack>
  );
  return (
    <DashboardPanel
      span="full"
      size="md"
      title="Cash Flow"
      description="Amount of money moving in and out of your business"
      action={<Select options={PERIODS.cashFlow} value={period} onChange={setPeriod} ariaLabel="Cash Flow period" />}
    >
      <Inline gap={8} align="start">
        <Stack gap={0} className="flex-1 min-w-0">
          <AreaChart
            appearance="books"
            slot={6}
            label={`Cash balance by month, ${PERIODS.cashFlow.find((p) => p.value === period)?.label}`}
            seriesLabel="Ending Balance"
            format={money}
            formatTick={tickKM}
            data={d.months}
            height={288}
          />
        </Stack>
        {/*  Books' keys: #BCBCD1 opening, #1FC281 incoming, #D64D5B outgoing,
             #1B6DE0 closing — chart/4, /7 and /1 since the chart roles became
             Books' own palette. */}
        <Stack gap={10} align="end" className="flex-none w-field-md pe-4 pt-6">
          {row(<ChartKey tone="neutral" />, `Cash as on ${d.opening.date}`, money(d.opening.value))}
          {row(<ChartKey slot={4} />, 'Incoming', money(d.incoming), '+')}
          {row(<ChartKey slot={7} />, 'Outgoing', money(d.outgoing), '-')}
          {row(<ChartKey slot={1} />, `Cash as on ${d.closing.date}`, money(d.closing.value), '=')}
        </Stack>
      </Inline>
    </DashboardPanel>
  );
}

/** Income and Expense — profit-loss.hbs: keyed totals, the Accrual | Cash switch, Books' bars. */
function IncomeExpenseWidget() {
  const [period, setPeriod] = useState('this-fy');
  const [basis, setBasis] = useState<'accrual' | 'cash'>('accrual');
  const d = INCOME_EXPENSE[period];
  const { income, expense } = d[basis];
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const total = (key: ReactNode, caption: string, value: number) => (
    <Stack gap={1}>
      <Inline gap={2} align="center">
        {key}
        <Text as="span" size="body" tone="tertiary">{caption}</Text>
      </Inline>
      <Text as="span" size="subheading">{money(value)}</Text>
    </Stack>
  );

  return (
    <DashboardPanel
      size="lg"
      title="Income and Expense"
      description="Displays total sales, receipts, and expenses for the current year"
      action={<Select options={PERIODS.incomeExpense} value={period} onChange={setPeriod} ariaLabel="Income and Expense period" />}
    >
      <Stack gap={6}>
        <Inline gap={8} align="start" justify="between" wrap>
          <Inline gap={12} align="start">
            {total(<ChartKey slot={4} />, 'Total Income', sum(income))}
            {total(<ChartKey slot={7} />, 'Total Expenses', sum(expense))}
          </Inline>
          <Segmented
            size="sm"
            label="Basis"
            options={[{ value: 'accrual', label: 'Accrual' }, { value: 'cash', label: 'Cash' }]}
            value={basis}
            onChange={(v) => setBasis(v as 'accrual' | 'cash')}
          />
        </Inline>
        <BarChart
          appearance="books"
          label={`Income and expense by month, ${basis} basis`}
          format={money}
          formatTick={tickKM}
          categories={d.categories}
          height={230}
          series={[
            { id: 'income', label: 'Income', slot: 4, values: income },
            { id: 'expense', label: 'Expense', slot: 7, values: expense },
          ]}
        />
        <Text size="caption" tone="tertiary">* Income and expense values displayed are exclusive of taxes.</Text>
      </Stack>
    </DashboardPanel>
  );
}

/** Top Expenses — top-expenses.hbs. This org has none: Books' own empty line. */
function TopExpensesWidget() {
  const [period, setPeriod] = useState('this-fy');
  const label = PERIODS.topExpenses.find((p) => p.value === period)?.label ?? '';
  //  Books' donut order: green, orange, blue, yellow, purple, cyan.
  const BOOKS_ORDER = [4, 5, 1, 8, 3, 2] as const;
  const slices = TOP_EXPENSES.slice(0, 6).map((e, i) => ({ ...e, slot: BOOKS_ORDER[i] }));
  const total = slices.reduce((a, s) => a + s.value, 0);
  return (
    <DashboardPanel
      size="lg"
      title="Top Expenses"
      description="Top expenses across various categories for the chosen period"
      action={<Select options={PERIODS.topExpenses} value={period} onChange={setPeriod} ariaLabel="Top Expenses period" />}
    >
      {slices.length ? (
        <DonutChart label={`Top expenses, ${label}`} format={money} centre={{ caption: 'All Expenses', value: money(total) }} slices={slices} />
      ) : (
        <Stack gap={0} align="center" justify="center" className="h-full">
          <Text size="body" tone="tertiary">{`No Expense recorded for ${label.toLowerCase()}`}</Text>
        </Stack>
      )}
    </DashboardPanel>
  );
}

/** Projects — projects-list.hbs. Nothing on the watchlist yet: Books' invitation to add some. */
function ProjectsWidget({ onNavigate }: { onNavigate: HomeProps['onNavigate'] }) {
  const [view, setView] = useState('hours');
  const hours = PROJECTS.reduce((a, p) => a + p.unbilled, 0);
  const expenses = PROJECTS.reduce((a, p) => a + p.unbilledExpense, 0);
  return (
    <DashboardPanel
      size="lg"
      title="Projects"
      description="Projects that are on your watchlist are displayed here"
      footer={
        <Button emphasis="tertiary" size="sm" iconRight={<Stack gap={0} className="size-icon-xs">{ARROW_THIN_RIGHT}</Stack>} onClick={() => onNavigate('projects')}>
          Show All Projects
        </Button>
      }
    >
      <Stack gap={8} className="h-full">
        <Segmented
          label="Unbilled"
          options={[
            { value: 'hours', label: `Unbilled Hours ${hours ? `${hours}:00` : '00:00'}` },
            { value: 'expenses', label: `Unbilled Expenses ${money(expenses)}` },
          ]}
          value={view}
          onChange={setView}
        />
        <Stack gap={0} align="center" justify="center" grow>
          <Button emphasis="tertiary" onClick={() => onNavigate('projects')}>Add Project(s) to this watchlist</Button>
        </Stack>
      </Stack>
    </DashboardPanel>
  );
}

/** Bank and Credit Cards — banks-list.hbs: name over type, amount right-aligned, no header row. */
function BanksWidget({ onNavigate }: { onNavigate: HomeProps['onNavigate'] }) {
  return (
    <DashboardPanel
      size="lg"
      title="Bank and Credit Cards"
      description="Overview of banks and credit cards added in Zoho Books"
      footer={<Button emphasis="tertiary" size="sm" onClick={() => onNavigate('banking')}>Show All Banks</Button>}
    >
      <Stack gap={6}>
        {BANKS.uncategorized ? (
          <Banner tone="warning">
            <Inline gap={4} align="center" wrap>
              <Text as="span" size="body-sm" weight="medium" tone="inherit">{BANKS.uncategorized} Uncategorized Transactions</Text>
              <Button emphasis="tertiary" size="sm" iconRight={<Stack gap={0} className="size-icon-xs">{ARROW_THIN_RIGHT}</Stack>} onClick={() => onNavigate('banking')}>Categorize now</Button>
            </Inline>
          </Banner>
        ) : null}
        {BANKS.accounts.length === 0 ? (
          //  Books' banks-list empty state.
          <Stack gap={2} align="center" justify="center" className="pt-20">
            <Text size="body" tone="tertiary">Yet to add Bank and Credit Card details</Text>
            <Inline><Button emphasis="tertiary" onClick={() => onNavigate('banking')}>Add Bank Account</Button></Inline>
          </Stack>
        ) : null}
        <Stack gap={0}>
          {BANKS.accounts.map((a, i) => (
            <Stack key={a.id} gap={0}>
              {i > 0 ? <Divider /> : null}
              <Inline justify="between" align="center" gap={6} className="py-5">
                <Stack gap={0} className="min-w-0">
                  <Text as="span" size="body" truncate>{a.name}</Text>
                  <Text as="span" size="body-sm" tone="tertiary">{a.type}</Text>
                </Stack>
                <Text as="span" size="body" className="tabular-nums">{money(a.amount)}</Text>
              </Inline>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </DashboardPanel>
  );
}

/** Account Watchlist — account-watchlist.hbs: plain rows, amounts right, Accrual | Cash in the header. */
function WatchlistWidget() {
  const [basis, setBasis] = useState('accrual');
  return (
    <DashboardPanel
      size="lg"
      title="Account Watchlist"
      action={<Select options={[{ value: 'accrual', label: 'Accrual' }, { value: 'cash', label: 'Cash' }]} value={basis}
        onChange={setBasis} ariaLabel="Account Watchlist basis" />}
    >
      <Stack gap={0}>
        {WATCHLIST.map((w, i) => (
          <Stack key={w.id} gap={0}>
            {i > 0 ? <Divider /> : null}
            <Inline justify="between" align="center" gap={6} className="py-6">
              <Text as="span" size="body" truncate className="min-w-0">{w.name}</Text>
              <Text as="span" size="body" className="tabular-nums">{money(basis === 'cash' ? w.cash : w.accrual)}</Text>
            </Inline>
          </Stack>
        ))}
      </Stack>
    </DashboardPanel>
  );
}

/* ── popups ──────────────────────────────────────────────────────────────── */

/**
 * "See What You Can Do". Books' popup pairs each idea with an animated Claude
 * demo; this first cut lists the seven ideas and their copy, and the demos are
 * the next pass (docs/BOOKS-PORT.md, Home pass 3).
 */
/** Books' idea glyphs, by idea (mcp-ideas-modal.ts IDEA_ICONS). */
const IDEA_MARKS: Record<string, ReactNode> = {
  dashboard: IDEA_DASHBOARD, ask: IDEA_ASK, transaction: IDEA_TRANSACTION, overdue: IDEA_REMINDER,
  cashflow: IDEA_CASHFLOW, quote: IDEA_QUOTE, expenses: IDEA_ALERT,
};

const demoUrl = (scene: string, label: string) =>
  `/demos/claude/index.html?scene=${scene}&service=${encodeURIComponent('Zoho Books')}&label=${encodeURIComponent(label)}`;

/**
 * "See What You Can Do" — Books' McpIdeasModal: a hero with Books and Claude
 * joined, the ideas down the left, and the open idea's animated Claude demo
 * with what it means for you. 900 wide, centred.
 */
function IdeasModal({ onClose, onConnect, onLearnMore }: { onClose: () => void; onConnect: () => void; onLearnMore: () => void }) {
  const [ideaId, setIdeaId] = useState<string>(MCP_IDEAS[0].id);
  const idea = MCP_IDEAS.find((i) => i.id === ideaId) ?? MCP_IDEAS[0];
  return (
    <Modal
      open
      variant="showcase"
      heroTitle
      width="xl"
      bodyPad="none"
      title={MCP_IDEAS_COPY.title}
      titleAccent={MCP_IDEAS_COPY.titleAccent}
      description={MCP_IDEAS_COPY.subtitle}
      art={(
        <LinkedMarks
          start={{ src: '/illustrations/books/mcp/books-logo.svg', label: 'Zoho Books' }}
          end={{ src: '/illustrations/books/mcp/claude-icon.svg', label: 'Claude' }}
        />
      )}
      note={(
        <Inline gap={3} align="center">
          <Text as="span" size="body-sm" tone="tertiary">{LOCK_OUTLINE}</Text>
          <Text as="span" size="body-sm" tone="tertiary">{MCP_IDEAS_COPY.note}</Text>
        </Inline>
      )}
      onRequestClose={onClose}
      secondaryAction={{ label: MCP_IDEAS_COPY.learnMore, iconRight: 'external-link', onSelect: onLearnMore }}
      primaryAction={{ label: MCP_IDEAS_COPY.connect, onSelect: onConnect }}
    >
      <VerticalTabs
        label={MCP_IDEAS_COPY.listLabel}
        items={MCP_IDEAS.map((i) => ({ id: i.id, label: i.label, icon: IDEA_MARKS[i.id] }))}
        value={ideaId}
        onChange={setIdeaId}
      >
        <Stack gap={12}>
          <EmbedFrame src={demoUrl(idea.id, idea.animation)} title={idea.animation} />
          <Stack gap={3}>
            <Text as="h3" size="subheading" weight="semibold">{idea.title}</Text>
            <Text size="body" tone="secondary">{idea.description}</Text>
          </Stack>
        </Stack>
      </VerticalTabs>
    </Modal>
  );
}

/** "+ New Dashboard" — Books' custom-dashboard-modal: a name, a description, who it is shared with. */
function NewDashboardModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [share, setShare] = useState('me');
  const close = () => { setName(''); setDesc(''); setShare('me'); onClose(); };
  return (
    <Modal
      open={open}
      title="New Dashboard"
      width="md"
      onRequestClose={close}
      primaryAction={{ label: 'Save', onSelect: close, disabled: !name.trim() }}
      secondaryAction={{ label: 'Cancel', onSelect: close }}
    >
      <Stack gap={8} className="py-6 px-10">
        <Field label="Dashboard Name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Field label="Description">
          {(p) => <Textarea id={p.id} aria-describedby={p.describedBy} value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} />}
        </Field>
        <RadioGroup
          label="Share With"
          layout="stacked"
          value={share}
          onChange={setShare}
          options={[
            { value: 'me', label: 'Only Me' },
            { value: 'selected', label: 'Only Selected Users & Roles' },
            { value: 'everyone', label: 'Everyone in Zoho Books in This Organization' },
          ]}
        />
      </Stack>
    </Modal>
  );
}
