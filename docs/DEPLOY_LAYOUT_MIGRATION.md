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
pnpm exec tsx scripts/push-schema-once.ts   # only if migrate reports missing home/industry tables
```

## 3. Data migrations — dry-run first

```bash
pnpm cms:migrate-all-layouts              # dry-run all steps
pnpm cms:audit-html-embeds
```

## 4. Data migrations — apply

```bash
pnpm cms:migrate-all-layouts --apply --skip-home   # recommended on prod until home structured is verified
```

Or step-by-step:

```bash
pnpm cms:migrate-metrics-bar --apply
pnpm cms:migrate-capability-layouts --apply
pnpm cms:migrate-inner-layouts --apply
pnpm cms:migrate-marketing-landings --apply
pnpm cms:migrate-page-faqs --apply
pnpm pages:migrate-home-structured --apply   # optional; test on staging first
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

Capability and partner landings should have **zero** layout `htmlEmbed` blocks after migration.

## Revalidate warnings

CLI migrations log `static generation store missing` during `revalidatePath` — safe to ignore; DB writes succeed.

## CI/CD note

`buildspec.yml` does **not** run migrations. Run schema + data steps manually on a host that can reach RDS (same as existing QA playbook).
