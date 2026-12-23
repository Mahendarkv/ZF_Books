---
description: Build a screen from a work item using the ZF canon rules. Usage /canon build|ship <work item or Figma link>
---
Read CLAUDE.md and src/canon/registry.json first; they are the rules.
Work item: $ARGUMENTS

1. Read the Figma frames (design context + screenshots) and map each region to existing `@canon` components. Report the gap list before writing code.
2. Build under `src/app/` — `AppShell`/`SettingsShell` first, composed only from `@canon`, no styled bare markup, no raw values.
3. Run `npm run check` and `npm run lint`; fix failures, never work around them.
4. If the first word of the arguments is `ship`: commit locally and push the current branch. If it is `build`: stop after step 3 and do not commit or push.
