# InfoServices CMS — Client Deploy Instructions

**Last updated:** July 2026  
**Repository:** `main` branch  
**Recent fixes:** TypeScript build fix (`cc481b3`), home structured blocks (`4e382e0`), FAQ accordion + layout migration tooling (`c8750b9`)

This document is for the **Trianz / InfoServices ops team** deploying to UAT or production.

---

## Overview

| Step | What | When |
|------|------|------|
| 1 | Database schema + data migrations | **Before** first deploy of layout-migration code (after backup) |
| 2 | Set `PAYLOAD_HOME_STRUCTURED_BLOCKS=true` | Required for home CMS blocks in admin |
| 3 | Redeploy application (Docker / CodePipeline) | Every code release |
| 4 | Verify URLs + CMS | After deploy |

> **Important:** `buildspec.yml` only builds and pushes the Docker image. It does **not** run database migrations. Run Step 1 from a bastion **before** Step 3 on any environment that has not yet applied the June 2026 layout-block schema (`20260701_165100_layout_blocks_june2026`). The sitemap is generated at runtime (not during Docker build), but ISR pages still need a migrated database at runtime.

---

## Prerequisites

- RDS snapshot or `pg_dump` backup **before** running migrations on prod
- Access to run commands on a bastion / build host inside the VPC (can reach private RDS)
- `DATABASE_URL` and secrets from AWS Secrets Manager for the target environment
- Node.js 20+, pnpm 10+, git

---

## Step 1 — Database migrations (UAT first, then prod)

Run from a host that can reach the target RDS. Set `DATABASE_URL` to that environment’s database.

```bash
cd payload-site
git pull origin main
pnpm install
```

### 1a. Backup

```bash
# RDS: create snapshot in AWS Console, OR:
pg_dump "$DATABASE_URL" -Fc -f backup-$(date +%Y%m%d).dump
```

### 1b. Schema (DDL)

```bash
pnpm payload migrate:status
pnpm payload migrate
pnpm cms:sync-migrations
pnpm pages:apply-home-schema
```

`pages:apply-home-schema` creates `home_page_blocks_home_*` tables. It is idempotent (safe to re-run).

### 1c. Data migrations

**Dry-run first:**

```bash
pnpm cms:migrate-all-layouts
pnpm cms:audit-html-embeds
```

**Apply:**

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

### 1d. Restore marketing pages (if industries layout regressed)

```bash
pnpm pages:ensure-marketing
```

---

## Step 2 — Environment variables (before or with redeploy)

Add to **Secrets Manager** (or ECS task environment) for the running application:

| Variable | Value | Required |
|----------|-------|----------|
| `PAYLOAD_HOME_STRUCTURED_BLOCKS` | `true` | Yes — after home migration |
| `PAYLOAD_DATABASE` | `postgres` | Yes |
| `DATABASE_URL` | RDS connection string | Yes |
| `PAYLOAD_SECRET` | (existing secret) | Yes |

Without `PAYLOAD_HOME_STRUCTURED_BLOCKS=true`, the CMS admin will not show structured home block types (`homeHero`, `homeAiSearch`, etc.).

Restart the ECS task / app after updating secrets.

---

## Step 3 — Redeploy application

Recent build fixes on `main`: TypeScript `HtmlEmbedBlock` error (`cc481b3`), sitemap no longer prerendered during Docker build (avoids `pages_blocks_metrics_bar does not exist` when schema lags code).

### Option A — CodePipeline / CodeBuild (standard)

1. Ensure the pipeline pulls from `main` at commit `cc481b3` or newer.
2. Re-run the **CodeBuild** stage (Docker build → ECR push → ECS deploy).
3. Confirm the build completes without TypeScript errors.

### Option B — Manual Docker build

```bash
git clone <repo-url>
cd payload-site
git pull origin main
git log -1 --oneline   # should show cc481b3 or newer

docker build \
  --build-arg PAYLOAD_DATABASE=postgres \
  --build-arg DATABASE_URL="$DATABASE_URL" \
  --build-arg PAYLOAD_SECRET="$PAYLOAD_SECRET" \
  --build-arg NEXT_PUBLIC_SERVER_URL="$NEXT_PUBLIC_SERVER_URL" \
  --build-arg PAYLOAD_PUBLIC_SERVER_URL="$PAYLOAD_PUBLIC_SERVER_URL" \
  --build-arg S3_BUCKET="$S3_BUCKET" \
  --build-arg S3_REGION="$S3_REGION" \
  --build-arg S3_PUBLIC_BASE_URL="$S3_PUBLIC_BASE_URL" \
  --build-arg S3_ACCESS_KEY_ID="$S3_ACCESS_KEY_ID" \
  --build-arg S3_SECRET_ACCESS_KEY="$S3_SECRET_ACCESS_KEY" \
  -t infoservices-cms:latest .
```

Push the image to ECR and update the ECS service as per your existing process.

---

## Step 4 — Verify (after redeploy)

### CLI checks

```bash
pnpm pages:verify-home-layout
# Expected: 9 structured blocks, 0 htmlEmbed on home

pnpm cms:audit-html-embeds
pnpm cms:compare-production --base=https://www.infoservices.com
```

### Frontend spot-check

| URL | Check |
|-----|-------|
| `/` | Hero, AI search strip, Unique IP, partners, industries, testimonials |
| `/capabilities` | Portfolio / landing layout |
| `/capability/ai-and-ml-services` | Metrics bar, approach, FAQ **accordion** (not all Q&A visible) |
| `/technology/aws` | Structured service sections |
| `/industries` | Industry cards (not broken grid) |
| `/about-us`, `/contact` | Page loads (may still use legacy HTML — expected) |

### CMS admin

- **Globals → Home Page → Sections:** should show `homeHero`, `homeAiSearch`, `homeUniqueIp`, etc. (not CKEditor HTML blocks)
- **Pages → capability pages:** structured blocks in layout (metricsBar, approachV2, faq, etc.)

---

## Rollback

### Home page only (revert to legacy HTML embeds)

```bash
pnpm pages:restore-home-legacy --apply
```

Set `PAYLOAD_HOME_STRUCTURED_BLOCKS=false` or remove it, then restart the app.

### Full database rollback

Restore from the RDS snapshot or `pg_dump` taken in Step 1a.

---

## What is migrated vs still HTML

### Migrated to structured CMS blocks

- Home page (9 sections) — after `pages:migrate-home-structured --apply`
- Capability / technology service pages
- FAQ sections (accordion UI matching production)
- Marketing landings: `/technology`, `/product` (industries uses `pages:ensure-marketing` HTML)

### Still HTML embed (acceptable for now)

| Page | Notes |
|------|-------|
| `contact`, `about-us`, `careers`, `blogs` | Editorial — future Lexical pass |
| `services`, `databricks` | Custom parallax — bespoke migration TBD |
| `newsrooms`, `partners`, `privacy-policy` | Low-traffic editorial |

---

## Troubleshooting

| Issue | Action |
|-------|--------|
| Docker build fails on TypeScript | Pull `main` at `cc481b3+`; run `pnpm lint` locally |
| Build fails: `relation "pages_blocks_metrics_bar" does not exist` on `/sitemap.xml` | Pull latest `main` (sitemap is dynamic). **Also run Step 1 migrations** before redeploy so runtime ISR pages work |
| Home CMS shows HTML blocks only | Set `PAYLOAD_HOME_STRUCTURED_BLOCKS=true` and restart app |
| Home layout empty after migrate | Run `pages:restore-home-legacy --apply`, then `pages:apply-home-schema`, then `pages:migrate-home-structured --apply` |
| `relation "home_page_blocks_home_hero" does not exist` | Run `pnpm pages:apply-home-schema` |
| `static generation store missing` during CLI migrate | Safe to ignore — DB writes succeed |
| Industries page lost rich cards | Run `pnpm pages:ensure-marketing` |

---

## Reference

- Detailed migration playbook: [DEPLOY_LAYOUT_MIGRATION.md](./DEPLOY_LAYOUT_MIGRATION.md)
- General migrations: [MIGRATIONS.md](./MIGRATIONS.md)

---

## Suggested deploy order (UAT → prod)

1. Backup database  
2. `git pull origin main`  
3. Run schema + data migrations (**Step 1**)  
4. Set `PAYLOAD_HOME_STRUCTURED_BLOCKS=true` in secrets (**Step 2**)  
5. Re-run CodePipeline / deploy new image (**Step 3**)  
6. Verify (**Step 4**)  
7. Repeat on production after UAT sign-off  

> Do **not** run CodeBuild (Step 3) on an unmigrated database for layout-migration releases. Runtime page rendering still requires `pnpm payload migrate` and related scripts even though the Docker build no longer prerenders `/sitemap.xml`.
