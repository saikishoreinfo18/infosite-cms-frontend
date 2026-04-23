# Transfer Checklist (Cursor Account Move)

Use this checklist when moving `payload-site` to another Cursor account.

## 1) Copy Project As-Is

- Move/copy the full `payload-site/` directory.
- Ensure these context files are included:
  - `.cursor/rules/00-project-operating-context.mdc`
  - `.cursor/rules/01-client-ui-preferences.mdc`
  - `.cursor/PROJECT_HANDOFF.md`
  - `TRANSFER_CHECKLIST.md`

## 2) Open In Cursor

- Open the `payload-site/` folder directly as the workspace root.
- Confirm Cursor can see `.cursor/rules/` and `.cursor/PROJECT_HANDOFF.md`.

## 3) Install And Validate

- Install dependencies:
  - `pnpm install`
- Run baseline typecheck:
  - `pnpm exec tsc --noEmit`

## 4) Optional Seed/Content Sync

- If the environment depends on seeded content, run the project seed flow used in this repo.
- Re-check pages that rely on seeded HTML snippets after seeding.

## 5) Smoke-Test Priority Pages

- Home `/`
  - `Unique IP & Accelerators` should be click-based tabs only (no scroll-sync behavior).
- Service detail `/services/<slug>`
  - `servicedel.css` styling should apply correctly.
- Databricks `/databricks`
  - No “Schedule your free Databricks assessment today!” section.
  - Tabs should display only the active pane.
  - No side image injected inside tab panes.
  - Broken images should fall back to placeholder visuals.

## 6) Editing Guardrails For New Sessions

- Do not edit `.next/` generated files.
- Prefer source files under:
  - `public/legacy/css/`
  - `public/legacy/js/`
  - `src/seed/`
  - `src/components/legacy/`
- Keep Bootstrap-first and avoid unnecessary inline styles.

## 7) First Prompt For New Account (Suggested)

Use this in the first chat to load context quickly:

`Read .cursor/PROJECT_HANDOFF.md and apply .cursor/rules/*.mdc guidance before making any changes. Work only inside payload-site unless I explicitly ask otherwise.`
