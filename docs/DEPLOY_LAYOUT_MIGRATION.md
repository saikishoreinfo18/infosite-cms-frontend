# Layout block migration — server deploy playbook

This guide covers deploying the **htmlEmbed → structured layout blocks** migration (June 2026).

> **Scope:** Pages collection + Home global `layout` blocks only. Blog `mainContent` Lexical HTML is unchanged.

## Prerequisites

- RDS snapshot / `pg_dump` backup before prod
- `DATABASE_URL` pointing at target environment
- Node 20+, pnpm, app dependencies installed
- Code at commit with `20260701_165100_layout_blocks_june2026` migration

## 1. Deploy application code

```bash
cd /path/to/payload-site
git pull origin main
pnpm install
pnpm build                    # production build
# restart app (pm2 / systemd / ECS) after migrations below
```

## 2. Schema (DDL) — once per environment

```bash
pnpm payload migrate:status
pnpm payload migrate
pnpm cms:sync-migrations
```

**Home structured blocks** (required before `pages:migrate-home-structured`):

```bash
pnpm pages:apply-home-schema    # creates home_page_blocks_home_* tables (idempotent)
```

> On Windows dev, Drizzle `push` prompts can hang — use `pages:apply-home-schema` instead of `push-schema-once` for home tables. Set `PAYLOAD_HOME_STRUCTURED_BLOCKS=true` in `.env` so the admin shows home block types.

Legacy fallback (optional):

```bash
pnpm exec tsx scripts/push-schema-once.ts   # other missing tables only if migrate reports gaps
```

## 3. Data migrations — dry-run first

```bash
pnpm cms:migrate-all-layouts              # dry-run all steps
pnpm cms:audit-html-embeds
```

## 4. Data migrations — apply

```bash
pnpm cms:migrate-all-layouts --apply
```

Or step-by-step:

```bash
pnpm cms:migrate-metrics-bar --apply
pnpm cms:migrate-capability-layouts --apply
pnpm cms:migrate-inner-layouts --apply
pnpm cms:migrate-marketing-landings --apply
pnpm cms:migrate-page-faqs --apply
pnpm pages:apply-home-schema
pnpm pages:migrate-home-structured --apply
pnpm pages:verify-home-layout
```

**Home rollback** (if structured home breaks layout):

```bash
pnpm pages:restore-home-legacy --apply
```

## 5. Verify

```bash
pnpm cms:audit-html-embeds
pnpm cms:audit-html-embeds --csv
```

Spot-check URLs:

- `/`
- `/capabilities`
- `/capability/ai-and-ml-services`
- `/technology/aws`
- `/industries`
- `/layout-components`

## Expected remaining htmlEmbed (acceptable)

| Page | Reason |
|------|--------|
| `contact`, `about-us`, `careers`, `blogs` | Editorial / archive layouts — migrate in a later Lexical pass |
| `services`, `databricks` | Custom parallax sections — bespoke migration TBD |
| `newsrooms`, `partners`, `privacy-policy` | Low-traffic editorial embeds |

**Home** should have **zero** layout `htmlEmbed` blocks after `pages:migrate-home-structured --apply`.

## Revalidate warnings

CLI migrations log `static generation store missing` during `revalidatePath` — safe to ignore; DB writes succeed.

## CI/CD note

`buildspec.yml` does **not** run migrations. Run schema + data steps manually on a host that can reach RDS (same as existing QA playbook).
