# Overnight plan — 7 Dec 2026

The user asked (7 Dec 2026, ~03:30 IST, before sleeping) for the canon to become
"the exact Books", working autonomously. Their usage credits reset at 07:10 IST; if
work stops on a limit, resume after that from the first unchecked item below.

Source of truth: the live Books app at `~/zohobooks_web/jsapps` (branch
`zoho_mcp`) and the user's screenshots. Follow the canon's CLAUDE.md: tokens
only, Books' exact colours as `frame/*` primitives + roles in
`design-refs/zf-colours.md` (then `npm run tokens:sync`), new pieces as canon
components with a story and a registry entry, screens composed from `@canon`.
Verify each item: `npx tsc -b`, `npm run check` (only pre-existing failures may
remain), eslint on touched files, Storybook render, screenshots via the
scratchpad `cdp-shot.mjs`.

## Follow-up — 7 Dec 2026, afternoon: the user's review

- **Light Pane:** the logo band, rail edge and rail fill now match Books (`nav/brand-well`, `chrome/rail-surface`); the right utility rail is NOT themed.
- **Record toolbar:** the canon `DetailsMenuBar` is Books' `.details-menu-bar` (40px #F7F8FC bar, flat 29px items, 20px rules, white + #D6D9E4 on hover). Every record screen uses it, through `ActionBand` and `SalesTxnDetails`. `DetailsToolbar` got the same look.
- **Nav hover:** rows are `nav/item-hover` (#333850, or #EAEAFB under Light Pane) and the + is `nav/add-surface` (#4C526C, or #DEDEF2 under Light Pane). The + set now matches Books' `navbar-routes.ts` quickCreate: Timesheet, Price Lists, Adjustments, Scheduled Invoices, Payments Received, Payments Made and Deliveries gained one, and Projects lost its own.
- **Inventory menu:** Inventory Adjustments moved from Items to Inventory, after Assemblies, following Books' erp-navbar.js. Both lists now show dates as dd/MM/yyyy like every other list, and the Adjustments list keeps every row on one line with nothing under the config cell. Both records use the Books toolbar.
- **Lists and forms are back in the canon's own style:**
  - Lists: PageChrome, PageHeader, Table, StatusBadge, Avatar, ColumnConfig and ActionBar.
  - Records: SplitView and MiniList.
  - Forms: CreatePage, FormSection/FormRow and ProductTable.
  - Scope: every menu from Items to Custom Modules. Books' columns, data and behaviour are kept.
  - `ListTable`, `ListHeader`, `LineItemEditor` and `SummaryTotals` are deprecated.
  - Settings, Home and Reports keep their Books-faithful layouts.
- **Canon gaps the conversion surfaced (open):**
  - `Table`: no muted rows (inactive records show a badge), no row actions on hover, no row click.
  - `ProductTable`: can't flag a single invalid row or cell (errors go in a Banner); always offers "Add Header"; has no `empty` text.
  - `Select`: no search or type-to-add.
  - `InputField`: no leading prefix (INR is a suffix).
  - `PageHeader` list: no "New ⌄" split button (extras moved into ⋯); `views` is required.
  - `Checkbox`: no `id`.
  - `FormRow`: no error message text and no wrapping long labels.
  - `Text as="a"`: its onClick gets no event.
  - `ActionBar`: actions don't pass their anchor.

## Status — 7 Dec 2026, ~10:45 IST: every menu is ported

All of sections 1–5 are done: Home (all four tabs, footer, popups), the shell
and the top bar (every panel), Reports (Center, every report, details,
customize, custom reports, schedule, share, export), Settings (Organization
Profile, Branding with live theming, AI Integration's four tabs), Items, Inventory,
Sales, Purchases, Time Tracking, Banking, Filing & Compliance, Accountant,
Documents and Custom Modules. `npx tsc -b` is clean and `npm run check`
passes (447 files, 159 components). The only eslint errors are the 13 files
that predate the night. Nothing is committed.

Open for the user: the sample-books reconciliation (the last box in section
5), and two unused pre-port files, PaymentsAndDelivery.tsx and
TermsAndConditions.tsx, left in place because they're tracked in git.

## 1 · Home, shell and top bar (in progress)

- [x] Sidebar corner: rounded logo band, one continuous edge line
- [x] Location picker (`FilterDropdown`), no header jump
- [x] Getting Started full-bleed band
- [x] Recent Updates = Books' timeline + sticky help cards
- [x] Zia's Summary = Books' layout, typing greeting, cards at 3s, charts
- [x] Top bar functionality — every control's panel (Popover, DropdownList,
      Flyout, QuickCreateMenu, OrgSwitcherPanel, NotificationsPanel,
      ReferPanel, ProfilePanel, AppsPanel; src/app/screens/BooksTopBar.tsx);
      Books' default avatar (user-thumbnail.png); search scope defaults to
      Customers on non-searchable pages, as Books does
- [x] Collapsed sidebar = Books' 72px rail: labels now wrap at 50px, 10px,
      0.1px tracking ("Time / Tracking", "Filing & / Complia…") — the rest
      (icon above label, corner triangle, blue tile, logo mark, toggle) was
      already Books'
- [x] Sweep Home for anything still different from Books — every Home glyph is
      now Books' own (zfi-org tile, plus-circled-filled "New" in #188DFA, `down`
      aging caret, plus-light menu items, zb-mcp-new-tab, arrow-thin-right,
      ac-plus "New Dashboard", pro_inv_checklist tab sparkle, pill-play,
      zfi-copy, play, blue-tick; `src/app/data/home-marks.tsx`); `Button.icon`
      and Tabs item icons accept a supplied mark; `Text size/weight="inherit"`
      so off-ramp sizes never stack a second class (`cn` doesn't resolve
      conflicts); an 18px `books-icon-lg` size replaced an invalid `size-9`
- [x] Home's still-open items: Books' dashboard footer (`DashboardFooter`, on
      Dashboard / Getting Started / Recent Updates), the feedback strip and
      dialog with its thank-you popup (`PromptStrip`, `ReactionPicker`, `Modal
      variant="notice"`), the mobile-app promotion (its footer slide; Books'
      separate popup is Invoice-lite / Sandhai only), and the MCP banner art's
      exact wash and dot shimmer (`shimmer-dots`)

## 2 · Reports menu — all reports and the full details view

- [x] Reports Center (user screenshot): header band ("Reports Center", centred
      "Search reports", "Create New Report", kebab), doodle background, left
      card (Home, Favorites, Shared Reports, My Reports, Scheduled Reports,
      FOLDER list with its menu), right card "All Reports 123" table (star,
      name link, folder, created by, last visited)
- [x] Every report and folder Books lists, with search, favourites, folder
      filtering and the empty states
- [x] Report details: header (menu toggle, folder breadcrumb, title • range,
      action buttons, Export menu, refresh, close), Filters row (Date Range,
      Report Basis, More Filters, Run Report split), Table View / Chart View,
      Compare With, Customize Report Columns, the report table (P&L, Balance
      Sheet, Cash Flow… exact layouts; generic tables for the rest), Chart View
      (X-axis / Y-axis pickers, Set target, chart type, "No data found."),
      Insights
- [x] Check every function and every screen against Books — compared against
      the user's three screenshots (Reports Center, P&L Table View, P&L Chart
      View); the other reports follow the same shell. Remaining gaps: the report
      catalogue comes from Books' server, so it is Books' fixture list filtered to
      an India org; Books' full customization panel (General / Show Columns /
      Layout tabs) is reduced to the column modal; schedule / share / PDF / XLS
      confirm with a toast instead of Books' dialogs. Parent fixes: Run Report's
      action half fades Bootstrap-style while the caret stays live
      (`SplitButton actionDisabled`).
- [x] Close the Reports gaps above: Books' Customize Report panel (General /
      Show Columns / Layout), the Schedule Report and Share dialogs, PDF / XLS
      export, the Reports Center ⋯ menus — done 7 Dec 2026: `CustomizePanel`
      (Customize Report + the 5-step Create Custom Report), `ColumnPicker`,
      `TokenSelect`, `SharePermissions`, `ScheduleList`, `PrintArea`, Menu
      headings, ToolButton `dot` / `link`; ReportDetails.tsx, Reports.tsx,
      ReportsDialogs.tsx, data/reports-sheet.ts, reports-export.ts (real
      XLSX / XLS / CSV), reports-schedule.ts

## 3 · Settings → Organization: Profile and Branding (with functionality)

- [x] Plan from Books' templates, then build both pages with working forms
      (fields, validation, logo upload, save → toast, FormFooter)
      — OrgProfile.tsx / Branding.tsx (+ useBranding.ts, data/org-profile.ts);
      canon: PreferenceRow, FieldInput, ComboSelect, PrefAlert, LogoUpload,
      ThemeSelection; RadioGroup options gained `description`; Books' accent
      and Light Pane repaint the app via tokens/books-theme.css
      ([data-accent] / [data-appearance] on <html>). Parent follow-up: the
      uploaded logo now shows in Home's org tile (80% width, as Books).

## 3b · AI Integration's remaining tabs = Books ("anything missed")

- [x] AI Agents tab = Books' ziaagents page (templates/settings/ai/ziaagents,
      claude-agent.hbs, agent-access-modal): its table/cards, states, dialogs
      and glyphs; Setup tab checked against setup.hbs — done 7 Dec 2026:
      AiAgents.tsx, AiSetup.tsx (+ ClaudeAgentPage), data/ai-agents.ts; canon
      `AgentCard`, `VendorCard`, `StepStrip`, `ChatThread`, OptionCardGroup
      `appearance="radio"`, Modal `backAction`; `agents/*` colour roles

## 4 · Icons and the canon itself

- [x] Replace stand-in roster glyphs on every Books screen with Books' own
      SVGs (copied verbatim into `public/illustrations/books/…` or inlined as
      `currentColor` marks), same size and colour — DONE: Home, the top bar,
      the settings shell, AI Integration (usage note user-hollow + arrow in
      #084298) and the MCP screens (zb-mcp-clock, zb-mcp-new-tab, lock, the 8px
      down-open-mini carets, zfi-copy / tick_filled inside CopyField,
      CapabilityTags, Disclosure, MenuTrigger via `src/canon/icons/books.tsx`).
      Screens import `src/app/data/books-glyphs.tsx` (generated by the
      scratchpad `gen-books-glyphs.py`; add a name and re-run). DEFERRED, on
      purpose: Invoices, Bills, Purchase Orders, Sales Contracts, Scheduled
      Invoices and Invoice Details predate the Books-exact port and will be
      rebuilt menu by menu, so their glyphs change then (the AI Agents tab
      now uses Books' own glyphs, see 3b); the status-bar glyphs come from Zoho's external WMS bar (not in Books'
      source). Then whatever Reports and Settings leave behind
- [x] Add any missed components / models to the canon; keep the registry,
      stories and `docs/COMPONENTS.md` current — 132 components, every one with
      a story and a registry entry (`npm run check` enforces it); catalogue
      regenerated

## 5 · Next menus in nav order (the agreed order after Home; Reports was pulled forward)

Sections 1–4 were finished by ~05:10 IST: `npx tsc -b` clean, `npm run check`
passes (145 components); the only eslint errors are the ones that predate the
night (NewSalesContract, PaymentsAndDelivery, Avatar, ColumnConfig,
DetailsToolbar, Menu, MiniList, Nav, PageHeader, ProductTable, RichTextEditor,
Select, SettingsMatrix, StatusBadge).

- [x] Items menu = Books exactly — All Items: `ListHeader` + `ListTable`
      (new canon components) give Books' view picker, + New, the ⋯ menu (Sort by,
      Import, CSV Export Items / Current View, Preferences, Refresh List, Reset
      Column Width), bulk bar (Mark as Active / Inactive, Delete) and module
      table; a record opens beside the 360 list (Overview / Transactions /
      History, Edit, More → Clone / Mark as Inactive / Delete); New / Edit / Clone
      use Books' item form with validation, INR prices (`FieldInput prefix`),
      accounts, Preferred Vendor, Default Tax Rates and the fixed Save / Cancel
      bar; Quick Create "Item" and "Search in Items" land there. Price Lists and
      Inventory Adjustments (the menu's other two children) are still to port
- [x] Items' other two entries: Price Lists and Inventory Adjustments (list,
      details, new forms, behaviour) — 7 Dec 2026: both nav children open
      Books' screens. Price Lists: list (name + description, Currency, Details,
      Pricing Scheme, Round Off Preference; hover Edit | Mark as Inactive |
      Delete), rows open the form (Books has no details page); form with Sales
      / Purchase, the All Items / Individual Items band (new `ChoiceBand`),
      Markup / Markdown % (`FieldInput suffix`), Round Off To + View Examples,
      or per-item rates / volume ranges / discount with Update Rates in Bulk;
      Books' validation. Inventory Adjustments: list with Filter By Type /
      Period, bulk Convert to Adjusted / Delete, details beside the 360 list
      (Edit, PDF/Print, Convert to Adjusted, Clone, Delete, Show PDF View),
      form with Quantity / Value mode, account / reason / location, item grid
      (available ↔ new on hand ↔ adjusted), attachments, Save as Draft /
      Convert to Adjusted, Books' validation. `ListTable` gained `subtext` and
      `rowActions`; `BooksGlyph` gained `tick-circled`; `stock/*` colour roles
      were added.
- [x] Inventory menu = Books exactly (every child the India nav shows, list →
      details → new/edit, behaviour). The nav shows one child, Assemblies:
      list (views, ⋯, bulk Delete, status colours), the empty intro (new
      `ListIntro`), details with actions and the PDF view (new
      `StatusRibbon`), the New / Edit form with Books' validation, Save as
      Draft / Assemble / Save and Confirm and stock consumption.
- [x] Sales A — Customers, Quotes, Sales Orders = Books exactly — 7 Dec 2026:
      Customers.tsx (list, details with Overview / Comments / Transactions /
      Mails / Statement, New Transaction ▾ into the other Sales forms, the
      tabbed customer form with GST / address / contact persons and Books'
      validation), Quotes.tsx and SalesOrders.tsx (lists with Books' status
      colours and SO progress dots, details with WHAT'S NEXT? + the PDF view,
      status actions, CSV export) over one SalesTxnForm (+ SalesTxnDetails);
      canon `LineItemEditor`, `SummaryTotals`, `DocumentPreview`, StatusRibbon
      tones accepted / overdue / error / void, `txn/*` colour roles; data
      customers.ts, quotes.ts, salesorders.ts, sales-txn.ts, sales-doc.ts
- [x] Sales B — Invoices (rebuild the pre-port Invoices / InvoiceDetails /
      NewInvoice to Books exactly), Payments Received, Credit Notes — 7 Dec 2026:
      list → details → form for all three on one receivables ledger
      (screens/useSales.ts): recording a payment or applying a credit note moves
      INV-000001 (₹11,122.00, Kaveri Logistics, "Overdue by 53 days", as Home and
      Reports) to Partially Paid / Paid; payments and credit notes open on Books'
      intro pages. Invoice actions, What's Next, TAX INVOICE sheet, TDS / TCS;
      Record Payment with unpaid-invoice allocation, receipt, refund; credit
      notes with Apply to Invoices and Refund. Canon: `WhatsNext`,
      `ReceiptPreview`, `sales/*` roles; Home's New Customer Payment and Quick
      Create → Customer Payment land on the payment form
- [x] Sales C — Sales Contracts, Scheduled Invoices (and any other Sales child)
      Done 7 Dec 2026. Sales Contracts = Books' code (list, ERP details with the
      `EntityStatus` fold badge, Submit for Approval → Approve / Reject → Convert
      to Invoice / Sales Order, Terminate with reason, Delete; tabs Overview /
      Contract Items / Related Transactions / Activity Logs; form with
      `PricingItemEditor`, Books' validation, Save as Draft / Save and Submit ▴
      Save and Approve). Scheduled Invoices = Books' Recurring Invoices (list with
      bulk Resume / Stop / Delete, intro, details with child invoices, Next
      Invoice and Recent Activities, Create Invoice into the ledger, Stop /
      Resume / Clone / Delete; form with Repeat Every / Start On / Ends On / Never
      Expires). New `contract/*`, `recurring/*` roles, `shadow-erp-card`, 11 Books
      glyphs. Shots: scratchpad sales-c/shots/01–11.
- [x] Purchases A — Vendors, Expenses, Purchase Orders (rebuild the pre-port
      PurchaseOrders.tsx) — done 7 Dec: list · details · form for all three
      (screens Vendors / Expenses / PurchaseOrders, data vendors / expenses /
      purchaseorders; old data/purchase-orders.ts removed); one ₹10,000.00
      Other Expenses / Petty Cash expense, no payables, POs unbilled;
      `DocumentPreview` + billToLabel / deliverTo. Shots: scratchpad
      purchases-a/01–14.
- [x] Purchases B — Bills (rebuild the pre-port Bills.tsx / NewBill.tsx),
      Payments Made, Purchase Agreements (rebuild NewPurchaseAgreement.tsx) —
      done 7 Dec: list · details · form for all three (screens Bills / NewBill /
      PaymentsMade / PurchaseContracts / NewPurchaseAgreement, store
      usePayables, data bills / paymentsmade / purchaseagreements); two goods
      bills to Inventory Asset, both paid from Petty Cash in June (₹20,798.55 =
      Home's June cash outgoing), Total Payables stays ₹0.00, P&L unchanged;
      `LineItemEditor` + accountOptions (ACCOUNT column). Nav leaf now reads
      "Purchase Contracts" (Books' name). Shots: scratchpad purchases-b/01–12.
- [x] Time Tracking (Projects, Timesheet) + Banking — done 7 Dec (screens
      Projects / Timesheet / Banking, store useTimeTracking, data projects /
      timesheet / banking). No projects or time (Home agrees) → Books' intros;
      Petty Cash register opening ₹-1,326,201.79 → ₹-1,357,000.34 (Home's closing
      omits the April expense; BS Petty Cash counts the expense only — noted in
      data/banking.ts). Shots: scratchpad time-banking/01–17.
- [x] Accountant (Manual Journals, Chart of Accounts, Budgets) + Filing &
      Compliance (GST Filing) — done 7 Dec 2026 (screens ManualJournals /
      ChartOfAccounts / Budgets / GstFiling, store useAccounting with ONE posted
      ledger derived from useSales + usePayables + expenses + published journals;
      data accounts / journals / budgets / gstfiling). COA Petty Cash ₹30,798.55 Cr
      (all postings) vs Reports BS -10,000.00 (TXNS omits the bills) — see the
      reconcile item below. Shots: scratchpad accountant/01–20.
- [x] Documents + Custom Modules (Deliveries) — 7 Dec 2026. Documents: Books'
      own nav replaces the sidebar (new `ModuleNav`, ← Back), All Documents /
      Files (drag-and-drop intro, new `DropZone`) / Bank Statements (auto-upload
      intro) / Compliance folder / Trash, upload (object URLs), filter, sort,
      bulk Move to / Add to / delete, the 30% details pane (rename, preview,
      Zoom In, Associated to), folder modal with validation, Trash restore /
      empty. Deliveries: the Delivery module added to Settings → Custom Modules
      with ten fields, and its list / details / form generated from them
      (ModuleRecords.tsx). See BOOKS-PORT rows 11–12. Shots: scratchpad docs-cm/01–18.
- [ ] FOR THE USER — reconcile the sample books: Home's Cash Flow (from the
      user's live-Books screenshot: opening ₹-1,326,201.79, outgoing ₹20,798.55)
      leaves out the ₹10,000 April expense; the Balance Sheet's Petty Cash
      (-10,000.00) counts only that expense; Banking's Petty Cash counts both
      (₹-1,357,000.34); Chart of Accounts' live ledger has no opening balance and
      shows ₹30,798.55 Cr (the expense + both bill payments); Reports'
      data/reports.ts also leaves out the two paid bills.
      Pick one model (e.g. date the expense in the prior FY,
      or recompute the Balance Sheet from the full ledger) — data/banking.ts
      documents the three figures
