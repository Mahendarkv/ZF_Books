# Catalyst "Submodule UX V2 · Zoho ERP" → canon port

Source: https://t277-submodule-erp-ux-60084712969.development.catalystserverless.in/app/index.html
(one HTML file, ~1 MB: 320 KB CSS, 780 KB JS, ~500 functions). Decision: port to
`@canon`, phase by phase, comparing each phase against the live site.

Rules that apply (CLAUDE.md): `src/app/**` imports `@canon` only; no styled bare
markup; no raw values; anything missing is built in `src/canon/_incoming/<Name>/`
with stories and a `registry.json` entry, then reviewed before it is exported.

## Phases (source order → port order)

| # | Phase | Source section | Status |
| --- | --- | --- | --- |
| 0 | Quotes / Sales Orders submodule mapping, Manage rules, Configure rule | Figma 16:1169 | done |
| 1 | Invoices settings: Preferences tab, Preferences drawer, Sub-Modules list + Overview note, Fields list | "V2 round 13" | partly done (see below) |
| 2 | Settings shell parity: nav tree, page header, tab thumb, widget rail | "Settings shell" | not started |
| 3 | Roles list + New/Edit Role (2 steps, segmented access control) | "Roles list + editor" | not started |
| 4 | New sub-module wizard (step 1) → success screen | "New sub-module", "Success" | not started |
| 5 | Manage access, Assign layouts to roles (single + bulk) | "Manage access…", "Assign Layouts…" | not started |
| 6 | Layout builder: canvas, palette, sections, sub-tabs, drag and drop | "Layout builder", "Drag and drop", "Sub-tab" | not started |
| 7 | Field panel for every data type; criteria component; lookup/dependent columns | "Round 17", "Criteria component" | not started |
| 8 | Portal access for a sub-module | "Portal access (V2)" | not started |
| 9 | ERP app shell + creation form following the saved layout; invoice pages; form-header layout control + gear | "ERP app shell", "The invoice pages", round 13 | not started |
| 10 | Prototype controls (empty vs sample data, view-as-role) | "Prototype controls" | not started |

## Phase 1 — what is still missing
- Form-header gear menu (Preferences / Manage Custom Fields / Manage Layouts / PDF Template) that opens the drawer — needs phase 9.
- Sub-module Overview: portal access, access permission chips, layouts table, Edit / Manage Access / More.
- Drawer Fields tab should list the open layout's fields, not all custom fields.
- Sub-Modules empty state + "How it works" flowchart; "New Sub-Module" and the converted-state band.
- Setup Fee Label shows its label twice (canon `Field` always shows it).

## Canon gaps to expect (report to the user before building each)
Candidate `_incoming` components, by phase: segmented access-control matrix (3),
role × permission table (5), layout builder canvas + palette + drag layer (6),
field-type panel (7), criteria editor (7), swimlane flowchart (1/4), sliding-thumb
tab indicator (2 — check `Tabs`), popover menu for layout switching (9).
Existing canon already covers: SettingsShell, Tabs, Table, Modal, SidePanel,
Select, Checkbox, Toggle, RadioGroup, Banner, StatusBadge, Toast.

## Method per phase
1. Read the source section(s) and screenshot the live site (Brave headless) as the reference.
2. Gap list → incoming components → review at localhost:6006.
3. Compose screens from `@canon`; `npm run check` must pass.
4. Screenshot ours beside the reference; list every difference in this file.

Node for this repo: `~/.local/node-v26.14.0-darwin-arm64/bin` (v26.15 under `~/.local/node` breaks npm).
