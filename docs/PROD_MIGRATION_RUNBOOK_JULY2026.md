# PROD Migration Runbook — July 2026 Release (QA fixes + CKEditor + Layout Blocks)

**Status: 🚫 BLOCKED — DO NOT RUN AGAINST PROD (2026-07-10).**
The 2026-07-09 rehearsal validated the *mechanics* (schema migrations, drift reconcile, script
order — all still correct below) and confirmed collections are preserved (media, users, blogs,
case studies, whitepapers, robots/GTM values intact). **However, UI comparison then a content
audit found the layout-conversion scripts are LOSSY: only ~25% of the original htmlEmbed visible
text (54,331 → 13,977 words across ~60 pages) survives into the structured blocks, and the
original embeds are DELETED.** Worst pages retain 7–11% (e.g. capability/cloud-migration-services
1,067→77 words; the six aws/sdp/* pages each collapse to an identical 63-word template).
Full per-page table: `.rehearsal/content-retention-report.txt`.

**Gate to lift this block:** dev team must fix `migrateCapabilityLayouts` /
`migrateInnerPageLayouts` / `migrateMetricsBarBlocks` (and re-check `migrateMarketingLandings`,
`migrateHomeStructuredLayout`) to preserve full content — then RE-RUN the rehearsal and require
the retention check (original vs migrated visible words per page) to pass before prod.
Lesson encoded: row-level verification is NOT enough; always run the content-retention diff.

**What this release contains** (already live + verified on `cms-uat`):
migrations `20260627_qa_fixes` + `20260629_qa_schema_phase2` + `20260701_layout_blocks`,
CKEditor mainContent field, structured layout blocks (metricsBar/approachV2/caseStudiesRow/
industryFocus/knowledgeHub/capabilityPortfolio/faq), structured home page (9 blocks), blog/page
FAQ accordions, GTM/GA4/SEO fields.

> Account `571166455241` · us-east-1 · profile `infoservices-admin`.
> Prod RDS: `infoservices-website-cms-prod-postgres` (private). Runner: prod EC2
> `i-0d57fe6985bb189bf` (repo at `/var/www/infoservices`, `.env` already points at prod RDS).
> Windows CLI gotchas: set `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` (AWS CLI Unicode crash);
> `MSYS_NO_PATHCONV=1` in git-bash for leading-`/` args; read SSM output via PowerShell to a file.

---

## Facts the rehearsal established (why steps below exist)

1. **Prod HAS the schema drift** — 8 pre-existing `site_settings` columns (`analytics_*`,
   `seo_files_*`) + a `dev`-mode marker in `payload_migrations`. Running `payload migrate`
   without the reconcile in Step 4 **fails** with `column "analytics_enable_gtm" already exists`
   (single transaction — it rolls back, no harm, but blocks everything).
2. `payload migrate` **will show** the interactive "dev mode / data loss" prompt → pipe `yes |`.
3. `pages.main_content` is **null on all 67 prod pages** → the jsonb→varchar cast and the
   CKEditor conversion are both no-ops (rehearsal: "0 migrated, 67 skipped").
4. The migration creates `pages_blocks_industry_focus_tabs` **without `tab_key`**, which the code
   queries → any industryFocus page 500s until the `applyIndustryTabKeyColumn.ts` fix runs (Step 5).
5. Scripts `applyQaRenderingFixes` / `migrateBlogFaqsToLexicalBlock` / layout migrations complete
   their work then **hang** (no `process.exit(0)`) → run under `timeout`; the printed
   "done/Updated" line is the success signal (RC 124 is fine).
6. **DB-first, deploy-second is safe**: old prod code ignores the new tables/columns, and
   `main_content` is null so the type change is invisible. Exception: the 4 converted FAQ blogs
   render without their FAQ section until the new code deploys — keep the window short.
7. Expected apply counts (from rehearsal; large deviation = stop and investigate):
   qa-fixes ≈ 24 industry + 17 approach flags · blog FAQs **4** · metrics-bar **48** ·
   capability-layouts **18** · inner-layouts **35** · marketing-landings 0–1 · page-faqs 1–7 ·
   home-structured **9 blocks** · page htmlEmbeds **204 → ~23** · home htmlEmbeds **4 → 0**.

---

## Step 0 — Freeze + backup

- Announce a **CMS content freeze** on prod admin (edits made after this point survive the schema
  migration but won't have been rehearsed).
- Manual RDS snapshot (the rollback point):
  ```bash
  aws rds create-db-snapshot \
    --db-instance-identifier infoservices-website-cms-prod-postgres \
    --db-snapshot-identifier prod-pre-july2026-$(date +%Y%m%d-%H%M)
  # wait for Status=available before Step 4
  ```
- Optional belt-and-braces: `pg_dump -Fc` from the prod EC2 (strip `?uselibpqcompat` from
  DATABASE_URL; `PGSSLMODE=require`).

## Step 1 — Prod secret + task definition (new env var)

The release requires `PAYLOAD_HOME_STRUCTURED_BLOCKS=true` at **runtime** (not build).
The ECS deploy action copies the service's *current* task def, so wire it once manually:

1. Add `"PAYLOAD_HOME_STRUCTURED_BLOCKS": "true"` to secret `infoservices/website-cms/prod/app`
   (PowerShell: write the JSON **without BOM** — `UTF8Encoding($false)` — or jq breaks in builds).
2. Register a new task-def revision for family `infoservices-website-cms-prod` adding to
   `containerDefinitions[0].secrets`:
   `{"name":"PAYLOAD_HOME_STRUCTURED_BLOCKS","valueFrom":"<prod-secret-ARN>:PAYLOAD_HOME_STRUCTURED_BLOCKS::"}`
   (full ARN incl. the `-XxzDIl` suffix).
3. `aws ecs update-service --cluster infoservices-website-cms-prod --service
   infoservices-website-cms-prod-svc --task-definition <family>:<new-rev>` — zero-downtime,
   same image; future pipeline deploys inherit it.

## Step 2 — Prepare the runner (prod EC2)

```bash
# via SSM on i-0d57fe6985bb189bf, as the repo-owning user
cd /var/www/infoservices
git fetch origin && git checkout -f main && git reset --hard origin/main
pnpm install --frozen-lockfile         # brings CKEditor deps + pg + @payloadcms/drizzle
pnpm payload migrate:status            # expect exactly 3 pending
```
Load env for every script step with the **robust loader** (plain `set -a; . ./.env` silently
drops DATABASE_URL on this file):
```bash
while IFS= read -r line; do case "$line" in ''|\#*) continue;; esac
  key=${line%%=*}; val=${line#*=}; val=${val#\"}; val=${val%\"}; val=${val#\'}; val=${val%\'}
  export "$key=$val"; done < .env
export NODE_ENV=production
```

## Step 3 — Drift reconcile part 1: back up + drop the 8 columns

```bash
# psql: strip URL query, use PGSSLMODE=require
DB=$(grep -E '^DATABASE_URL=' .env | head -1 | cut -d= -f2- | sed -E "s/^[\"']//;s/[\"']$//;s/[?].*$//")
export PGSSLMODE=require
psql "$DB" -c "DROP TABLE IF EXISTS _ss_drift_backup;
CREATE TABLE _ss_drift_backup AS SELECT id, analytics_enable_gtm, analytics_gtm_container_id,
 analytics_enable_ga4, analytics_ga4_measurement_id, analytics_google_site_verification,
 seo_files_sitemap_enabled, seo_files_robots_txt, seo_files_llms_txt FROM site_settings;"
# verify: SELECT length(seo_files_robots_txt) FROM _ss_drift_backup;  -- expect 605
psql "$DB" -c "ALTER TABLE site_settings
 DROP COLUMN IF EXISTS analytics_enable_gtm, DROP COLUMN IF EXISTS analytics_gtm_container_id,
 DROP COLUMN IF EXISTS analytics_enable_ga4, DROP COLUMN IF EXISTS analytics_ga4_measurement_id,
 DROP COLUMN IF EXISTS analytics_google_site_verification, DROP COLUMN IF EXISTS seo_files_sitemap_enabled,
 DROP COLUMN IF EXISTS seo_files_robots_txt, DROP COLUMN IF EXISTS seo_files_llms_txt;"
```

## Step 4 — Run the migrations

```bash
yes | pnpm payload migrate        # applies all 3; rehearsal timings: 17ms/7ms/128ms
pnpm payload migrate:status       # all 5 rows must show Ran=Yes
```
If it errors on any OTHER "already exists": **stop**, restore snapshot, investigate — that's
drift the rehearsal didn't see.

## Step 5 — Drift reconcile part 2 + schema fixes

```bash
psql "$DB" -c "UPDATE site_settings s SET
 analytics_enable_gtm=b.analytics_enable_gtm, analytics_gtm_container_id=b.analytics_gtm_container_id,
 analytics_enable_ga4=b.analytics_enable_ga4, analytics_ga4_measurement_id=b.analytics_ga4_measurement_id,
 analytics_google_site_verification=b.analytics_google_site_verification,
 seo_files_sitemap_enabled=b.seo_files_sitemap_enabled, seo_files_robots_txt=b.seo_files_robots_txt,
 seo_files_llms_txt=b.seo_files_llms_txt FROM _ss_drift_backup b WHERE s.id=b.id;"
# verify robots length is 605 again, then:
psql "$DB" -c "DROP TABLE _ss_drift_backup;"

timeout 120 pnpm exec tsx src/scripts/applyIndustryTabKeyColumn.ts   # tab_key on 2 tables
timeout 120 pnpm pages:apply-home-schema                             # creates 18 home_page_blocks_home_* tables
# verify: SELECT count(*) FROM information_schema.tables WHERE table_name LIKE 'home_page_blocks_home_%';  -- 18
```

## Step 6 — Content scripts (dry-run → apply, individually — NOT via cms:migrate-all-layouts)

The orchestrator's piped output silently drops early steps' logs; run each step alone under
`timeout`, check the count against the expected value, then apply. Order matters.

| # | Dry-run | Apply | Expect |
|---|---|---|---|
| 1 | — | `timeout 180 pnpm exec tsx src/scripts/ensureMarketingPagesAndLinks.ts` | "Ensured … pages, and footer links" |
| 2 | — | `timeout 240 pnpm exec tsx src/scripts/applyQaRenderingFixes.ts` | ~24 industry + ~17 approach flags |
| 3 | `…migrateBlogFaqsToLexicalBlock.ts` | same `--apply` | **4** of ~182 |
| 4 | `pnpm cms:migrate-metrics-bar` | `--apply` | **48** pages |
| 5 | `pnpm cms:migrate-capability-layouts` | `--apply` | **18** pages |
| 6 | `pnpm cms:migrate-inner-layouts` | `--apply` | **35** pages |
| 7 | `pnpm cms:migrate-marketing-landings` | `--apply` | 0–1 |
| 8 | `pnpm cms:migrate-page-faqs` | `--apply` | 1–7 |
| 9 | `pnpm pages:migrate-home-structured` | `--apply` | "Migrated homePage to **9** structured block(s)" |

Then verify:
```bash
timeout 120 pnpm pages:verify-home-layout    # "Home layout blocks: 9 / htmlEmbed count: 0"
timeout 120 pnpm cms:audit-html-embeds       # ~23 embeds remain, only on about-us/contact/careers/etc.
```
Ignore `[revalidate] ... static generation store missing` lines (harmless outside Next) and
RC=124 after the success line (the no-exit hang).

## Step 7 — Deploy the code

```bash
git checkout production && git merge main && git push origin production
# CodePipeline console → infoservices-website-cms-prod → APPROVE the manual gate
```
Sanity: the prod pipeline's V2 trigger is `production` (verified — only dev had the trigger bug).

## Step 8 — CloudFront invalidation

After the ECS rolling deploy completes:
```bash
aws cloudfront create-invalidation --distribution-id E2RNMUEYF4Q773 --paths "/*"
```

## Step 9 — Verify (www.infoservices.com)

Routes → all 200: `/`, `/capabilities`, `/blogs`, `/case-studies`, `/in/chennai`, `/us/detroit`,
`/technology/gcp`, `/technology/snowflake`, `/capability/ai-and-ml-services`, `/admin`,
`/sitemap.xml`, `/contact`. (`/services` 404 is **intentional** — retired route.)
Content: home shows hero/AI-search/Unique-IP sections; capability pages show metrics bar +
FAQ **accordion**; a converted blog (`claude-4-in-amazon-bedrock`) shows its FAQ accordion;
`robots.txt` = **Allow** (prod stays indexable — never copy dev's Disallow rule);
`sitemap.xml` includes `/blogs/author/*` + `/blogs/tag/*`.
Admin: Pages → CKEditor renders + saves; Home Page global shows the 9 `home*` block types;
no hydration errors in console. Then lift the content freeze.

## Rollback

- **Home page only:** `pnpm pages:restore-home-legacy --apply` (+ set the env flag false, redeploy).
- **App only:** re-point the ECS service at the previous task-def revision / previous image.
- **Full:** restore the Step-0 RDS snapshot (rename-swap or repoint DATABASE_URL), redeploy the
  previous image, invalidate `/*`. The old prod EC2 + `prod-ec2-origin` CloudFront fallback also
  still exist for a stack-level bypass.

## Cleanup (after a stable soak)

Drop the local rehearsal artifacts (`.rehearsal/`, the `rehearsal-pg` container) and revisit the
long-deferred legacy cleanup (old EC2s etc. — apex redirect still pins the prod EC2 until GoDaddy).
