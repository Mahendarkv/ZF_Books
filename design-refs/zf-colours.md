# ZF Colours

Every colour variable in the system: **200 primitives, 109 semantic roles in two modes, 5 brand
tokens in two hues** — 424 values in all. Generated from the Figma file `Tin Tin`; the contract is
§1.1–§1.3 of `zf-design-cannon.md`.

> Transcribed into the repo on 2026-08-20. `scripts/gen-tokens.mjs` parses the tables below and
> emits `src/canon/tokens/{primitives,semantic,brand}.css`, then verifies every alias resolves to
> the stated hex. Do not hand-edit the generated CSS — edit this file and re-run
> `npm run tokens:sync`.

| | |
|---|---|
| Primitives | 200 — 9 hue families × 22 steps, plus `base/white` and `base/black` |
| Semantic roles | 109, each with a Light and a Dark value |
| Brand tokens | 5, each with a Blue and a Red value |
| Aliased | 108 of 109 roles point at a primitive; only `overlay/scrim` carries a raw value |
| Verified | 424 values round-trip from CSS back to Figma; 0 mismatches |
| **Unconsumed** | **27 roles have no component bound to them** — §6 |
| **Collisions** | 3 pairs share a value where they must not — §7 |

---

## 1. The three layers

```
primitives   --zf-blue-1200: #3874EB;                         a value, no meaning
     ↓
semantic     --zf-color-primary-default: var(--zf-blue-1200);  a meaning, two modes
     ↓
component    background: var(--zf-color-primary-default);      a use
```

**Only ever consume the middle layer.** A primitive is identical in Light and Dark, so anything
bound to one cannot theme.

### Naming

| Layer | Figma | CSS | TypeScript |
|---|---|---|---|
| Primitive | `color/blue/1200` | `--zf-blue-1200` | — |
| Semantic | `surface/default` | `--zf-color-surface-default` | `color['surface/default']` |
| Brand | `brand/solid` | `--zf-color-brand-solid` | `color['brand/solid']` |

### Theme and brand are attributes, not a provider

| | Selector | Default |
|---|---|---|
| Light | `:root`, `[data-theme="light"]` | ✔ |
| Dark | `[data-theme="dark"]`, or the OS via `prefers-color-scheme` | |
| Blue | `:root`, `[data-brand="blue"]` | ✔ |
| Red | `[data-brand="red"]` | |

Independent, and on any element — so a dark panel inside a light page is `<div data-theme="dark">`
and nothing else.

---

## 2. Primitives

9 hue families × 22 steps. **The step is a lightness index, not a weight**: 100 is the lightest,
2200 the darkest, and the same step in two families is the same lightness.

| Step | Neutral | Blue | Sky | Cyan | Green | Yellow | Orange | Red | Purple |
|---|---|---|---|---|---|---|---|---|---|
| **100** | `#FAFAFC` | `#FAFBFC` | `#F7FBFC` | `#F5FCFC` | `#F7FCFA` | `#FCF9F2` | `#FCFAF7` | `#FCFAFA` | `#FBFAFC` |
| **200** | `#F7F8FC` | `#F5F7FC` | `#F2F9FC` | `#EDFCFC` | `#F0FCF7` | `#FCF6E8` | `#FCF6F0` | `#FCF5F5` | `#F9F7FC` |
| **300** | `#F5F6FC` | `#F0F5FC` | `#EBF7FC` | `#DEFCFC` | `#E3FCF2` | `#FCF3E1` | `#FCF2E8` | `#FCF0F1` | `#F6F2FC` |
| **400** | `#F0F1FA` | `#EBF2FC` | `#E6F3FA` | `#DCFAFA` | `#E1FAF0` | `#FAEED7` | `#FAEEE3` | `#FAEDEE` | `#F4F0FA` |
| **500** | `#E9EAF5` | `#E1EBFC` | `#DBEFF9` | `#C3FAFA` | `#D7F5E9` | `#FAE9C8` | `#FAE6D5` | `#FDE1E6` | `#EEE6FA` |
| **600** | `#DFE0EB` | `#D8E4FB` | `#CCEBFB` | `#AFF6F6` | `#B6F6DC` | `#FCE1AB` | `#FCDCC0` | `#FAD7D9` | `#E7D8FD` |
| **700** | `#CED0DE` | `#C0D5FD` | `#AFDEF6` | `#9CEAEA` | `#A3EBCE` | `#FCCE72` | `#FBC99E` | `#FFBFC3` | `#D9C8F1` |
| **800** | `#C3C5D4` | `#B1CAFC` | `#95D7F9` | `#7EE6E6` | `#7EEDC1` | `#FFC34A` | `#FFB87B` | `#FAB1B6` | `#D1B8F7` |
| **900** | `#AEB1C2` | `#94B3F2` | `#70C5EF` | `#50DBDB` | `#61DCAB` | `#F1AB1F` | `#F29F56` | `#F59399` | `#C19DF8` |
| **1000** | `#9598AB` | `#769BE7` | `#59ABD4` | `#36C2C2` | `#41C590` | `#D59109` | `#D8863F` | `#E07980` | `#A984E2` |
| **1100** | `#71758F` | `#4F7EDB` | `#3290BF` | `#11A6A6` | `#23A671` | `#AD7503` | `#C46614` | `#D1525A` | `#8D5BD9` |
| **1200** | `#6A6E85` | `#3874EB` | `#188FBA` | `#0E9999` | `#259669` | `#9C6C0C` | `#B25F17` | `#C9474F` | `#8256C4` |
| **1300** | `#565A70` | `#2762D9` | `#0D789E` | `#068080` | `#068754` | `#855800` | `#9E4B03` | `#B2343C` | `#713DBF` |
| **1400** | `#51556B` | `#1C5BD9` | `#067299` | `#087878` | `#127A51` | `#7A5304` | `#964600` | `#B22D36` | `#6C39B8` |
| **1500** | `#4A4D63` | `#1E53BD` | `#13628A` | `#186666` | `#116F49` | `#704C04` | `#80420D` | `#A62932` | `#5D3B94` |
| **1600** | `#3A3E53` | `#1A4291` | `#0B5073` | `#0F5454` | `#095C3B` | `#593D04` | `#6B3403` | `#822127` | `#4F2A87` |
| **1700** | `#2D3145` | `#1C3466` | `#0D3E57` | `#173D3D` | `#0F452F` | `#42300D` | `#4F2B0B` | `#6E181E` | `#3F216B` |
| **1800** | `#282B3D` | `#182E59` | `#0A374D` | `#113838` | `#0E3B29` | `#3B2A0A` | `#452509` | `#5C161B` | `#381C63` |
| **1900** | `#222536` | `#15274D` | `#122D3B` | `#132E2E` | `#143025` | `#30250E` | `#38210C` | `#4D1518` | `#2B1F3D` |
| **2000** | `#1D202E` | `#182236` | `#13252E` | `#102929` | `#11291F` | `#29200D` | `#2E1D0F` | `#33191B` | `#251B36` |
| **2100** | `#191C29` | `#161E2E` | `#132026` | `#0E2424` | `#10241C` | `#241D0F` | `#261A10` | `#2B1618` | `#20192B` |
| **2200** | `#13151F` | `#13161C` | `#11171A` | `#0D1A1A` | `#0D1A15` | `#1A150C` | `#1A1511` | `#1C1314` | `#181321` |

| | |
|---|---|
| `base/white` | `#FFFFFF` |
| `base/black` | `#000000` |

**There is no pure-grey family.** Every neutral carries a blue cast, which is why a sampled
`#757575` (top bar) or `#222222` (list table) reads as foreign and sits 13.88 and 12.18 ΔE from the
nearest step. Open item 12.

---

### Series — Books' chart colours

Outside the 9 × 22 families, and deliberately: these are the colours Books' own charts
draw with (zohobooks_web `chart-variables.scss`, `top-expenses.js:58`, the dashboard's
comparator, line and bar charts), and the Books port matches Books exactly. The `chart/*`
roles alias them. One hex each, the same in both panes, because Books has no dark chart
palette.

| Series | Hex | Where Books uses it |
|---|---|---|
| `series/blue` | `#1B6DE0` | receivables Current, Top Expenses #3, closing-cash key |
| `series/cyan` | `#41D0F2` | Top Expenses #6 |
| `series/purple` | `#9858B8` | Top Expenses #5 |
| `series/green` | `#1FC281` | income bars, incoming-cash key, Top Expenses #1 |
| `series/orange` | `#FF7A1A` | receivables Overdue, Top Expenses #2 |
| `series/sky` | `#2C8FF6` | the Cash Flow line and area |
| `series/red` | `#D64D5B` | expense bars, outgoing-cash key |
| `series/yellow` | `#F9B21D` | Top Expenses #4 |

### Frame — Books' chrome colours

Also outside the families, for the same reason as Series. These are the exact colours of
Books' frame (the sidebar, the top band and the home banner) as the cannon-2.0 Figma
capture of the live app records them (file rMzdcIJLrs5lBfHazihrWw, node 1:4957, read
7 Dec 2026). The frame used to snap each one to its nearest family step; the user asked
for the Figma colours exactly, so the `nav/*`, `chrome/*` and banner roles now alias
these instead. Where an exact value fails a contrast check, §5 and the role notes say so.

| Frame | Hex | Where Books uses it |
|---|---|---|
| `frame/navy` | `#21263C` | the sidebar |
| `frame/midnight` | `#181C2E` | the sidebar's logo band |
| `frame/mist` | `#EBEAF2` | sidebar labels and icons |
| `frame/smoke` | `#F0F0F0` | the sidebar's right edge, the top band's bottom edge |
| `frame/haze` | `#F7F7FE` | the top band |
| `frame/field` | `#EDEDF7` | the search field |
| `frame/pewter` | `#DDDFE9` | the search field's border and inner rule |
| `frame/slate` | `#838195` | the search placeholder, the sidebar's APPS label |
| `frame/azure` | `#408DFB` | the selected sidebar row, the top band's + tile |
| `frame/ash` | `#E0E0E0` | the rule after the organisation name |
| `frame/coral` | `#F7525A` | the bell's count |
| `frame/grey` | `#9E9E9E` | the avatar's ring |
| `frame/periwinkle` | `#DBE3F7` | the home banner's border |
| `frame/peach` | `#FEF4F1` | the home banner's leading wash |
| `frame/ice` | `#F1F4FE` | the home banner's trailing wash |
| `frame/ink` | `#4C526C` | an unselected tab label (Books' `.nav-tabs-dashed .nav-link`) |
| `frame/blush` | `#FEF1EC` | the MCP dialogs' hero wash, leading stop |
| `frame/lilac` | `#F6F2FE` | the MCP dialogs' hero wash, middle stop |
| `frame/powder` | `#ECF1FF` | the MCP dialogs' hero wash, trailing stop |
| `frame/cloud` | `#EAEBF3` | the hero's logo tiles' border |
| `frame/cornflower` | `#7387DB` | the dashed connector between the hero's logo tiles |
| `frame/clay` | `#D97857` | "Claude" in the ideas dialog's title |
| `frame/fog` | `#ECEDF4` | the showcase dialog's inner rules |
| `frame/frost` | `#F0F4FE` | the selected idea's row |
| `frame/steel` | `#808599` | the ideas list's heading and idea glyphs, the footer note |
| `frame/bluebell` | `#B5C8F2` | a selected permission card's border |
| `frame/ziablue` | `#0E7CE5` | the Zia border sweep, first stop (settings.scss `.mcp-access-glow`) |
| `frame/ziayellow` | `#F7C352` | the Zia border sweep, third stop |
| `frame/ziared` | `#CC2132` | the Zia border sweep, last stop |
| `frame/lavender` | `#EFF1FE` | "Create your own Zoho MCP Server", leading wash |
| `frame/rosewash` | `#FEF1F1` | "Create your own Zoho MCP Server", trailing wash |
| `frame/icewash` | `#D3E1F8` | that banner's border and rule |
| `frame/glacier` | `#E1E8F5` | that banner's logo tile border |
| `frame/dusk` | `#515570` | that banner's description |
| `frame/apricot` | `#FDEBE4` | the Claude video thumbnail, leading stop |
| `frame/salmon` | `#FAD6D6` | the Claude video thumbnail, trailing stop |
| `frame/heather` | `#ECECFC` | the Zoho MCP video thumbnail, leading stop |
| `frame/iris` | `#DADCF6` | the Zoho MCP video thumbnail, trailing stop |
| `frame/wisp` | `#EAEAFB` | the sidebar's right edge below the logo band (zb-layout.scss `.main-tab-column`) |
| `frame/ghost` | `#FCFCFE` | the Home header's fill (`.bg-ghostwhite`) |
| `frame/doodle` | `#EEEEFF` | the Home header's doodles (home-header-bg-books.svg) |
| `frame/soot` | `#212529` | Bootstrap's body ink — the greeting, the helpline, the Getting Started heading |
| `frame/iron` | `#6C718A` | Books' `.text-muted` (`--zf-grey-12`) |
| `frame/pale` | `#E9EBF3` | a selected dropdown option (`--zf-grey-22`) |
| `frame/mauve` | `#B0ADBD` | the location search glyph (`fill-bluish-grey`) |
| `frame/porcelain` | `#F9F9FB` | a disabled picker |
| `frame/babyblue` | `#E8F2FF` | Getting Started's overview video card |
| `frame/alice` | `#F3F8FE` | its language pills (`.aliceblue-bg`) |
| `frame/tidal` | `#E6EFFC` | its Live Webinar row |
| `frame/marine` | `#268DDD` | "Mark as Completed"; the Recent Updates timeline dots |
| `frame/track` | `#E9ECEF` | the Getting Started progress track |
| `frame/emerald` | `#42C488` | its fill and "25% Completed"; a completed step's tick (`--zf-green-4`) |
| `frame/seam` | `#E8EDF1` | the Getting Started step list's borders |
| `frame/paper` | `#F8F9FA` | a step on hover |
| `frame/powderblue` | `#CBDEE8` | an incomplete step's tick (`--zf-blue-8`) |
| `frame/leaf` | `#53B05A` | a completed sub-task's tick (`--zf-green-2`) |
| `frame/linen` | `#F1F1F1` | the Recent Updates timeline rule |
| `frame/stone` | `#555555` | a Recent Updates date |
| `frame/onyx` | `#333333` | a Recent Updates heading |
| `frame/jet` | `#000000` | a Recent Updates note |
| `frame/dodger` | `#0080FF` | "More Updates" |
| `frame/snow` | `#FBFCFF` | the help cards' fill (`.helpdoc-banner`) |
| `frame/bluemist` | `#E5EEFD` | their glow |
| `frame/ocean` | `#2485E8` | the Help Resources glyph |
| `frame/sapphire` | `#3F8CFB` | the Help Resources eyebrow |
| `frame/rosy` | `#FFF5F5` | the Video Tutorials band |
| `frame/crimson` | `#B2343C` | its label and glyph |
| `frame/dew` | `#F6FBFF` | Zia's Summary page wash, leading stop (dashboard.scss `.dashboard-bg`) |
| `frame/blossom` | `#FFF9FB` | Zia's chart panel wash, first stop (`.dashboard-card-bg`) |
| `frame/cream` | `#FFFAF6` | second stop |
| `frame/mintwash` | `#FAFFFC` | third stop |
| `frame/skywash` | `#F8FCFF` | last stop |
| `frame/basalt` | `#565A70` | a Zia chart's title |
| `frame/pebble` | `#999999` | a Zia chart's month labels |
| `frame/silverline` | `#E4E4E4` | a Zia chart's axis line |
| `frame/forest` | `#197B55` | a positive number in a Zia insight |
| `frame/rust` | `#C85022` | a negative number in a Zia insight |
| `frame/chalk` | `#F4F4F4` | the receivables / payables comparator track |
| `frame/vermilion` | `#D6141D` | a required form label and its asterisk (layout.scss `.required`) |
| `frame/snowdrift` | `#FBFBFB` | Branding's logo box (txn-creation.scss `.item-img-container`) |
| `frame/platinum` | `#E6E7EC` | Branding's appearance cards' border (unified-theme.scss `.theme-sidebar`, `.theme-body`) |
| `frame/lilacgrey` | `#BCBCCA` | an unselected appearance card's glyph (`--zf-grey-19`) |
| `frame/tangerine` | `#FD9134` | Books' yellow accent (`--unifiedtheme-yellow`) |
| `frame/periwash` | `#DEDEF2` | the light pane's pressed row (unified-theme.scss light-mode `--icon-hover-bg`) |
| `frame/dimgrey` | `#757575` | the light pane's top-bar separator (light-mode `--border-separator`) |
| `frame/frostline` | `#EBEDF6` | the Reports Center cards' border (reports.scss `.reports-tab-column`, `.reports-home-container`) |
| `frame/bluewash` | `#EBF3FE` | the report-count badge (app.scss `.badge-light-blue`) |
| `frame/bluet` | `#288CF2` | its number (`--zf-blue-25`) |
| `frame/argent` | `#CBCBCB` | an unfavourited report's star (`fill-light-silver`) |
| `frame/marigold` | `#E78844` | a favourite report's star (`fill-bright-yellow`, `--zf-orange-19`) |
| `frame/cinder` | `#F5F5F5` | Books' secondary button (`--zf-btn-secondary-bg`) |
| `frame/gainsboro` | `#DDDDDD` | its border (`--zf-btn-border-color`) |
| `frame/flour` | `#F8F8F8` | its hover fill |
| `frame/nickel` | `#C6C6C6` | its hover border; a report's double total rule |
| `frame/oyster` | `#F4F4F9` | the report details canvas |
| `frame/lichen` | `#A5ADB0` | the Reports Center navigation glyphs (`.lpanel`) |
| `frame/steelmist` | `#D3DCE4` | the rule between a report's view tools (reports.scss `.format-item`) |
| `frame/cobalt` | `#188DFA` | a dashboard widget's "New" glyph (`plus-circled-filled`, invoice-aging.hbs:14) |
| `frame/indigo` | `#084298` | Bootstrap's `$blue-700` — AI Integration's user-access note glyph and its "Configure →" arrow (preferences.hbs:80-85) |
| `frame/flake` | `#F9F9F9` | the dashboard footer's fill (home.scss `.dashboard-footer`) |
| `frame/milk` | `#FCFCFC` | its quick-links panel |
| `frame/cloudgrey` | `#F2F2F2` | the announcement carousel's arrows |
| `frame/slategrey` | `#8D99AE` | their glyph |
| `frame/darkgrey` | `#444444` | a footer column's heading |
| `frame/gravel` | `#888888` | a footer link; the copyright line |
| `frame/char` | `#222222` | the helpline's bold figures |
| `frame/electric` | `#0091FF` | the carousel's current dot (`navigation-slider.svg`) |
| `frame/babysky` | `#8CCDFF` | its other dots (`.indicator-nonactive`, at 50%) |
| `frame/fadedblue` | `#F3F6FD` | the feedback strip (`.bg-faded-blue`) |
| `frame/gunmetal` | `#3E3E3E` | its close glyph (`fill-dark-gunmetal-gray`) |
| `frame/hairline` | `#EEF0F6` | the feedback rating panel's border |
| `frame/palesilver` | `#F7F8FB` | the feedback rating panel and the feature chips (`.bg-pale-silver`) |
| `frame/bright` | `#3286FB` | a chosen reaction's border and tick badge |
| `frame/butter` | `#FDF5B7` | a chosen reaction's radial glow, outer stop |
| `frame/peachy` | `#FED1BD` | the MCP banner art's wash, first stop (`.mcp-claude-banner-art`) |
| `frame/lavwash` | `#F8F3FD` | its middle stop |
| `frame/skyblue` | `#B5D6F9` | its last stop |
| `frame/peachdot` | `#FFD5B6` | its shimmering dots |
| `frame/whisper` | `#F1F1FA` | the settings band's edge, Close Settings on hover (layout.scss `.settings-dboard-header`, `.close-settings`) |
| `frame/pearl` | `#F6F6FA` | the settings search field, Close Settings, the settings logo button on hover |
| `frame/thistle` | `#D7D5E2` | the settings back button's border, the toast's shadow |
| `frame/graphite` | `#6C7184` | the settings rail's group titles (`.settings-group-title`) |
| `frame/charcoal` | `#333850` | an open settings group's caret |
| `frame/rose` | `#FF5273` | Close Settings' cross (`cross_filled.svg`) |
| `frame/silver` | `#EEEEEE` | the fixed Save / Cancel bar's top edge (`.fixed-actions`) |
| `frame/mint` | `#E8F7F1` | the success toast (zf-ember-notification `.message-container.success`) |
| `frame/jade` | `#22B378` | the success toast's icon tile |
| `frame/petal` | `#FEEDEE` | the error toast |
| `frame/aqua` | `#E7F2FE` | the info toast |
| `frame/cerulean` | `#1894DC` | the info toast's icon tile |
| `frame/scarlet` | `#FE4242` | the toast's close cross (`notification-clear.svg`) |
| `frame/dove` | `#F0F2F6` | the settings canvas behind the rail and the page (`.settings-main`, `--zf-grey-23`) |
| `frame/glaze` | `#E9EBF3` | a dropdown's selected row, the shortcut hint (`--zf-grey-22`, dropdown.scss) |
| `frame/cotton` | `#F8F8F8` | the search menu's footer rows on hover (zb-layout.scss `.adv-search`) |
| `frame/flint` | `#6C718A` | quick-create section headers, a recent activity's tag (`--zf-grey-12`) |
| `frame/heron` | `#B0ADBD` | quick-create's plus glyph, an org tile's glyph (`fill-grey-light`, `fill-bluish-grey`) |
| `frame/drift` | `#DFDFEB` | an org tile's border (`.org-profile`) |
| `frame/shale` | `#495569` | an org row's ID line (`.org-id-section`) |
| `frame/abyss` | `#191C29` | the flyout backdrop under the top bar (bt-modals.scss, at 0.7) |
| `frame/harbor` | `#165077` | Refer and Earn's ink, border and button (referral-component.hbs) |
| `frame/flame` | `#FF3E3E` | Refer and Earn's offer text |
| `frame/vapor` | `#DAE1EA` | the profile tiles' duotone art, light part (`.profile-menu-svg .blue`) |
| `frame/lead` | `#8E9BB5` | the profile tiles' duotone art, mid part (`.green`) |
| `frame/denim` | `#516889` | the profile tiles' duotone art, dark part (`.darkblue`) |
| `frame/spring` | `#26DB91` | the profile tiles' mid part on hover |
| `frame/admiral` | `#183C6F` | the profile tiles' dark part on hover |
| `frame/hush` | `#F5F5FA` | a profile tile on hover (`.profile-card-container:hover`) |
| `frame/rim` | `#CCCCCC` | the flyout caret's outline (`.arrow-bottom`) |
| `frame/veil` | `#E9EBF6` | a finance app card's border (zf-products-menu) |
| `frame/deep` | `#14192F` | the All Zoho Apps backdrop (zf-products-menu, at 0.5) |
| `frame/wisteria` | `#9B9BB0` | the profile's accessibility row arrow (`fill-dusty-periwinkle`) |
| `frame/cadet` | `#929BB8` | the accessibility glyph's ring (zfi-accessibility-icon.svg) |
| `frame/pewterblue` | `#58627F` | the accessibility glyph's figure |
| `frame/mistwhite` | `#F6F8F9` | the report Customize panel's tab column (reports.scss `.criteria-row`) |
| `frame/lagoon` | `#0088CC` | its active tab's 3px bar |
| `frame/pumice` | `#DADADA` | the rule between the tabs and the content; the column lists' border |
| `frame/icefog` | `#E7F3FF` | Books' info alert (`--zf-blue-26`) |
| `frame/fernleaf` | `#57B156` | a scheduled report's dot (reports.scss `.schedule-icon.active-state`) |
| `frame/rosered` | `#EF5656` | an inactive schedule's dot (`.schedule-icon`) |
| `frame/custard` | `#FFF4DC` | a Zia agent's pending-requests alert (`--zf-alert-warning-bg`) |
| `frame/honey` | `#FFE69C` | its border (Bootstrap 5.2 `.alert-warning`) |
| `frame/bronze` | `#664D03` | its text |
| `frame/drizzle` | `#E3E7EF` | an AI provider card's border (settings.scss `.ai-vendor-container`) |
| `frame/fern` | `#198754` | a provider's "Active" badge (Bootstrap `.text-success`) |
| `frame/stoneline` | `#D1D1DB` | the agent deploy wizard's step circles and connectors (agent.scss `.ziaagent-deploy-steps`) |
| `frame/azurite` | `#288CF2` | an adjusted inventory adjustment's status (zb-colors.scss `text-open`, `--zf-blue-25`) |
| `frame/ashgrey` | `#777777` | a list row's hover actions (bt-mixins.scss `text-void`) |
| `frame/deepsky` | `#1093DE` | a Confirmed status badge (utilities/badges.scss `.badge-open`) |
| `frame/olive` | `#388A10` | an Assembled status badge (`.badge-success`) |
| `frame/slateblue` | `#94A5A6` | a Draft status ribbon on the PDF view (zb-txn-details.scss `.ribbon-draft`) |
| `frame/limegreen` | `#1FCD6D` | an Assembled status ribbon (`.ribbon-success`) |
| `frame/shamrock` | `#1AAF5D` | an Accepted quote's ribbon (zb-txn-details.scss `.ribbon-accepted`) |
| `frame/saffron` | `#F59D00` | an Expired / Overdue ribbon (`.ribbon-overdue`) |
| `frame/terracotta` | `#C46766` | a Declined ribbon (`.ribbon-error`, lighten(#B94A48, 8%)) |
| `frame/ebony` | `#474747` | a Void ribbon (`.ribbon-void`, lighten(#333, 8%)) |
| `frame/pumpkin` | `#E3833E` | an Expired / Overdue list status (zb-colors.scss `text-overdue`, `--zf-orange-5`) |
| `frame/dodgerblue` | `#2098FF` | an invoice's "Learn More" / "Apply Now" links (zb-colors.scss `text-dodgerblue`, `--zf-blue-2`) |
| `frame/moss` | `#78AE54` | the "Amount Received" box on Books' standard payment receipt |
| `frame/blaze` | `#EB6100` | a Pending Approval contract (utilities/badges.scss `.badge-pending`, `text-pending` → `--zf-orange-13`) |
| `frame/petrol` | `#31708F` | an Approved contract (`.badge-approved`, `text-approved` → `--zf-blue-22`) |
| `frame/cinnabar` | `#DB584B` | a Terminated contract's badge (`.badge-danger`) |
| `frame/drab` | `#777666` | an Expired / Rejected contract's badge (`.badge-void`) |
| `frame/shell` | `#FCE8EA` | the terminated-contract banner (`.bg-red-200`) |
| `frame/maroon` | `#811C26` | its "Reason for Termination" label (`.text-red-800`) |
| `frame/fleece` | `#F7F7F7` | GST Filing's "not enabled" band (gstfiling-dashboard.hbs, inline `background-color`) |
| `frame/lunar` | `#DFDFE9` | Documents' "Choose files to upload" box (document-tab.scss `.doc-dgdp-upload-section`) |
| `frame/putty` | `#DCDBDB` | Documents' nav section headers' rule (document-tab.scss `.nav-header.nav-link`) |
| `frame/lilacmist` | `#F8F8FD` | a details menu item's resting border (zb-layout.scss `.details-menu-item`) |
| `frame/greystone` | `#D6D9E4` | a details menu item's border on hover / open |

## 3. Semantic roles

109 roles in 17 groups. **Alias** is the primitive each mode points at; **Used by** counts the
bindings across the 52 `zf-` component sets.

### `surface/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `surface/canvas` | `#F5F6FC` | `#13151F` | `neutral/300` / `neutral/2200` | 1 in 1 |
| `surface/band` | `#F7F8FC` | `#191C29` | `neutral/200` / `neutral/2100` | DashboardPanel header and footer — Books' $zf-color-grey-200 card band |
| `surface/default` | `#FFFFFF` | `#1D202E` | `base/white` / `neutral/2000` | 648 in 44 |
| `surface/disabled` | `#F0F1FA` | `#191C29` | `neutral/400` / `neutral/2100` | 12 in 6 |
| `surface/hover` | `#F5F6FC` | `#222536` | `neutral/300` / `neutral/1900` | 21 in 10 |
| `surface/inverse` | `#222536` | `#F5F6FC` | `neutral/1900` / `neutral/300` | 1 in 1 |
| `surface/inverse-hover` | `#2D3145` | `#F0F1FA` | `neutral/1700` / `neutral/400` | 2 in 1 |
| `surface/plate` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | 3 in 1 |
| `surface/pressed` | `#E9EAF5` | `#282B3D` | `neutral/500` / `neutral/1800` | 2 in 2 |
| `surface/raised` | `#FFFFFF` | `#222536` | `base/white` / `neutral/1900` | none |
| `surface/selected` | `#EBF2FC` | `#182236` | `blue/400` / `blue/2000` | 1 in 1 |
| `surface/sunken` | `#F0F1FA` | `#191C29` | `neutral/400` / `neutral/2100` | 43 in 9 |

> **`surface/plate` is the same value in both panes, and that is the point.**
> It holds third-party BRAND artwork — OpenAI's mark, Anthropic's, Gemini's —
> which carries its own fixed colour by contract and cannot be recoloured to
> suit a theme. A plate that darkened with the pane would put OpenAI's pure
> black mark on a near-black ground and erase it; measured on `surface/sunken`
> Dark (`#191C29`) that pairing is 1.05:1.
>
> So the plate stays light and the marks stay legible. Every other `surface/*`
> role flips because it sits under OUR ink, which flips with it. This one sits
> under ink we do not own.

### `text/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `text/default` | `#222536` | `#F5F6FC` | `neutral/1900` / `neutral/300` | 578 in 29 |
| `text/disabled` | `#AEB1C2` | `#565A70` | `neutral/900` / `neutral/1300` | 18 in 7 |
| `text/inverse` | `#FFFFFF` | `#13151F` | `base/white` / `neutral/2200` | 8 in 2 |
| `text/placeholder` | `#9598AB` | `#71758F` | `neutral/1000` / `neutral/1100` | none |
| `text/secondary` | `#565A70` | `#C3C5D4` | `neutral/1300` / `neutral/800` | 123 in 16 |
| `text/tertiary` | `#71758F` | `#9598AB` | `neutral/1100` / `neutral/1000` | 365 in 11 |

### `icon/*`

**`icon/muted` is new, and it exists because the ladder had a hole in it.**
`icon/default` is 6.79:1 and the only step below it is `icon/subtle` at **2.85:1**
— which fails 1.4.11 and is marked decorative-only for that reason, the same trap
`zf-design-cannon.md` §2.11.4 records nearly shipping a stepper chevron into.

So there was no way to draw a glyph *quieter* without dropping it below the
floor, and "a bit lighter" is a real and constant request. `icon/muted` is the
step in between:

| | Light | Dark | |
|---|---|---|---|
| `icon/default` | 6.79 | 7.60 | the meaningful glyph |
| **`icon/muted`** | **4.52** | **5.67** | quieter, still identifies a control |
| `icon/subtle` | 2.85 | — | **decorative only** — fails 1.4.11 |

It takes the same per-mode pair as `border/control` — `neutral/1100` Light,
`neutral/1000` Dark — because that pair was chosen for exactly this job: one step
back from the foreground while clearing 3:1 in both panes. `neutral/1200` is the
only other candidate and it is worse in Dark (3.22 against 5.67) for 0.5 more in
Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `icon/default` | `#565A70` | `#AEB1C2` | `neutral/1300` / `neutral/900` | 254 in 21 |
| `icon/disabled` | `#AEB1C2` | `#565A70` | `neutral/900` / `neutral/1300` | 16 in 4 |
| `icon/inverse` | `#FFFFFF` | `#13151F` | `base/white` / `neutral/2200` | 6 in 1 |
| `icon/muted` | `#71758F` | `#9598AB` | `neutral/1100` / `neutral/1000` | 1 in 1 |
| `icon/subtle` | `#9598AB` | `#71758F` | `neutral/1000` / `neutral/1100` | 6 in 1 |

### `border/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `border/control` | `#71758F` | `#9598AB` | `neutral/1100` / `neutral/1000` | *(new — see below)* |
| `border/control-hover` | `#6A6E85` | `#AEB1C2` | `neutral/1200` / `neutral/900` | *(new — see below)* |
| `border/default` | `#DFE0EB` | `#2D3145` | `neutral/600` / `neutral/1700` | 355 in 19 |
| `border/disabled` | `#E9EAF5` | `#282B3D` | `neutral/500` / `neutral/1800` | 6 in 5 |
| `border/divider` | `#E9EAF5` | `#282B3D` | `neutral/500` / `neutral/1800` | 216 in 15 |
| `border/hover` | `#9598AB` | `#565A70` | `neutral/1000` / `neutral/1300` | 8 in 4 |
| `border/strong` | `#C3C5D4` | `#4A4D63` | `neutral/800` / `neutral/1500` | 3 in 1 |

### `primary/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `primary/active` | `#1E53BD` | `#B1CAFC` | `blue/1500` / `blue/800` | 8 in 4 |
| `primary/border` | `#B1CAFC` | `#1A4291` | `blue/800` / `blue/1600` | 5 in 2 |
| `primary/default` | `#3874EB` | `#769BE7` | `blue/1200` / `blue/1000` | 61 in 9 |
| `primary/hover` | `#2762D9` | `#94B3F2` | `blue/1300` / `blue/900` | 3 in 2 |
| `primary/on-primary` | `#FFFFFF` | `#13161C` | `base/white` / `blue/2200` | 126 in 11 |
| `primary/selected` | `#2762D9` | `#94B3F2` | `blue/1300` / `blue/900` | 27 in 7 |
| `primary/subtle` | `#EBF2FC` | `#182236` | `blue/400` / `blue/2000` | 56 in 4 |
| `primary/subtle-hover` | `#E1EBFC` | `#15274D` | `blue/500` / `blue/1900` | 3 in 1 |
| `primary/text` | `#1C5BD9` | `#94B3F2` | `blue/1400` / `blue/900` | 65 in 8 |

### `danger/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `danger/active` | `#822127` | `#FAB1B6` | `red/1600` / `red/800` | none |
| `danger/border` | `#FAB1B6` | `#822127` | `red/800` / `red/1600` | 5 in 2 |
| `danger/default` | `#B2343C` | `#E07980` | `red/1300` / `red/1000` | 68 in 6 |
| `danger/hover` | `#A62932` | `#F59399` | `red/1500` / `red/900` | none |
| `danger/on-danger` | `#FFFFFF` | `#1C1314` | `base/white` / `red/2200` | 2 in 1 |
| `danger/subtle` | `#FCF0F1` | `#33191B` | `red/300` / `red/2000` | 3 in 1 |
| `danger/text` | `#A62932` | `#FAB1B6` | `red/1500` / `red/800` | 15 in 5 |

### `warning/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `warning/border` | `#FFB87B` | `#6B3403` | `orange/800` / `orange/1600` | 3 in 1 |
| `warning/default` | `#9E4B03` | `#D8863F` | `orange/1300` / `orange/1000` | 2 in 1 |
| `warning/hover` | `#80420D` | `#F29F56` | `orange/1500` / `orange/900` | none |
| `warning/on-warning` | `#FFFFFF` | `#1A1511` | `base/white` / `orange/2200` | none |
| `warning/subtle` | `#FCF2E8` | `#2E1D0F` | `orange/300` / `orange/2000` | 3 in 1 |
| `warning/text` | `#80420D` | `#FFB87B` | `orange/1500` / `orange/800` | none |

### `success/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `success/border` | `#7EEDC1` | `#095C3B` | `green/800` / `green/1600` | 3 in 1 |
| `success/default` | `#068754` | `#41C590` | `green/1300` / `green/1000` | 14 in 4 |
| `success/hover` | `#116F49` | `#61DCAB` | `green/1500` / `green/900` | none |
| `success/on-success` | `#FFFFFF` | `#0D1A15` | `base/white` / `green/2200` | 4 in 2 |
| `success/subtle` | `#E3FCF2` | `#11291F` | `green/300` / `green/2000` | 3 in 1 |
| `success/text` | `#095C3B` | `#7EEDC1` | `green/1600` / `green/800` | 5 in 2 |

### `info/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `info/border` | `#95D7F9` | `#0B5073` | `sky/800` / `sky/1600` | 3 in 1 |
| `info/default` | `#0D789E` | `#59ABD4` | `sky/1300` / `sky/1000` | 2 in 1 |
| `info/hover` | `#13628A` | `#70C5EF` | `sky/1500` / `sky/900` | none |
| `info/on-info` | `#FFFFFF` | `#11171A` | `base/white` / `sky/2200` | none |
| `info/subtle` | `#EBF7FC` | `#13252E` | `sky/300` / `sky/2000` | 3 in 1 |
| `info/text` | `#13628A` | `#95D7F9` | `sky/1500` / `sky/800` | none |

### `focus/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `focus/halo` | `#D8E4FB` | `#1A4291` | `blue/600` / `blue/1600` | none |
| `focus/ring` | `#3874EB` | `#94B3F2` | `blue/1200` / `blue/900` | 45 in 19 |

### `overlay/*`

`scrim` is the only role with an alpha channel, and the only one carrying a raw value rather than
an alias.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `overlay/scrim` | `#13151F` @ 48% | `#000000` @ 64% | `raw` / `raw` | none |

### `nav/*`

**Exact Figma colours, 7 Dec 2026.** The rail now aliases the `frame/*` primitives (§2)
rather than the nearest family steps: navy `#21263C`, logo band `#181C2E`, labels `#EBEAF2`,
the APPS heading `#838195`, the current page's row `#408DFB` (`nav/item-current`, which
replaces `brand/solid` on that row, so the row no longer follows the brand mode), and a 1px
`#F0F0F0` right edge.
Two exact values fail 1.4.3, and both are kept because the user asked for exactness:
white on the `#408DFB` selected row is **3.27:1**, and the `#838195` APPS heading on the
rail is **3.93:1**.

**Books' frame, 6 Dec 2026.** The sidebar now paints Books' default "dark pane" (zohobooks_web
unified-theme.scss): a navy rail (#21263C → `neutral/1900`), its logo band a step darker
(#181C2E → `neutral/2100`), labels and icons in #EBEAF2 (→ `neutral/500`), hover #333850
(→ `neutral/1700`), the selected item a blue pill (#408DFB → `blue/1200`, the palette's
nearest step). Every value is snapped to the shared Zoho palette — Books' design tokens and
this palette are the same 200 values under different names (grey/N = neutral/N).

**`nav/brand-surface` moved off `blue/2100` — this is open item 31, closed.**
`zf-design-cannon.md` §2.21.4 ends: *"`chrome/surface` is `blue/2000`; `nav/brand-surface`
— the sidebar's logo band — is `blue/2100`. They are one step apart because the source
drew them one step apart. **If the bar and the logo band ever sit adjacent, that seam will
show.**"* They now sit adjacent in every screen the shell composes, and the seam showed.

The two were drawn a step apart because they were drawn in separate frames. Assembled they
are one strip, and the reference renders them as one colour, so the band takes the bar's:
`blue/2000` `#182236`. `nav/brand-text` stays white at 15.90:1, down from 16.68.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `nav/badge-surface` | `#B25F17` | `#B25F17` | `orange/1200` / `orange/1200` | the sidebar's "Offer" tag — Books' #EB680A, one step darker so white text passes at 11px |
| `nav/badge-text` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | the sidebar's "Offer" tag |
| `nav/border` | `#F0F0F0` | `#2D3145` | `frame/smoke` / `neutral/1700` | the rail's right edge |
| `nav/edge` | `#EAEAFB` | `#EAEAFB` | `frame/wisp` / `frame/wisp` | the rail's right edge below the logo band (Books' `.main-tab-column`) |
| `nav/brand-well` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | the logo band's container behind its rounded corners (Books' `--logo-container-bg`; #181C2E under Light Pane) |
| `nav/brand-surface` | `#181C2E` | `#181C2E` | `frame/midnight` / `frame/midnight` | 5 in 3 |
| `nav/brand-text` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | 24 in 4 |
| `nav/item-hover` | `#333850` | `#333850` | `frame/charcoal` / `frame/charcoal` | a row under the pointer (Books' `--hover-bg`; #EAEAFB under Light Pane) |
| `nav/add-surface` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | a row's + while the row is hovered (Books' `--icon-hover-bg`, `.tab-element-right.add-new`; #DEDEF2 under Light Pane) |
| `nav/item-pressed` | `#3A3E53` | `#3A3E53` | `neutral/1600` / `neutral/1600` | 11 in 4 |
| `nav/item-current` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the current page's row (Books' selected pill), its corner wedge |
| `nav/item-selected` | `#3874EB` | `#3874EB` | `blue/1200` / `blue/1200` | 27 in 4 |
| `nav/surface` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | 3 in 2 |
| `nav/text` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | 67 in 5 |
| `nav/text-secondary` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | 95 in 4 |
| `nav/text-tertiary` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | 44 in 3 |

### `chrome/*`

**Exact Figma colours, 7 Dec 2026.** The Light bar now aliases `frame/*` (§2): band
`#F7F7FE` with a 1px `#F0F0F0` bottom edge (`chrome/edge`), black glyphs (`chrome/icon`),
the search field `#EDEDF7` with a `#DDDFE9` border, its placeholder `#838195`, the scope
caret `#2762D9`, a `#E0E0E0` rule after the organisation (`chrome/divider`), the + tile
`#408DFB` (`chrome/create`), the bell's count `#F7525A` with white digits
(`chrome/badge-text`), and an empty white avatar disc with a `#9E9E9E` ring
(`chrome/avatar-ring`). The app is Light only now (the theme switch is gone), so the Dark
column is unchanged and unused. Kept-for-exactness contrast misses: the placeholder is
**3.20:1** on the field, and white on the `#F7525A` count is **3.30:1**.

**Books' frame, 6 Dec 2026.** The top bar is LIGHT in the Light pane now, as Books draws it
(#F7F7FE → `neutral/200`, black icons, search field #EDEDF7 → `neutral/400` with a #DDDFE9
→ `neutral/600` border); the Dark pane keeps the previous dark bar. `chrome/text-muted`
(the search placeholder) is `neutral/1200` rather than Books' #838195, which is 3.4:1 on the
field and fails 1.4.3; `neutral/1200` is 4.8:1.

The top bar. Permanently dark in both modes, which is why every value is identical.

**`zf-design-cannon.md` §2.21.3 measures what the bar is painted with**, and three roles
sit a long way from it. Only one moved:

| Role | Drawn | Bound | ΔE | Verdict |
|---|---|---|---|---|
| `chrome/accent` | `#408DFB` | `blue/1000` `#769BE7` | ~12 | **moved**, from `blue/900` at 31.39 |
| `chrome/border` | `#6C718A` | `neutral/1000` `#9598AB` | 15.68 | stays |
| `chrome/text-muted` | `#838195` | `neutral/900` `#AEB1C2` | 17.95 | stays |

`chrome/accent` was the largest deviation anywhere in the bar — a pale periwinkle where
the drawing is a saturated blue. `blue/1200` `#3874EB` is the nearest step to the drawn
value and was **not** taken: it gives **2.43:1** on the field, and this role is the field's
focus ring as well as its caret. `blue/1000` gives 4.20:1.

**The other two stay light, and both times for the same reason: at 1px and at 13px, the
drawn value is too dim to do its job.** The edge was tried at `neutral/1100` `#71758F` —
~2 ΔE from the drawing — and it reads muted where the reference renders a crisp ring; it
also falls to **2.31:1 against the field's own fill**, failing 1.4.11 on the inner side.
`neutral/1000` gives 5.56:1 against the bar and 3.69:1 against the field, passing on both.
The placeholder's drawn `#838195` measures **3.04:1** and the nearest step 2.31:1, against
a 4.5:1 requirement for text — and a placeholder is this field's only visible label.

So the standing decision that borders match the drawing holds where the drawing is legible,
and these two are named as the places it is not.

`chrome/avatar` exists because §10 defect 8 records the account tile filling itself with
`chrome/border` — a border role painting a surface. That was invisible while the two shared
a value, and it stopped being invisible the moment the tile needed to move on its own: the
reference draws a **light** disc, near `#D8D8D8`, where `neutral/1000` is a mid blue-grey.
`neutral/700` `#CED0DE` is the nearest real step to it, and the initials read 10.34:1 on it
rather than 5.57.

`chrome/badge` is the notification count on the bell — a red the bar had no role for.
`red/1200` `#C9474F` is the **brightest** red in the palette that still carries white text:
4.71:1, against 4.15 for `red/1100` and 6.13 for the darker `red/1300`. The disc itself is
3.37:1 against the bar. It is in `chrome/*` and not `danger/*` for the reason §2.21.4 gives
for the whole namespace — `danger/default` flips to a light pink in Dark, and this bar
never flips.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `chrome/accent` | `#2762D9` | `#769BE7` | `blue/1300` / `blue/1000` | 6 in 2 |
| `chrome/avatar` | `#FFFFFF` | `#CED0DE` | `base/white` / `neutral/700` | 1 in 1 |
| `chrome/avatar-ring` | `#9E9E9E` | `#9598AB` | `frame/grey` / `neutral/1000` | the account disc's ring |
| `chrome/badge` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | 1 in 1 |
| `chrome/badge-text` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | the bell's count |
| `chrome/border` | `#DDDFE9` | `#9598AB` | `frame/pewter` / `neutral/1000` | 6 in 1 |
| `chrome/create` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the filled + tile |
| `chrome/divider` | `#E0E0E0` | `#9598AB` | `frame/ash` / `neutral/1000` | the rule after the organisation |
| `chrome/edge` | `#F0F0F0` | `#2D3145` | `frame/smoke` / `neutral/1700` | the bar's bottom edge |
| `chrome/icon` | `#000000` | `#FFFFFF` | `base/black` / `base/white` | every glyph in the bar |
| `chrome/item-hover` | `#EBF2FC` | `#2D3145` | `blue/400` / `neutral/1700` | 4 in 4 |
| `chrome/item-pressed` | `#E1EBFC` | `#4A4D63` | `blue/500` / `neutral/1500` | 3 in 3 |
| `chrome/raised` | `#EDEDF7` | `#3A3E53` | `frame/field` / `neutral/1600` | 2 in 1 |
| `chrome/rail-edge` | `#DFE0EB` | `#2D3145` | `neutral/600` / `neutral/1700` | the utility rail's leading edge and its dashed group rules (Figma 6:2) |
| `chrome/rail-surface` | `#F7F7FE` | `#F7F7FE` | `frame/haze` / `frame/haze` | the utility rail's fill — its own role so Light Pane's dark top band doesn't repaint it (Books' rhs-sidebar isn't themed) |
| `chrome/rail-toggle` | `#DFE0EB` | `#3A3E53` | `neutral/600` / `neutral/1600` | the utility rail's round collapse button (Figma 6:76) |
| `chrome/rail-toggle-icon` | `#2D3145` | `#FFFFFF` | `neutral/1700` / `base/white` | its chevron |
| `chrome/surface` | `#F7F7FE` | `#182236` | `frame/haze` / `blue/2000` | 5 in 5 |
| `chrome/text` | `#222536` | `#FFFFFF` | `neutral/1900` / `base/white` | 64 in 4 |
| `chrome/text-muted` | `#838195` | `#AEB1C2` | `frame/slate` / `neutral/900` | 3 in 1 |

### `table/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `table/head` | `#F0F1FA` | `#282B3D` | `neutral/400` / `neutral/1800` | 12 in 1 |
| `table/row-hover` | `#F7F8FC` | `#222536` | `neutral/200` / `neutral/1900` | added 31 Aug 2026 |

### `avatar/*`

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `avatar/admin` | `#9E4B03` | `#9E4B03` | `orange/1300` / `orange/1300` | 47 in 3 |
| `avatar/admin-glyph` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | 33 in 2 |
| `avatar/blue-surface` | `#EBF2FC` | `#15274D` | `blue/400` / `blue/1900` | 8 in 2 |
| `avatar/blue-text` | `#1A4291` | `#D8E4FB` | `blue/1600` / `blue/600` | 12 in 2 |
| `avatar/cyan-surface` | `#DCFAFA` | `#132E2E` | `cyan/400` / `cyan/1900` | 4 in 1 |
| `avatar/cyan-text` | `#0F5454` | `#C3FAFA` | `cyan/1600` / `cyan/500` | 4 in 1 |
| `avatar/green-surface` | `#D7F5E9` | `#143025` | `green/500` / `green/1900` | 8 in 2 |
| `avatar/green-text` | `#095C3B` | `#B6F6DC` | `green/1600` / `green/600` | 8 in 2 |
| `avatar/orange-surface` | `#FAE6D5` | `#38210C` | `orange/500` / `orange/1900` | 8 in 2 |
| `avatar/orange-text` | `#964600` | `#FCDCC0` | `orange/1400` / `orange/600` | 8 in 2 |
| `avatar/purple-surface` | `#EEE6FA` | `#2B1F3D` | `purple/500` / `purple/1900` | 11 in 3 |
| `avatar/purple-text` | `#3F216B` | `#E7D8FD` | `purple/1700` / `purple/600` | 11 in 3 |
| `avatar/red-surface` | `#FAEDEE` | `#4D1518` | `red/400` / `red/1900` | 4 in 1 |
| `avatar/red-text` | `#822127` | `#FFBFC3` | `red/1600` / `red/700` | 4 in 1 |

### `accent/*`

Decorative hues for tags and categories. **Nothing consumes these yet.**

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `accent/cyan` | `#068080` | `#36C2C2` | `cyan/1300` / `cyan/1000` | none |
| `accent/orange` | `#9E4B03` | `#D8863F` | `orange/1300` / `orange/1000` | none |
| `accent/purple` | `#713DBF` | `#A984E2` | `purple/1300` / `purple/1000` | none |
| `accent/yellow` | `#D59109` | `#F1AB1F` | `yellow/1000` / `yellow/900` | none |

### `chart/*`

A categorical series palette, assigned per part and never cycled. **Books' own chart colours
since 6 Dec 2026** (see Series, §2): the Books port matches Books' dashboard exactly, so
each slot aliases the Books colour of its hue — 1 blue, 2 cyan, 3 purple, 4 green, 5 orange,
6 sky, 7 red, 8 yellow — the same in both panes.

The cost, measured and stated rather than hidden: the dataviz validator FAILS Books' palette
on Light (#F9B21D and #41D0F2 sit above the lightness band and are under 3:1 on white) and
on Dark (several pairs fall under the CVD separation floor). Every chart here names its parts
in a legend with the amounts beside them, which is the second channel the validator asks for;
the colours alone never carry the reading.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `chart/1` | `#1B6DE0` | `#1B6DE0` | `series/blue` / `series/blue` | charts |
| `chart/2` | `#41D0F2` | `#41D0F2` | `series/cyan` / `series/cyan` | charts |
| `chart/3` | `#9858B8` | `#9858B8` | `series/purple` / `series/purple` | charts |
| `chart/4` | `#1FC281` | `#1FC281` | `series/green` / `series/green` | charts |
| `chart/5` | `#FF7A1A` | `#FF7A1A` | `series/orange` / `series/orange` | charts |
| `chart/6` | `#2C8FF6` | `#2C8FF6` | `series/sky` / `series/sky` | charts |
| `chart/7` | `#D64D5B` | `#D64D5B` | `series/red` / `series/red` | charts |
| `chart/8` | `#F9B21D` | `#F9B21D` | `series/yellow` / `series/yellow` | charts |

### `tab/*`

Books' dashed tab strip (zohobooks_web layout.scss `.nav-tabs-dashed`): unselected
labels in `#4C526C`, the selected one in `text/default`, over a 3px `#408DFB` bar.
Used by `Tabs labels="plain"` and `labels="quiet"`, the two Books strips.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `tab/indicator` | `#408DFB` | `#769BE7` | `frame/azure` / `blue/1000` | the selected tab's bar |
| `tab/text` | `#4C526C` | `#AEB1C2` | `frame/ink` / `neutral/900` | an unselected tab's label |

### `showcase/*`

The `Modal variant="showcase"` family: Books' MCP dialogs on Home (zohobooks_web
home.scss `.mcp-ideas-*`, `.mcp-enable-confirm-*`, zoho_mcp branch), exact values.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `showcase/accent` | `#D97857` | `#D97857` | `frame/clay` / `frame/clay` | a highlighted word in the hero title |
| `showcase/connector` | `#7387DB` | `#769BE7` | `frame/cornflower` / `blue/1000` | `LinkedMarks`' dashed connector |
| `showcase/item-selected` | `#F0F4FE` | `#15274D` | `frame/frost` / `blue/1900` | `VerticalTabs`' selected row |
| `showcase/item-selected-icon` | `#3874EB` | `#769BE7` | `blue/1200` / `blue/1000` | its glyph |
| `showcase/item-selected-text` | `#2762D9` | `#94B3F2` | `blue/1300` / `blue/900` | its label and accent bar |
| `showcase/muted` | `#808599` | `#9598AB` | `frame/steel` / `neutral/1000` | list heading, idea glyphs, footer note |
| `showcase/option-selected` | `#F5F7FC` | `#182236` | `blue/200` / `blue/2000` | a selected framed checkbox card |
| `showcase/option-selected-border` | `#B5C8F2` | `#1A4291` | `frame/bluebell` / `blue/1600` | its border |
| `showcase/rule` | `#ECEDF4` | `#282B3D` | `frame/fog` / `neutral/1800` | the dialog's inner rules |
| `showcase/tile-border` | `#EAEBF3` | `#2D3145` | `frame/cloud` / `neutral/1700` | `LinkedMarks`' logo tiles |
| `showcase/wash-end` | `#ECF1FF` | `#15274D` | `frame/powder` / `blue/1900` | the hero wash, trailing stop |
| `showcase/wash-mid` | `#F6F2FE` | `#2B1F3D` | `frame/lilac` / `purple/1900` | the hero wash, middle stop |
| `showcase/wash-start` | `#FEF1EC` | `#4D1518` | `frame/blush` / `red/1900` | the hero wash, leading stop |

### `live/*`

Books' "Active" pill on the MCP card (settings.scss `.mcp-access-status`): a green
pill with a pulsing dot. `LiveBadge`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `live/border` | `#D7F5E9` | `#0F452F` | `green/500` / `green/1700` | the pill's edge |
| `live/dot` | `#259669` | `#41C590` | `green/1200` / `green/1000` | the dot and its pulse |
| `live/surface` | `#F0FCF7` | `#10241C` | `green/200` / `green/2100` | the pill |
| `live/text` | `#127A51` | `#61DCAB` | `green/1400` / `green/900` | its label |

### `tile/*`

Books' tinted icon tiles (settings.scss `.mcp-icon-tile-*`): the 200 step under a
500-step edge, one pair per hue. `IconTile` and `ResourceCard`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `tile/blue-border` | `#E1EBFC` | `#1C3466` | `blue/500` / `blue/1700` | `IconTile tone="blue"` |
| `tile/blue-surface` | `#F5F7FC` | `#161E2E` | `blue/200` / `blue/2100` | `IconTile tone="blue"` |
| `tile/green-border` | `#D7F5E9` | `#0F452F` | `green/500` / `green/1700` | `IconTile tone="green"` |
| `tile/green-surface` | `#F0FCF7` | `#10241C` | `green/200` / `green/2100` | `IconTile tone="green"` |
| `tile/orange-border` | `#FAE6D5` | `#4F2B0B` | `orange/500` / `orange/1700` | `IconTile tone="orange"` |
| `tile/orange-surface` | `#FCF6F0` | `#261A10` | `orange/200` / `orange/2100` | `IconTile tone="orange"` |
| `tile/purple-border` | `#EEE6FA` | `#3F216B` | `purple/500` / `purple/1700` | `IconTile tone="purple"` |
| `tile/purple-surface` | `#F9F7FC` | `#20192B` | `purple/200` / `purple/2100` | `IconTile tone="purple"` |

### `promo/*`

Books' "Create your own Zoho MCP Server" banner, V2 (settings.scss
`.mcp-create-banner-v2`). `PromoBanner tone="lilac"`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `promo/border` | `#D3E1F8` | `#1C3466` | `frame/icewash` / `blue/1700` | the banner's edge and its rule |
| `promo/description` | `#515570` | `#AEB1C2` | `frame/dusk` / `neutral/900` | its description |
| `promo/highlight` | `#C9474F` | `#E07980` | `red/1200` / `red/1000` | "own Zoho MCP" in its title |
| `promo/tile-border` | `#E1E8F5` | `#2D3145` | `frame/glacier` / `neutral/1700` | its logo tile |
| `promo/wash-end` | `#FEF1F1` | `#2B1618` | `frame/rosewash` / `red/2100` | the wash, trailing stop |
| `promo/wash-start` | `#EFF1FE` | `#161E2E` | `frame/lavender` / `blue/2100` | the wash, leading stop |

### `thumb/*`

The MCP video thumbnails (settings.scss `.mcp-v2-thumb-*`). `VideoCard`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `thumb/claude-end` | `#FAD6D6` | `#5C161B` | `frame/salmon` / `red/1800` | the Claude thumbnail, trailing stop |
| `thumb/claude-start` | `#FDEBE4` | `#452509` | `frame/apricot` / `orange/1800` | the Claude thumbnail, leading stop |
| `thumb/mcp-end` | `#DADCF6` | `#381C63` | `frame/iris` / `purple/1800` | the Zoho MCP thumbnail, trailing stop |
| `thumb/mcp-start` | `#ECECFC` | `#182E59` | `frame/heather` / `blue/1800` | the Zoho MCP thumbnail, leading stop |

### `decoration/*`

Decorative washes. A *tint*, never an affordance: nothing here may be the only
carrier of meaning, and nothing here is ever behind text that has to pass 1.4.3
against it — the wash fades to `transparent` before it reaches a label.

Two stops rather than a gradient token, because a gradient is a component
decision (its angle, its extent, where it fades) and these are the two colours
it interpolates. `Surface decoration="wash"` composes them; a second decoration
reuses the pair rather than adding a third stop.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `decoration/wash-rose` | `#FAD7D9` | `#5C161B` | `red/600` / `red/1800` | `Surface` (`decoration="wash"`) |
| `decoration/wash-azure` | `#D8E4FB` | `#182E59` | `blue/600` / `blue/1800` | `Surface` (`decoration="wash"`) |
| `decoration/zia-blue` | `#0E7CE5` | `#0E7CE5` | `frame/ziablue` / `frame/ziablue` | `GlowCard`'s sweep |
| `decoration/zia-green` | `#1FC281` | `#1FC281` | `series/green` / `series/green` | `GlowCard`'s sweep |
| `decoration/zia-red` | `#CC2132` | `#CC2132` | `frame/ziared` / `frame/ziared` | `GlowCard`'s sweep |
| `decoration/zia-yellow` | `#F7C352` | `#F7C352` | `frame/ziayellow` / `frame/ziayellow` | `GlowCard`'s sweep |
| `decoration/wash-border` | `#DBE3F7` | `#1A4291` | `frame/periwinkle` / `blue/1600` | `PromoBanner` (`tone="wash"`): Books' home banner edge |
| `decoration/wash-ice` | `#F1F4FE` | `#182E59` | `frame/ice` / `blue/1800` | `PromoBanner` (`tone="wash"`): the trailing stop |
| `decoration/wash-peach` | `#FEF4F1` | `#5C161B` | `frame/peach` / `red/1800` | `PromoBanner` (`tone="wash"`): the leading stop |

---

### `settings/*`

Books' settings frame (zohobooks_web layout.scss `.settings-dboard-header`,
`.settings-navbar`, `.close-settings`; accountant.scss `.zb-branded-back-button`;
txn-creation.scss `.fixed-actions`), exact values. Used by `SettingsBar`,
`SettingsNav` and `FormFooter`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `settings/canvas` | `#F0F2F6` | `#F0F2F6` | `frame/dove` / `frame/dove` | the canvas behind the rail and the page |
| `settings/band-edge` | `#F1F1FA` | `#F1F1FA` | `frame/whisper` / `frame/whisper` | the top band's 1px edge |
| `settings/well` | `#F6F6FA` | `#F6F6FA` | `frame/pearl` / `frame/pearl` | the search field, Close Settings, the logo button on hover |
| `settings/well-hover` | `#F1F1FA` | `#F1F1FA` | `frame/whisper` / `frame/whisper` | Close Settings on hover |
| `settings/back-edge` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | the back button's border |
| `settings/back-hover` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the back button on hover (Books' `--primary-color`) |
| `settings/org` | `#4A4D63` | `#4A4D63` | `neutral/1500` / `neutral/1500` | the organisation under "All Settings" (`text-neutral-1500`) |
| `settings/placeholder` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | the search field's placeholder |
| `settings/search-icon` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the search field's glyph |
| `settings/close-icon` | `#FF5273` | `#FF5273` | `frame/rose` / `frame/rose` | Close Settings' cross |
| `settings/group-title` | `#6C7184` | `#6C7184` | `frame/graphite` / `frame/graphite` | the rail's section titles |
| `settings/caret` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | a closed group's caret |
| `settings/caret-open` | `#333850` | `#333850` | `frame/charcoal` / `frame/charcoal` | an open group's caret |
| `settings/row-open` | `#F7F7FE` | `#F7F7FE` | `frame/haze` / `frame/haze` | an open group's row, any row on hover |
| `settings/link-current` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the current page's link |
| `settings/footer-edge` | `#EEEEEE` | `#EEEEEE` | `frame/silver` / `frame/silver` | the Save / Cancel bar's top edge |

### `homehead/*`

Books' Home header (home.hbs, home.scss `.home-tab-sticky`, `.home-header`, dashboard-tabs.hbs), exact values. Used by `Home`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `homehead/surface` | `#FCFCFE` | `#FCFCFE` | `frame/ghost` / `frame/ghost` | the header strip |
| `homehead/doodle` | `#EEEEFF` | `#EEEEFF` | `frame/doodle` / `frame/doodle` | its doodle pattern |
| `homehead/ink` | `#212529` | `#212529` | `frame/soot` / `frame/soot` | the greeting and the helpline |
| `homehead/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | the org name, its dot, the helpline hours |
| `homehead/tile-glyph` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | the org tile's building glyph |
| `homehead/tile-edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the org tile's border; the tab strip's rule |
| `homehead/tab-bar` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the open tab's 3px bar |
| `homehead/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | "New Dashboard" |
| `homehead/new-glyph` | `#188DFA` | `#188DFA` | `frame/cobalt` / `frame/cobalt` | a widget's "New" glyph |
| `homehead/note-glyph` | `#084298` | `#084298` | `frame/indigo` / `frame/indigo` | AI Integration's user-access note glyph and arrow |

### `picker/*`

Books' auto-complete dropdown (`@zoho/ember-auto-complete`, auto-complete.scss), exact values. `FilterDropdown`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `picker/text` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | an option |
| `picker/selected` | `#E9EBF3` | `#E9EBF3` | `frame/pale` / `frame/pale` | the selected option |
| `picker/selected-text` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | its label |
| `picker/active` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the highlighted option; the tick; the focused search border |
| `picker/edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the panel's and the search field's border |
| `picker/shadow` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | the panel's shadow |
| `picker/glyph` | `#B0ADBD` | `#B0ADBD` | `frame/mauve` / `frame/mauve` | the search glyph |
| `picker/caret` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | the closed caret; the search placeholder |
| `picker/disabled` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | a disabled trigger |

### `gs/*`

Books' Getting Started tab (gs-tasks.hbs, home.scss, getting-started.scss), exact values. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `gs/panel` | `#F7F7FE` | `#F7F7FE` | `frame/haze` / `frame/haze` | the full-bleed panel |
| `gs/ink` | `#212529` | `#212529` | `frame/soot` / `frame/soot` | the heading |
| `gs/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | the subtitle, a done step, the detail copy |
| `gs/video` | `#E8F2FF` | `#E8F2FF` | `frame/babyblue` / `frame/babyblue` | the overview video card |
| `gs/pill` | `#F3F8FE` | `#F3F8FE` | `frame/alice` / `frame/alice` | a language pill |
| `gs/webinar` | `#E6EFFC` | `#E6EFFC` | `frame/tidal` / `frame/tidal` | the Live Webinar row |
| `gs/outline` | `#268DDD` | `#268DDD` | `frame/marine` / `frame/marine` | "Mark as Completed" |
| `gs/track` | `#E9ECEF` | `#E9ECEF` | `frame/track` / `frame/track` | the progress track |
| `gs/done` | `#42C488` | `#42C488` | `frame/emerald` / `frame/emerald` | the progress fill and text; a done step's tick |
| `gs/seam` | `#E8EDF1` | `#E8EDF1` | `frame/seam` / `frame/seam` | the step list's borders |
| `gs/hover` | `#F8F9FA` | `#F8F9FA` | `frame/paper` / `frame/paper` | a step on hover |
| `gs/todo` | `#CBDEE8` | `#CBDEE8` | `frame/powderblue` / `frame/powderblue` | an open step's tick |
| `gs/subdone` | `#53B05A` | `#53B05A` | `frame/leaf` / `frame/leaf` | a done sub-task's tick |
| `gs/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | an open step; the sub-task links; the webinar link |
| `gs/current` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the selected step's bar; the primary button |

### `update/*`

Books' Recent Updates tab (home.scss:3280-3449, application-recentupdates.hbs), exact values. `UpdateFeed`, `HelpCard`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `update/dot` | `#268DDD` | `#268DDD` | `frame/marine` / `frame/marine` | a timeline dot |
| `update/rule` | `#F1F1F1` | `#F1F1F1` | `frame/linen` / `frame/linen` | the timeline rule |
| `update/date` | `#555555` | `#555555` | `frame/stone` / `frame/stone` | a date |
| `update/title` | `#333333` | `#333333` | `frame/onyx` / `frame/onyx` | a heading |
| `update/note` | `#000000` | `#000000` | `frame/jet` / `frame/jet` | a note |
| `update/more` | `#0080FF` | `#0080FF` | `frame/dodger` / `frame/dodger` | "More Updates" |
| `update/card` | `#FBFCFF` | `#FBFCFF` | `frame/snow` / `frame/snow` | a help card |
| `update/card-glow` | `#E5EEFD` | `#E5EEFD` | `frame/bluemist` / `frame/bluemist` | its glow |
| `update/eyebrow-glyph` | `#2485E8` | `#2485E8` | `frame/ocean` / `frame/ocean` | the Help Resources glyph |
| `update/eyebrow` | `#3F8CFB` | `#3F8CFB` | `frame/sapphire` / `frame/sapphire` | the Help Resources eyebrow |
| `update/band` | `#FFF5F5` | `#FFF5F5` | `frame/rosy` / `frame/rosy` | the Video Tutorials band |
| `update/band-text` | `#B2343C` | `#B2343C` | `frame/crimson` / `frame/crimson` | its label and glyph |
| `update/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | a help card's link |
| `update/button` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | "Visit Help Doc" |

### `zia/*`

Books' Zia's Summary (zia-summary.hbs, ai-summary-dashboard-component.hbs, zf-zia.scss, dashboard.scss), exact values. `InsightCard`, `ForecastChart`, `AgingBar`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `zia/wash` | `#F6FBFF` | `#F6FBFF` | `frame/dew` / `frame/dew` | the page wash, leading stop |
| `zia/panel-a` | `#FFF9FB` | `#FFF9FB` | `frame/blossom` / `frame/blossom` | the chart panel wash, first stop |
| `zia/panel-b` | `#FFFAF6` | `#FFFAF6` | `frame/cream` / `frame/cream` | second stop |
| `zia/panel-c` | `#FAFFFC` | `#FAFFFC` | `frame/mintwash` / `frame/mintwash` | third stop |
| `zia/panel-d` | `#F8FCFF` | `#F8FCFF` | `frame/skywash` / `frame/skywash` | last stop |
| `zia/chart-title` | `#565A70` | `#565A70` | `frame/basalt` / `frame/basalt` | the chart's title |
| `zia/axis-label` | `#999999` | `#999999` | `frame/pebble` / `frame/pebble` | a month label |
| `zia/axis` | `#E4E4E4` | `#E4E4E4` | `frame/silverline` / `frame/silverline` | the axis line |
| `zia/line` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the forecast line; Current |
| `zia/overdue` | `#B25F17` | `#B25F17` | `orange/1200` / `orange/1200` | Overdue |
| `zia/positive` | `#197B55` | `#197B55` | `frame/forest` / `frame/forest` | a positive number |
| `zia/negative` | `#C85022` | `#C85022` | `frame/rust` / `frame/rust` | a negative number |
| `zia/track` | `#F4F4F4` | `#F4F4F4` | `frame/chalk` / `frame/chalk` | the comparator track |
| `zia/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | the card glyph; a legend label |
| `zia/edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the card's, panel's and icon circle's border; the skeleton |
| `zia/icon-surface` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the icon circle |
| `zia/period` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | "This Year" |
| `zia/calendar` | `#9598AB` | `#9598AB` | `neutral/1000` / `neutral/1000` | its calendar glyph |
| `zia/description` | `#4A4D63` | `#4A4D63` | `neutral/1500` / `neutral/1500` | a card's description |
| `zia/insights-head` | `#2D3145` | `#2D3145` | `neutral/1700` / `neutral/1700` | "Insights" |

### `toast/*`

Books' toast (`@zoho/zf-ember-notification` addon.scss), exact values. `Toast`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `toast/success` | `#E8F7F1` | `#E8F7F1` | `frame/mint` / `frame/mint` | a success toast |
| `toast/success-mark` | `#22B378` | `#22B378` | `frame/jade` / `frame/jade` | its icon tile |
| `toast/error` | `#FEEDEE` | `#FEEDEE` | `frame/petal` / `frame/petal` | an error toast |
| `toast/error-mark` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | its icon tile |
| `toast/info` | `#E7F2FE` | `#E7F2FE` | `frame/aqua` / `frame/aqua` | an info toast |
| `toast/info-mark` | `#1894DC` | `#1894DC` | `frame/cerulean` / `frame/cerulean` | its icon tile |
| `toast/close` | `#FE4242` | `#FE4242` | `frame/scarlet` / `frame/scarlet` | the close cross |
| `toast/shadow` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | the toast's drop shadow |

### `dropdown/*`

Books' shared dropdown (zohobooks_web dropdown.scss, app-variables.scss) and the top
bar's menus built on it: Recent Activities, the search scope list, Quick Create.
`Popover`, `DropdownList`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `dropdown/text` | `#333850` | `#333850` | `frame/charcoal` / `frame/charcoal` | a row's label |
| `dropdown/border` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the panel's 1px edge |
| `dropdown/shadow` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | the panel's `0 7px 12px` shadow |
| `dropdown/active` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the hovered or highlighted row |
| `dropdown/selected` | `#E9EBF3` | `#E9EBF3` | `frame/glaze` / `frame/glaze` | the chosen row, the shortcut hint |
| `dropdown/selected-text` | `#222536` | `#222536` | `neutral/1900` / `neutral/1900` | the chosen row's label |
| `dropdown/tick` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the chosen row's tick, a row's entity glyph |
| `dropdown/tag` | `#6C718A` | `#6C718A` | `frame/flint` / `frame/flint` | a recent activity's entity tag |
| `dropdown/foot-hover` | `#F8F8F8` | `#F8F8F8` | `frame/cotton` / `frame/cotton` | a footer row on hover |
| `dropdown/focus-edge` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the global search field's border while open |

### `quickcreate/*`

Books' Quick Create menu (layout.scss `.multi-col-dropdown`, quick-create-element.hbs).
`QuickCreateMenu`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `quickcreate/header` | `#6C718A` | `#6C718A` | `frame/flint` / `frame/flint` | a section's uppercase title and glyph |
| `quickcreate/text` | `#000000` | `#000000` | `base/black` / `base/black` | an item's label (`text-black`) |
| `quickcreate/plus` | `#B0ADBD` | `#B0ADBD` | `frame/heron` / `frame/heron` | an item's plus glyph |
| `quickcreate/plus-hover` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | that glyph on hover |

### `flyout/*`

Books' right flyouts under the top bar (zb-layout.scss `.flyout-sm`, bt-modals.scss).
`Flyout`, `FlyoutHeader`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `flyout/backdrop` | `#191C29` | `#191C29` | `frame/abyss` / `frame/abyss` | the dimmed page under the bar, at 0.7 |
| `flyout/band` | `#F7F7FE` | `#F7F7FE` | `frame/haze` / `frame/haze` | a flyout's header band |
| `flyout/soft` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | the profile header band, a row on hover |
| `flyout/rule` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the header's bottom rule, row rules |
| `flyout/caret-edge` | `#CCCCCC` | `#CCCCCC` | `frame/rim` / `frame/rim` | the caret's outline |
| `flyout/close` | `#FE4242` | `#FE4242` | `frame/scarlet` / `frame/scarlet` | the header's close cross (`close-icon.svg`) |

### `orgswitch/*`

Books' Organizations flyout (orglist-topband.hbs, zb-layout.scss `.orglist-topband`).
`OrgSwitcherPanel`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `orgswitch/current` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | the current org's row, any row on hover |
| `orgswitch/tile-edge` | `#DFDFEB` | `#DFDFEB` | `frame/drift` / `frame/drift` | an org tile's border |
| `orgswitch/tile-icon` | `#B0ADBD` | `#B0ADBD` | `frame/heron` / `frame/heron` | an org tile's glyph |
| `orgswitch/tile-icon-current` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the current org tile's glyph |
| `orgswitch/meta` | `#495569` | `#495569` | `frame/shale` / `frame/shale` | the ID and plan line |
| `orgswitch/tick` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the current org's tick |
| `orgswitch/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | Manage |

### `refer/*`

Books' Refer and Earn flyout (referral-component.hbs, inline colours). `ReferPanel`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `refer/ink` | `#165077` | `#165077` | `frame/harbor` / `frame/harbor` | the heading, the dashed rule, the button, the terms link |
| `refer/accent` | `#FF3E3E` | `#FF3E3E` | `frame/flame` / `frame/flame` | the offer and its amounts |
| `refer/band` | `#F7F7FE` | `#F7F7FE` | `frame/haze` / `frame/haze` | the illustrated band |

### `profile/*`

Books' My Profile flyout (orgprofile-topband.hbs, zb-layout.scss `.profile-menu-svg`,
`.top-profile-menu-item`, `.assistance-menu-item`). `ProfilePanel`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `profile/duo-a` | `#DAE1EA` | `#DAE1EA` | `frame/vapor` / `frame/vapor` | a tile's art, light part |
| `profile/duo-a-hover` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | it on hover |
| `profile/duo-b` | `#8E9BB5` | `#8E9BB5` | `frame/lead` / `frame/lead` | a tile's art, mid part |
| `profile/duo-b-hover` | `#26DB91` | `#26DB91` | `frame/spring` / `frame/spring` | it on hover |
| `profile/duo-c` | `#516889` | `#516889` | `frame/denim` / `frame/denim` | a tile's art, dark part |
| `profile/duo-c-hover` | `#183C6F` | `#183C6F` | `frame/admiral` / `frame/admiral` | it on hover |
| `profile/duo-light` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | the art's highlights on hover |
| `profile/tile-hover` | `#F5F5FA` | `#F5F5FA` | `frame/hush` / `frame/hush` | a help tile on hover |
| `profile/tile-hover-edge` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | its border on hover |
| `profile/glyph` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | the assistance rows' glyphs (`fill-grey-shaded`) |
| `profile/arrow` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the rows' small arrows (`fill-dropdown-blue`) |
| `profile/signout` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | Sign Out's glyph (`fill-delete`) |
| `profile/muted-arrow` | `#9B9BB0` | `#9B9BB0` | `frame/wisteria` / `frame/wisteria` | the accessibility row's arrow |
| `profile/caption` | `#495569` | `#495569` | `frame/shale` / `frame/shale` | the What's New and app captions (`text-light-grey`) |
| `profile/a11y-ring` | `#929BB8` | `#929BB8` | `frame/cadet` / `frame/cadet` | the accessibility glyph's ring |
| `profile/a11y-figure` | `#58627F` | `#58627F` | `frame/pewterblue` / `frame/pewterblue` | the accessibility glyph's figure |

### `apps/*`

Books' All Zoho Apps flyout and its 9-dot trigger (`@zoho/zf-products-menu`).
`AppsPanel`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `apps/card` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | a finance app's card |
| `apps/card-edge` | `#E9EBF6` | `#E9EBF6` | `frame/veil` / `frame/veil` | its border |
| `apps/backdrop` | `#14192F` | `#14192F` | `frame/deep` / `frame/deep` | the page under the flyout, at 0.5 |

### `reports/*`

Books' Reports menu (zohobooks_web reports.scss, templates/reports/*, components/reports/*), exact values. Used by the Reports components. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `reports/card-edge` | `#EBEDF6` | `#EBEDF6` | `frame/frostline` / `frame/frostline` | the left card's and the list card's border |
| `reports/card-glow` | `#F1F1FA` | `#F1F1FA` | `frame/whisper` / `frame/whisper` | their `0 5px 10px` shadow |
| `reports/nav-text` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | a navigation item |
| `reports/nav-current` | `#F1F1FA` | `#F1F1FA` | `frame/whisper` / `frame/whisper` | the current navigation item |
| `reports/nav-glyph` | `#A5ADB0` | `#A5ADB0` | `frame/lichen` / `frame/lichen` | a navigation glyph |
| `reports/nav-glyph-current` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the current item's glyph |
| `reports/group-title` | `#6C7184` | `#6C7184` | `frame/graphite` / `frame/graphite` | "FOLDER" |
| `reports/head-band` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | a table's header band; the Reports Center wash |
| `reports/head-text` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | a table's header labels; muted copy |
| `reports/rule` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | row rules and panel borders |
| `reports/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | a report's name; an account |
| `reports/cell` | `#000000` | `#000000` | `frame/jet` / `frame/jet` | a table cell |
| `reports/count` | `#EBF3FE` | `#EBF3FE` | `frame/bluewash` / `frame/bluewash` | the report-count badge |
| `reports/count-text` | `#288CF2` | `#288CF2` | `frame/bluet` / `frame/bluet` | its number |
| `reports/star` | `#CBCBCB` | `#CBCBCB` | `frame/argent` / `frame/argent` | an unfavourited star |
| `reports/star-on` | `#E78844` | `#E78844` | `frame/marigold` / `frame/marigold` | a favourite star |
| `reports/btn` | `#F5F5F5` | `#F5F5F5` | `frame/cinder` / `frame/cinder` | a secondary button |
| `reports/btn-edge` | `#DDDDDD` | `#DDDDDD` | `frame/gainsboro` / `frame/gainsboro` | its border |
| `reports/btn-hover` | `#F8F8F8` | `#F8F8F8` | `frame/flour` / `frame/flour` | its hover fill |
| `reports/btn-hover-edge` | `#C6C6C6` | `#C6C6C6` | `frame/nickel` / `frame/nickel` | its hover border |
| `reports/canvas` | `#F4F4F9` | `#F4F4F9` | `frame/oyster` / `frame/oyster` | the report details canvas |
| `reports/filter` | `#F6F6FA` | `#F6F6FA` | `frame/pearl` / `frame/pearl` | a filter chip; the search well |
| `reports/filter-hover` | `#0080FF` | `#0080FF` | `frame/dodger` / `frame/dodger` | a filter chip on hover |
| `reports/tab` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | an unselected view tab |
| `reports/tab-current` | `#222536` | `#222536` | `neutral/1900` / `neutral/1900` | the selected view tab |
| `reports/accent` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the tab bar; Create New Report; Run Report |
| `reports/chart-head` | `#F8F9FA` | `#F8F9FA` | `frame/paper` / `frame/paper` | the chart panel's header band |
| `reports/axis-label` | `#999999` | `#999999` | `frame/pebble` / `frame/pebble` | a chart tick label |
| `reports/grid` | `#F0F0F0` | `#F0F0F0` | `frame/smoke` / `frame/smoke` | a chart gridline |
| `reports/bar` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | a chart's bars |
| `reports/close` | `#FE4242` | `#FE4242` | `frame/scarlet` / `frame/scarlet` | the report's close cross (close-icon.svg's own fill) |
| `reports/crumb` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | the report's folder breadcrumb |
| `reports/tool-rule` | `#D3DCE4` | `#D3DCE4` | `frame/steelmist` / `frame/steelmist` | the rule between view tools |
| `reports/total-rule` | `#C6C6C6` | `#C6C6C6` | `frame/nickel` / `frame/nickel` | the grand total's double rule |
| `reports/slider-glow` | `#E0E0E0` | `#E0E0E0` | `frame/ash` / `frame/ash` | the report-list sidebar's shadow (`.reports-navbar`) |
| `reports/criteria-tabs` | `#F6F8F9` | `#F6F8F9` | `frame/mistwhite` / `frame/mistwhite` | the Customize panel's tab column |
| `reports/criteria-rule` | `#EEEEEE` | `#EEEEEE` | `frame/silver` / `frame/silver` | a tab's bottom rule; the action row's rules |
| `reports/criteria-bar` | `#0088CC` | `#0088CC` | `frame/lagoon` / `frame/lagoon` | the active tab's 3px bar |
| `reports/criteria-tab` | `#333333` | `#333333` | `frame/onyx` / `frame/onyx` | the active tab's label |
| `reports/criteria-edge` | `#DADADA` | `#DADADA` | `frame/pumice` / `frame/pumice` | the content's left rule; a column list's border |
| `reports/step-ring` | `#DDDDDD` | `#DDDDDD` | `frame/gainsboro` / `frame/gainsboro` | a step's numbered circle (`.rounded-number`) |
| `reports/info` | `#E7F3FF` | `#E7F3FF` | `frame/icefog` / `frame/icefog` | an info alert (schedule note) |
| `reports/info-glyph` | `#288CF2` | `#288CF2` | `frame/bluet` / `frame/bluet` | its glyph |
| `reports/share-band` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the Share With band (`.primary-info-field`) |
| `reports/dot-active` | `#57B156` | `#57B156` | `frame/fernleaf` / `frame/fernleaf` | the schedule button's dot — an active schedule |
| `reports/dot-inactive` | `#EF5656` | `#EF5656` | `frame/rosered` / `frame/rosered` | the dot — an inactive schedule |
| `reports/dot-shared` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the Share Report button's dot — shared |
| `reports/dot-ring` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | the dot's 2px ring |

### `pref/*`

Books' settings preference forms — Organization Profile and Branding
(zohobooks_web templates/settings/orgprofile.hbs, settings/preferences/branding,
app-variables.scss `--zf-form-input-*`, layout.scss `.required`, zb-layout.scss
`.alert-info`), exact values. `PreferenceRow`, `FieldInput`, `ComboSelect`,
`LogoUpload`, `PrefAlert`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `pref/ink` | `#212529` | `#212529` | `frame/soot` / `frame/soot` | a label; a control's value |
| `pref/required` | `#D6141D` | `#D6141D` | `frame/vermilion` / `frame/vermilion` | a required label and its asterisk |
| `pref/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | help text under a field (`.text-muted`) |
| `pref/help-glyph` | `#B0ADBD` | `#B0ADBD` | `frame/mauve` / `frame/mauve` | the ? beside a label (`fill-bluish-grey`) |
| `pref/edge` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | a control's border; the upload widget's dashed edge |
| `pref/focus` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | a focused control's border; the upload widget on hover |
| `pref/invalid` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | an invalid control's border; the delete glyph |
| `pref/placeholder` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | a placeholder; the caret; the upload glyph |
| `pref/glyph-hover` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the upload glyph on hover |
| `pref/disabled` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | a disabled control; the primary contact card (`.bg-mild-grey`) |
| `pref/badge` | `#F1F1FA` | `#F1F1FA` | `frame/whisper` / `frame/whisper` | the "ID: …" pill |
| `pref/subtle` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | a contact card's secondary line (`.text-dark-shade-blue`) |
| `pref/info` | `#EBF3FE` | `#EBF3FE` | `frame/bluewash` / `frame/bluewash` | an info alert (`--zf-alert-info-bg`) |
| `pref/info-glyph` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | its glyph |
| `pref/error` | `#FEEDEE` | `#FEEDEE` | `frame/petal` / `frame/petal` | the form error alert (`--zf-alert-danger-bg`) |
| `pref/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | a link ("Privacy Policy", "Remove Logo") |
| `pref/logo-box` | `#FBFBFB` | `#FBFBFB` | `frame/snowdrift` / `frame/snowdrift` | Branding's logo box |
| `pref/logo-edge` | `#DDDDDD` | `#DDDDDD` | `frame/gainsboro` / `frame/gainsboro` | its dashed border |
| `pref/tip` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | a help tooltip (ember-tooltip-popover tooltip.scss) |
| `pref/tip-text` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | its text |

### `theme/*`

Books' Branding → Appearance and Accent Color (unified-theme.scss
`.unified-theme-selection`, theme-selection.hbs), exact values. `ThemeSelection`.
`theme/selected` and `theme/menu` are Books' `--primary-color`, so they follow
the accent (books-theme.css re-values them under `[data-accent]`).

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `theme/card-edge` | `#E6E7EC` | `#E6E7EC` | `frame/platinum` / `frame/platinum` | an appearance card's border |
| `theme/selected` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the selected card's ring; a glyph on hover |
| `theme/menu` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the card's mini sidebar's selected row |
| `theme/glyph-off` | `#BCBCCA` | `#BCBCCA` | `frame/lilacgrey` / `frame/lilacgrey` | an unselected card's glyph |
| `theme/label` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | a card's label |
| `theme/label-on` | `#000000` | `#000000` | `base/black` / `base/black` | the selected card's label |
| `theme/dark-pane` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | the Dark Pane card's sidebar |
| `theme/light-pane` | `#F7F7FE` | `#F7F7FE` | `frame/haze` / `frame/haze` | the Light Pane card's sidebar |
| `theme/blue` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the Blue swatch |
| `theme/green` | `#22B378` | `#22B378` | `frame/jade` / `frame/jade` | the Green swatch |
| `theme/red` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | the Red swatch |
| `theme/yellow` | `#FD9134` | `#FD9134` | `frame/tangerine` / `frame/tangerine` | the Yellow swatch |

### `dashfoot/*`

Books' dashboard footer (home.scss:2341-2493, dashboardfooter.hbs,
dashboard-footer-announcements.hbs), exact values. `DashboardFooter`. The app is
Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `dashfoot/surface` | `#F9F9F9` | `#F9F9F9` | `frame/flake` / `frame/flake` | the footer |
| `dashfoot/edge` | `#E0E0E0` | `#E0E0E0` | `frame/ash` / `frame/ash` | its dashed top edge; the contact rule |
| `dashfoot/links` | `#FCFCFC` | `#FCFCFC` | `frame/milk` / `frame/milk` | the quick-links panel |
| `dashfoot/card-hover` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the carousel on hover |
| `dashfoot/arrow` | `#F2F2F2` | `#F2F2F2` | `frame/cloudgrey` / `frame/cloudgrey` | a carousel arrow |
| `dashfoot/arrow-hover` | `#E8EDF1` | `#E8EDF1` | `frame/seam` / `frame/seam` | an arrow on hover |
| `dashfoot/arrow-glyph` | `#8D99AE` | `#8D99AE` | `frame/slategrey` / `frame/slategrey` | its chevron |
| `dashfoot/heading` | `#444444` | `#444444` | `frame/darkgrey` / `frame/darkgrey` | a column's heading |
| `dashfoot/link` | `#888888` | `#888888` | `frame/gravel` / `frame/gravel` | a link; the copyright |
| `dashfoot/strong` | `#222222` | `#222222` | `frame/char` / `frame/char` | the helpline's bold figures |
| `dashfoot/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | a slide's description; the languages line |
| `dashfoot/dot` | `#0091FF` | `#0091FF` | `frame/electric` / `frame/electric` | the current slide's dot |
| `dashfoot/dot-idle` | `#8CCDFF` | `#8CCDFF` | `frame/babysky` / `frame/babysky` | the other dots (at 50%) |

### `feedback/*`

Books' feedback strip and dialog (dashboard.hbs:1080-1097, zb-feedback-modal.hbs,
dashboard.scss:1797-1849, thank-you-popup.hbs), exact values. `PromptStrip`,
`ReactionPicker`, `Modal variant="notice"`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `feedback/strip` | `#F3F6FD` | `#F3F6FD` | `frame/fadedblue` / `frame/fadedblue` | the feedback strip |
| `feedback/strip-close` | `#3E3E3E` | `#3E3E3E` | `frame/gunmetal` / `frame/gunmetal` | its close glyph |
| `feedback/panel` | `#F7F8FB` | `#F7F8FB` | `frame/palesilver` / `frame/palesilver` | the rating panel; a feature chip |
| `feedback/panel-edge` | `#EEF0F6` | `#EEF0F6` | `frame/hairline` / `frame/hairline` | the rating panel's border |
| `feedback/tile-edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | a reaction tile |
| `feedback/tile-hover` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | a reaction tile on hover |
| `feedback/chosen` | `#3286FB` | `#3286FB` | `frame/bright` / `frame/bright` | the chosen reaction's border and tick |
| `feedback/chosen-glow` | `#FDF5B7` | `#FDF5B7` | `frame/butter` / `frame/butter` | its radial glow, outer stop |
| `feedback/close` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | the thank-you popup's ✕ (`fill-delete`) |

### `banner/*`

Books' MCP Claude banner art (home.scss:4583-4635), exact values. `PromoBanner`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `banner/art-a` | `#FED1BD` | `#FED1BD` | `frame/peachy` / `frame/peachy` | the art tile's wash, first stop |
| `banner/art-b` | `#F8F3FD` | `#F8F3FD` | `frame/lavwash` / `frame/lavwash` | middle stop |
| `banner/art-c` | `#B5D6F9` | `#B5D6F9` | `frame/skyblue` / `frame/skyblue` | last stop |
| `banner/dot` | `#FFD5B6` | `#FFD5B6` | `frame/peachdot` / `frame/peachdot` | the shimmering dots |

### `agents/*`

Books' AI Agents and AI Setup tabs (templates/settings/ai/ziaagents, setup.hbs,
ziaagent-deploy-modal.hbs, agent.scss, settings.scss `.ai-vendor-container`),
exact values. Used by `AgentCard`, `VendorCard`, `StepStrip`, `ChatBubble` and
`OptionCardGroup appearance="radio"`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `agents/edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | an agent card's border; a deploy option's border |
| `agents/rule` | `#DFE0EB` | `#DFE0EB` | `neutral/600` / `neutral/600` | an agent card's dotted footer rule |
| `agents/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | an agent's description; a provider's description; the footer |
| `agents/ink` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | an option title (`--zf-black-4`) |
| `agents/green` | `#D7F5E9` | `#D7F5E9` | `green/500` / `green/500` | "Deployed" |
| `agents/green-text` | `#095C3B` | `#095C3B` | `green/1600` / `green/1600` | its label |
| `agents/blue` | `#E1EBFC` | `#E1EBFC` | `blue/500` / `blue/500` | "Active" |
| `agents/blue-text` | `#1A4291` | `#1A4291` | `blue/1600` / `blue/1600` | its label |
| `agents/orange` | `#FAE6D5` | `#FAE6D5` | `orange/500` / `orange/500` | "Inactive" |
| `agents/orange-text` | `#6B3403` | `#6B3403` | `orange/1600` / `orange/1600` | its label |
| `agents/warn` | `#FFF4DC` | `#FFF4DC` | `frame/custard` / `frame/custard` | the pending-requests alert |
| `agents/warn-edge` | `#FFE69C` | `#FFE69C` | `frame/honey` / `frame/honey` | its border |
| `agents/warn-text` | `#664D03` | `#664D03` | `frame/bronze` / `frame/bronze` | its text |
| `agents/vendor-edge` | `#E3E7EF` | `#E3E7EF` | `frame/drizzle` / `frame/drizzle` | a provider card's border |
| `agents/logo` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | a provider's logo plate; the Claude empty-state plate |
| `agents/logo-edge` | `#E9EAF5` | `#E9EAF5` | `neutral/500` / `neutral/500` | its border |
| `agents/active` | `#E8F7F1` | `#E8F7F1` | `frame/mint` / `frame/mint` | a provider's "Active" badge |
| `agents/active-text` | `#198754` | `#198754` | `frame/fern` / `frame/fern` | its label |
| `agents/step` | `#D1D1DB` | `#D1D1DB` | `frame/stoneline` / `frame/stoneline` | a step circle and connector |
| `agents/step-current` | `#084298` | `#084298` | `frame/indigo` / `frame/indigo` | the current step; a selected option's border |
| `agents/step-label` | `#181C2E` | `#181C2E` | `frame/midnight` / `frame/midnight` | a step's label |
| `agents/option` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | a deploy option's fill |
| `agents/option-text` | `#6C7184` | `#6C7184` | `frame/graphite` / `frame/graphite` | a deploy option's description |
| `agents/radio` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | a deploy option's checked radio (Books' `--primary-color`) |
| `agents/bubble` | `#EBF2FC` | `#EBF2FC` | `blue/400` / `blue/400` | a user's message in the execution history |
| `agents/title` | `#222536` | `#222536` | `neutral/1900` / `neutral/1900` | the Claude empty state's title |
| `agents/subtitle` | `#4A4D63` | `#4A4D63` | `neutral/1500` / `neutral/1500` | its description |

### `list/*`

Books' module list pages (zohobooks_web zb-tables.scss `.zi-table`, app-variables.scss:98-110, common/list/entity-header-section.hbs, bulk-action-header.hbs), exact values. `ListTable`, `ListHeader`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `list/head-band` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | the header band (`--zf-table-header-bg`) |
| `list/head-text` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | a header label (`--zf-table-header-color`); an inactive row; a detail label |
| `list/rule` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | row rules (`--zf-table-border-color`) |
| `list/row-hover` | `#F6F6FA` | `#F6F6FA` | `frame/pearl` / `frame/pearl` | a row on hover (`--zf-table-row-hover-bg-color`) |
| `list/row-selected` | `#F1F1FA` | `#F1F1FA` | `frame/whisper` / `frame/whisper` | a selected or open row (`--zf-table-row-selected-bg-color`) |
| `list/link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | an item's name |
| `list/cell` | `#212529` | `#212529` | `frame/soot` / `frame/soot` | a cell |
| `list/caret` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | the view picker's caret (`fill-dropdown-blue`) |
| `list/count` | `#EBF3FE` | `#EBF3FE` | `frame/bluewash` / `frame/bluewash` | the bulk header's selected-count badge |
| `list/count-text` | `#1A4291` | `#1A4291` | `blue/1600` / `blue/1600` | its number (`--zf-link-hover-color`) |

### `stock/*`

Books' Items → Price Lists and Inventory Adjustments (pricebooks-item.hbs, settings.scss
`.pricebooks-form .pricebook-band`, adjustments list-item.js), exact values. Used by `ListTable`
row actions, `ChoiceBand` and the two screens. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `stock/adjusted` | `#288CF2` | `#288CF2` | `frame/azurite` / `frame/azurite` | an Adjusted status |
| `stock/draft` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | a Draft status |
| `stock/action` | `#777777` | `#777777` | `frame/ashgrey` / `frame/ashgrey` | a row's hover actions |
| `stock/action-link` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | Edit / Mark as Inactive |
| `stock/action-danger` | `#F7525A` | `#F7525A` | `frame/coral` / `frame/coral` | Delete |
| `stock/action-rule` | `#4C526C` | `#4C526C` | `frame/ink` / `frame/ink` | the rule between actions (`separationline-dark`) |
| `stock/band` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | a price-list type band |
| `stock/band-edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | its border |
| `stock/band-hover` | `#408DFB` | `#408DFB` | `frame/azure` / `frame/azure` | its border on hover or focus |
| `stock/band-tick` | `#D7D5E2` | `#D7D5E2` | `frame/thistle` / `frame/thistle` | its tick at rest |
| `stock/band-tick-on` | `#2762D9` | `#2762D9` | `blue/1300` / `blue/1300` | the chosen band's tick |

### `intro/*`

Books' empty-module intro (zohobooks_web common/empty-details.hbs +
common/emptylist-workflow.hbs, txn-creation.scss `.intro`, `.intro-lifecycle`), exact
values. `ListIntro`. The app is Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `intro/rule` | `#E4E4E4` | `#E4E4E4` | `frame/silverline` / `frame/silverline` | the intro's top edge |
| `intro/muted` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | the helper note |
| `intro/lifecycle` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the life-cycle band (`--zf-blue-4`) |
| `intro/lifecycle-rule` | `#EBEDF6` | `#EBEDF6` | `frame/frostline` / `frame/frostline` | its top edge (`--zf-grey-17`) |
| `intro/workflow-rule` | `#DDDDDD` | `#DDDDDD` | `frame/gainsboro` / `frame/gainsboro` | the rule above "In the … module, you can:" |
| `intro/tick` | `#1C5BD9` | `#1C5BD9` | `blue/1400` / `blue/1400` | a workflow line's tick (`.text-blue`) |

### `assembly/*`

Books' Inventory → Assemblies statuses (common/bundles/list-item.ts, details controller
`statusBadgeClass` / `statusRibbonClass`; zb-colors.scss `text-draft` / `text-open`,
Bootstrap `.text-success`, utilities/badges.scss, zb-txn-details.scss ribbons), exact.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `assembly/draft` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | Draft in a list |
| `assembly/confirmed` | `#288CF2` | `#288CF2` | `frame/azurite` / `frame/azurite` | Confirmed in a list |
| `assembly/assembled` | `#198754` | `#198754` | `frame/fern` / `frame/fern` | Assembled in a list |
| `assembly/badge-draft` | `#999999` | `#999999` | `frame/pebble` / `frame/pebble` | the Draft badge |
| `assembly/badge-confirmed` | `#1093DE` | `#1093DE` | `frame/deepsky` / `frame/deepsky` | the Confirmed badge |
| `assembly/badge-assembled` | `#388A10` | `#388A10` | `frame/olive` / `frame/olive` | the Assembled badge |

### `ribbon/*`

The status ribbon across a transaction's PDF view (zohobooks_web zb-txn-details.scss
`.ribbon` / `.ribbon-*`), exact. `StatusRibbon`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `ribbon/draft` | `#94A5A6` | `#94A5A6` | `frame/slateblue` / `frame/slateblue` | Draft (`.ribbon-draft`) |
| `ribbon/open` | `#268DDD` | `#268DDD` | `frame/marine` / `frame/marine` | Open / Confirmed (`.ribbon-open`) |
| `ribbon/success` | `#1FCD6D` | `#1FCD6D` | `frame/limegreen` / `frame/limegreen` | Assembled / Paid (`.ribbon-success`) |
| `ribbon/accepted` | `#1AAF5D` | `#1AAF5D` | `frame/shamrock` / `frame/shamrock` | Accepted (`.ribbon-accepted`) |
| `ribbon/overdue` | `#F59D00` | `#F59D00` | `frame/saffron` / `frame/saffron` | Overdue / Expired (`.ribbon-overdue`) |
| `ribbon/error` | `#C46766` | `#C46766` | `frame/terracotta` / `frame/terracotta` | Declined (`.ribbon-error`, lighten(#B94A48, 8%)) |
| `ribbon/void` | `#474747` | `#474747` | `frame/ebony` / `frame/ebony` | Void (`.ribbon-void`, lighten(#333, 8%)) |

### `txn/*`

A sales transaction's list status, line-item table and totals box (zohobooks_web
zb-colors.scss `$text-colors`, txn-creation.scss `.line-item-table-light`,
layout.scss `.total-section-bg`), exact. Used by Customers, Quotes and Sales Orders
(`LineItemEditor`, `SummaryTotals`, `DocumentPreview`). Light only.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `txn/draft` | `#838195` | `#838195` | `frame/slate` / `frame/slate` | a Draft status (`text-draft`) |
| `txn/open` | `#288CF2` | `#288CF2` | `frame/azurite` / `frame/azurite` | a Sent / Confirmed status (`text-open`) |
| `txn/accepted` | `#57B156` | `#57B156` | `frame/fernleaf` / `frame/fernleaf` | Accepted / Invoiced / Closed (`text-accepted`, `.text-closed`) |
| `txn/rejected` | `#EF5656` | `#EF5656` | `frame/rosered` / `frame/rosered` | Declined (`text-rejected`) |
| `txn/overdue` | `#E3833E` | `#E3833E` | `frame/pumpkin` / `frame/pumpkin` | Expired / Overdue (`text-overdue`) |
| `txn/void` | `#777777` | `#777777` | `frame/ashgrey` / `frame/ashgrey` | Void (`text-void`) |
| `txn/head` | `#6C718A` | `#6C718A` | `frame/iron` / `frame/iron` | the item table's header labels |
| `txn/rule` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the item table's cell borders |
| `txn/amount` | `#000000` | `#000000` | `frame/jet` / `frame/jet` | a line's amount (`.item-amount`) |
| `txn/totals` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the totals box (`.total-section-bg`) |

### `sales/*`

Invoices, Payments Received and Credit Notes (zohobooks_web
components/common/details-item.js `labelClass`, txn-next-action.hbs,
templates/invoices/list/details.hbs `.border.rounded-lg.bl-4`), exact. The other
statuses reuse `txn/*`. Light only.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `sales/partial` | `#22B378` | `#22B378` | `frame/jade` / `frame/jade` | a Partially Paid status (`text-success`, `--zf-success-rgb`) |
| `sales/link` | `#2098FF` | `#2098FF` | `frame/dodgerblue` / `frame/dodgerblue` | What's Next's "Learn More", "Apply Now" (`text-dodgerblue`) |
| `sales/banner-edge` | `#EBEAF2` | `#EBEAF2` | `frame/mist` / `frame/mist` | the What's Next banner's border, 4px on the start side (`--zf-border-color`) |
| `sales/receipt` | `#78AE54` | `#78AE54` | `frame/moss` / `frame/moss` | the payment receipt's "Amount Received" box |

### `contract/*`

Sales Contracts (zohobooks_web common/erp/entity-status.hbs + erp.scss
`.summary-status-ribbon`, utilities/badges.scss, components/common/details-item.js
`labelClass`, controllers/salescontracts/list/details.ts `alertBannerInfo`), exact —
except `contract/body`: Books' `bg-neutral-50` lives only in its CDN token sheet, so it
takes the nearest neutral step. Light only.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `contract/body` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the details body behind the cards (`.bg-neutral-50`) |
| `contract/pending` | `#EB6100` | `#EB6100` | `frame/blaze` / `frame/blaze` | Pending Approval — the list status and the fold badge |
| `contract/approved` | `#31708F` | `#31708F` | `frame/petrol` / `frame/petrol` | Approved — the list status and the fold badge |
| `contract/badge-draft` | `#999999` | `#999999` | `frame/pebble` / `frame/pebble` | the Draft fold badge (`.badge-draft`) |
| `contract/badge-terminated` | `#DB584B` | `#DB584B` | `frame/cinnabar` / `frame/cinnabar` | the Terminated fold badge (`.badge-danger`) |
| `contract/badge-void` | `#777666` | `#777666` | `frame/drab` / `frame/drab` | the Expired / Rejected fold badge (`.badge-void`) |
| `contract/fold` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | the fold triangle beside the badge |
| `contract/banner` | `#FCE8EA` | `#FCE8EA` | `frame/shell` / `frame/shell` | the terminated banner (`bg-red-200`) |
| `contract/banner-icon` | `#D64D5B` | `#D64D5B` | `series/red` / `series/red` | its close-filled icon (`fill-red-600`) |
| `contract/banner-text` | `#811C26` | `#811C26` | `frame/maroon` / `frame/maroon` | "Reason for Termination" (`text-red-800`) |

### `recurring/*`

Scheduled Invoices — Books' Recurring Invoices (components/common/details-item.js
`labelClass`: `active` → `text-active`, `--zf-green-13`), exact. Stopped has no class
(default ink); Expired reuses `txn/void`. Light only.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `recurring/active` | `#22B378` | `#22B378` | `frame/jade` / `frame/jade` | an Active profile's status |

### `gstfiling/*`

Filing & Compliance → GST Filing, the not-enabled dashboard (gstfiling-dashboard.hbs,
gst-returns.scss `.gst-offline-section`), exact. Light only. The `#FAFAFA` wedge behind a
card's icon (`.grey-area`, a CSS border triangle) ships as the asset
`public/illustrations/books/filing/grey-area.svg`.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `gstfiling/band` | `#F7F7F7` | `#F7F7F7` | `frame/fleece` / `frame/fleece` | the "You have not enabled GST filing option" band |
| `gstfiling/accent` | `#FF3E3E` | `#FF3E3E` | `frame/flame` / `frame/flame` | the bold "GST filing option" and the red return name |
| `gstfiling/card-rule` | `#EEEEEE` | `#EEEEEE` | `frame/silver` / `frame/silver` | a GSTR card's 1px border |
| `gstfiling/card-glow` | `#F9F9F9` | `#F9F9F9` | `frame/flake` / `frame/flake` | a GSTR card's glow (`0 0 10px 3px`, 5px on hover) |

### `documents/*`

Documents (documents.hbs, document-tab.scss, components/documents/*), exact. Light only, like
Books. The Documents nav itself reuses `nav/*` — Books draws it with the same sidebar theme.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `documents/upload-edge` | `#DFDFE9` | `#DFDFE9` | `frame/lunar` / `frame/lunar` | the "Choose files to upload" box's 2px border |
| `documents/nav-rule` | `#DCDBDB` | `#DCDBDB` | `frame/putty` / `frame/putty` | the nav's INBOXES / Folders header rule |
| `documents/preview-edge` | `#C6C6C6` | `#C6C6C6` | `frame/nickel` / `frame/nickel` | the details preview's dashed bottom edge (`.receipt-upload`) |
| `documents/pane-edge` | `#EEEEEE` | `#EEEEEE` | `frame/silver` / `frame/silver` | the details pane's top rule and its `0 8px 10px` shadow |
| `documents/filter-band` | `#F9F9FB` | `#F9F9FB` | `frame/porcelain` / `frame/porcelain` | the "Filter By : File Type" band (`.pref-highlight-bg`) |
| `documents/mailin` | `#FAFAFC` | `#FAFAFC` | `neutral/100` / `neutral/100` | the upload box's "Upload Files via Email" foot (`.greyish-blue`, `--zf-blue-4`) |

### `menubar/*`

Books' record action bar (zohobooks_web components/common/details/actions-menu-bar.hbs,
zb-layout.scss `.erp-details-page-header .details-menu-bar`), exact values. `DetailsMenuBar`
and every non-primary `Button` inside it. Light only, so Dark repeats Light.

| Role | Light | Dark | Alias — Light / Dark | Used by |
|---|---|---|---|---|
| `menubar/surface` | `#F7F8FC` | `#F7F8FC` | `neutral/200` / `neutral/200` | the bar (`$zf-color-grey-200`) |
| `menubar/edge` | `#E9EAF5` | `#E9EAF5` | `neutral/500` / `neutral/500` | its bottom border (`grey-500`) |
| `menubar/rule` | `#DFE0EB` | `#DFE0EB` | `neutral/600` / `neutral/600` | the 20px separators (`grey-600`) |
| `menubar/item-edge` | `#F8F8FD` | `#F8F8FD` | `frame/lilacmist` / `frame/lilacmist` | an item's resting border |
| `menubar/item-hover-edge` | `#D6D9E4` | `#D6D9E4` | `frame/greystone` / `frame/greystone` | an item's border on hover / open |
| `menubar/icon` | `#565A70` | `#565A70` | `neutral/1300` / `neutral/1300` | an item's glyph (`grey-1300`) |
| `menubar/icon-hover` | `#21263C` | `#21263C` | `frame/navy` / `frame/navy` | the glyph on hover |

## 4. Brand

The per-product hue. A separate collection because it is chosen per product, not per theme.

| Role | Blue | Red | Alias — Blue / Red | Used by |
|---|---|---|---|---|
| `brand/accent` | `#3874EB` | `#C9474F` | `blue/1200` / `red/1200` | none |
| `brand/on-solid` | `#FFFFFF` | `#FFFFFF` | `base/white` / `base/white` | 78 in 7 |
| `brand/solid` | `#2762D9` | `#C9474F` | `blue/1300` / `red/1200` | 26 in 7 |
| `brand/solid-hover` | `#1C5BD9` | `#B2343C` | `blue/1400` / `red/1300` | 5 in 4 |
| `brand/solid-pressed` | `#1A4291` | `#B22D36` | `blue/1600` / `red/1400` | 5 in 4 |

`brand/solid` is **not** the same as `primary/default`. `primary` is the interactive blue and it
stays blue in a red product; `brand` is the product identity. Confusing them is how a red product
ends up with blue links or a blue product with red focus rings.

**Only Blue and Red exist** because that is what the source had. Open item 29.

---

## 5. Contrast

| Foreground | Background | Light | Dark | Needs | |
|---|---|---|---|---|---|
| `text/default` | `surface/default` | 15.15:1 | 15.0:1 | 4.5:1 | pass |
| `text/secondary` | `surface/default` | 6.79:1 | 9.44:1 | 4.5:1 | pass |
| `text/tertiary` | `surface/default` | 4.52:1 | 5.67:1 | 4.5:1 | pass |
| `text/disabled` | `surface/disabled` | 1.89:1 | 2.49:1 | 4.5:1 | exempt |
| `icon/default` | `surface/default` | 6.79:1 | 7.6:1 | 4.5:1 | pass |
| `primary/text` | `surface/default` | 5.92:1 | 7.69:1 | 4.5:1 | pass |
| `primary/default` | `surface/default` | 4.32:1 | 5.86:1 | 3.0:1 | pass |
| `danger/text` | `surface/default` | 7.04:1 | 9.27:1 | 4.5:1 | pass |
| `success/text` | `surface/default` | 8.06:1 | 11.38:1 | 4.5:1 | pass |
| `text/secondary` | `table/head` | 6.04:1 | 8.15:1 | 4.5:1 | pass |
| `text/default` | `surface/hover` | 14.05:1 | 14.05:1 | 4.5:1 | pass |
| `primary/text` | `surface/hover` | 5.49:1 | 7.21:1 | 4.5:1 | pass |
| `nav/text` | `nav/surface` | 15.46:1 | 12.66:1 | 4.5:1 | pass |
| `nav/text-secondary` | `nav/surface` | 7.69:1 | 7.12:1 | 4.5:1 | pass |
| `nav/text-tertiary` | `nav/surface` | 4.66:1 | 5.31:1 | 4.5:1 | pass |
| `chrome/text` | `chrome/surface` | 15.9:1 | 15.9:1 | 4.5:1 | pass |
| `chrome/text-muted` | `chrome/raised` | 4.95:1 | 4.95:1 | 4.5:1 | pass |
| `border/control` | `surface/default` | 4.52:1 | 5.67:1 | 3.0:1 | pass |
| `border/control-hover` | `surface/default` | 5.02:1 | 7.60:1 | 3.0:1 | pass |
| `border/default` | `surface/default` | 1.31:1 | 1.26:1 | 3.0:1 | **FAIL** |
| `border/divider` | `surface/default` | 1.2:1 | 1.16:1 | 3.0:1 | exempt |
| `focus/ring` | `surface/default` | 4.32:1 | 7.69:1 | 3.0:1 | pass |

**`border/default` fails, and it is a palette problem rather than a role problem.** The neutral ramp
jumps from **2.85:1** at `neutral/1000` straight to **4.52:1** at `neutral/1100`, so no step lands
near 3:1. Every bordered control is in the same position. Open item 35.

**`border/control` is the answer to open item 35, added 2026-08-21.** It sits at the first neutral
step that clears 3:1 — `neutral/1100`, 4.52:1 — which is what `ZF-RADIO.md` §5.1,
`ZF-BUTTON.md` §5.4 and `ZF-INPUT-FIELD.md` §4.2 all independently identify.

Its Dark value is **`neutral/1000`, 5.67:1**, stated by `ZF-INPUT-FIELD.md` §4.2. This role was first
added on 2026-08-21 with `neutral/1200` instead, derived from the mirror every other `border/*` role
follows (Light step + Dark step = 2300, true for all five). That derivation was wrong — the input
field md specifies the value, and it is a better one: 5.67:1 against the 3.22:1 the mirror produced.
**The mirror is a heuristic for filling a gap, not a substitute for a stated value.**

It is **additive**: `border/default` is unchanged, so nothing that currently uses it moves. A control
opts in by binding `border/control` instead — which is the boundary of a *control*, as against
`border/default`, which is the boundary of a *container*. That distinction is the reason this is a
separate role rather than a retune: a card and a radio should not have to agree.

**`border/control-hover` follows it**, at `neutral/1200` / `neutral/900`, parallel to how
`border/default` is followed by `border/hover`. `ZF-TOGGLE.md` §2.1 needs both steps: `neutral/1100`
for the resting track and `neutral/1200` for the hovered one, and no other role held the second.

⚠️ **The toggle uses both as a FILL, not a border.** That is the role-meaning problem `ZF-BUTTON.md`
§4 catalogues, in the other direction — a switch track is a surface. The values are right and no other
role holds them, so this is the honest place to note it rather than to hide it: the clean answer is a
`control/track` family, and that is a naming decision, not a value one.

The consequence is concrete: an unchecked checkbox is *only* a border, so it is the one control that
cannot be identified at all. Open item 38.

---

## 6. Roles nothing consumes

27 of 112. Reserved on purpose: all four `accent/*`, all eight `chart/*`, `brand/accent`, and the
interactive halves of the status families (`danger/active`, `danger/hover`, `info/hover`,
`info/on-info`, `info/text`, `success/hover`, `warning/hover`, `warning/on-warning`,
`warning/text`).

**Five are real gaps**, each defined for a reason and then never applied — which means a component
is using a near-enough role instead:

| Role | The gap |
|---|---|
| `overlay/scrim` | The popup modal has no scrim bound. A modal with no scrim is a modal you can read the page through. **Fix first.** |
| `text/placeholder` | The top bar's search placeholder used `chrome/text-muted` instead |
| `focus/halo` | Every focus ring uses `focus/ring` alone; the halo was defined and never used |
| `surface/raised` | Cards and popovers use `surface/default`, so nothing sits above the page |
| `nav/border` | The rail has no divider bound |

---

## 7. Roles that resolve to the same value

Two roles sharing a value is usually correct — that is what a role layer is *for*. It is only a bug
when the two have to be **visually distinguishable from each other**.

### The ones that matter

| Roles | Value | Why it is a problem |
|---|---|---|
| `primary/hover` · `primary/selected` | `#2762D9` / `#94B3F2` — both modes | **Hovering something already selected renders no change**, system-wide. 3 and 27 uses. Open item 24 |
| `surface/disabled` · `surface/sunken` | `#F0F1FA` / `#191C29` — both modes | A disabled control and a recessed well are the same surface. 12 and 43 uses |
| `border/disabled` · `border/divider` | `#E9EAF5` / `#282B3D` — both modes | A disabled input's boundary reads as a divider, so it stops reading as a control at all. 6 and 216 uses |

### One introduced and fixed

`surface/pressed` was added for the page header at `neutral/400` — exactly where `surface/disabled`
and `surface/sunken` already sat, so a pressed control and a disabled control were the same colour
in Light. It is now `neutral/500`, which skips the occupied step:

| | Default | Hover | Pressed | Disabled |
|---|---|---|---|---|
| Light | `#FFFFFF` | `neutral/300` | `neutral/500` | `neutral/400` |
| Dark | `neutral/2000` | `neutral/1900` | `neutral/1800` | `neutral/2100` |

The ladder is monotonic in both panes, and disabled sits off the ladder rather than on it — correct,
because disabled is not a stronger version of pressed.

### The ones that are fine

`icon/default` = `text/secondary`, `icon/disabled` = `text/disabled`, `icon/inverse` =
`text/inverse`, `chart/1` = `primary/default`, `nav/border` = `border/default`, `avatar/green-text`
= `success/text`, and twelve roles resolving to white in Light. Different meanings, same value

`nav/brand-surface` = `chrome/surface` joins them, and it is the one entry here that is
*deliberately* equal rather than incidentally so — see the note under `nav/*`. The rail's
logo band and the top bar are adjacent halves of a single dark strip, so a value they must
NOT be distinguishable across is exactly the inverse of what this section usually catches.

today. Leave them.

**The test is not "are these the same value" — it is "do these two ever need to be told apart".**

---

## 8. Colours the palette does not own

| Value | ΔE from nearest | Appears in | Status |
|---|---|---|---|
| `#408DFB` | 10.69 from `blue/1100` | Input Field, Wizard, Popup modal, Breadcrumb, table sort caret | open item 25 |
| `#528EF4` | 7.45 from `blue/1100`, 4.79 from `#408DFB` | page header caret | the same colour, drawn twice |
| `#2577F0` | 2.58 from `blue/1200`, 4.74 from `#1B6DE0` | list table link | as above |
| `#1B6DE0` | 4.07 from `blue/1200`, 6.26 from `blue/1300` | page-header CTA, table action link | between two steps, equal to neither |
| `#757575` | 13.88 | top bar | open item 12 — a true grey in a blue-cast ramp |
| `#222222` | 12.18 | list table body text | as above |
| `#CC2132` | 14.08 from `red/1400` | table shortage, alert triangle | folded into `danger/text` |
| `#E4E4EF` · `#E4E4F0` | 1.53 · 1.63 | table outer border | 0.52 ΔE apart — the same border sampled twice |

**Eight appearances, three intended blues, none owned.** A bright blue near `#4A8DF8`, a deep blue
near `#2077E8`, and the palette has neither. Open item 25.

---

## 9. Note on the upstream package

§9 of the source document describes an `@zf/design-tokens` npm package shipping
`tokens/primitives.css`, `tokens/semantic.css`, `tokens/brand.css`, `tokens.ts` and `tokens.json`.

If that package ships, this repo should **consume it and delete its generated CSS**. The naming in
this repo deliberately matches the package's contract (`--zf-color-<role>`) so the swap is a
drop-in rather than a rename sweep. Until then `scripts/gen-tokens.mjs` is the local stand-in.
