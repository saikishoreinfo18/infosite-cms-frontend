# Production DB deliverable — HTML embeds converted to components (2026-07-28)

**File:** `prod_components_migrated_20260728.dump` (preferred) / `.sql`  
**Source:** Live prod dump dated 2026-07-28, converted locally to structured layout blocks.  
**htmlEmbed count:** pages **0**, home **0**.

## What this is

A ready-to-restore Postgres database. Content that lived in legacy `htmlEmbed` blocks has been
converted into structured layout components (`approachV2`, `metricsBar`, `faq`, `cardGrid`,
`caseStudiesRow`, `knowledgeHub`, `richText`, home structured blocks, etc.).

Where a section could not be mapped cleanly into a typed block, the original HTML is preserved
inside a `richText` block via `lexicalHtmlEmbed` (same on-site rendering path).

Median visible-word retention vs pre-convert baseline: **~96%** (see
`payload-site/docs/migration-output/html-to-components-retention.json`).

## What you should run

**Restore only.** Do **not** run content/migration scripts against this database.

```bash
# 1) Snapshot the target RDS first
aws rds create-db-snapshot \
  --db-instance-identifier infoservices-website-cms-prod-postgres \
  --db-snapshot-identifier prod-pre-components-$(date +%Y%m%d-%H%M)

# 2) Restore (custom format)
export PGSSLMODE=require
pg_restore --clean --if-exists --no-owner --no-acl -d "$DATABASE_URL" \
  prod_components_migrated_20260728.dump
```

Or plain SQL:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f prod_components_migrated_20260728.sql
```

Then deploy the application build that already renders structured layout blocks
(`PAYLOAD_HOME_STRUCTURED_BLOCKS=true` must remain set at runtime).

## Do NOT run

These scripts mutate CMS content and are **not** part of this handoff:

- `pnpm pages:ensure-marketing`
- `pnpm cms:migrate-all-layouts` / `cms:migrate-*-layouts`
- `pnpm cms:convert-html-to-components`
- `pnpm cms:apply-qa-fixes` (unless separately requested for flag-only fixes)

## Smoke checks after restore

- `/` home (structured home blocks)
- `/capability/xops` (approach / metrics / industry cards / FAQ)
- `/technology/aws`
- `/contact`, `/about-us`
- `/services`, `/databricks`
- Admin: open a converted page — layout should show component blocks, not HTML embeds
