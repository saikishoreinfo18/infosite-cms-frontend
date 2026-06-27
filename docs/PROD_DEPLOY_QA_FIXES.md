# Production deploy — QA fixes (June 2026)

Run all commands from `payload-site/` on your **local Windows machine** unless noted as **on server**.

Prerequisites:

- Node 20+, pnpm, local `.env` with `PAYLOAD_DATABASE=postgres` and `DATABASE_URL`
- PuTTY (`plink` / `pscp`) if using password SSH: `$env:INFOSERVICES_SSH_PASSWORD`
- Server app path: `/var/www/infoservices`, user: `infoservices`
- Server `.env` must use Postgres (`PAYLOAD_DATABASE=postgres`, valid `DATABASE_URL`)

---

## Phase 1 — Local pre-flight

```powershell
cd d:\xampp\htdocs\kinfo2\payload-site
```

```bash
pnpm lint
pnpm run build
pnpm run db:verify
```

Apply CMS content fixes **locally** (updates your local Postgres):

```bash
pnpm cms:apply-audit-fixes
pnpm cms:apply-qa-fixes
pnpm pages:ensure-marketing
pnpm cms:migrate-blog-faqs          # dry run — review output
pnpm cms:migrate-blog-faqs --apply  # converts legacy FAQ HTML → Lexical FAQ block
```

Optional — re-import capability folder HTML (preserves certificate/partner blocks):

```bash
pnpm import:legacy:capability-folders
```

---

## Phase 2 — Deploy code + database

### Option A — Full one-shot (recommended for cutover)

```powershell
$env:INFOSERVICES_SSH_PASSWORD = 'your-password'
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-prod-postgres.ps1 `
  -RemoteHost "168.144.95.99"
Remove-Item Env:INFOSERVICES_SSH_PASSWORD -ErrorAction SilentlyContinue
```

This runs: lint/build → code deploy → local DB verify → Postgres push (prod backup first) → `pnpm payload migrate` on server → smoke tests.

### Option B — Code only (DB already correct)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-local-to-server.ps1 `
  -RemoteHost "168.144.95.99"
```

Then on server (SSH as root):

```bash
sudo -u infoservices bash -lc 'cd /var/www/infoservices && set -a && . ./.env && set +a && pnpm payload migrate'
sudo systemctl restart pm2-infoservices
```

---

## Phase 3 — Remote CMS ensure (runs against **server** DB)

After code is live, run content scripts on the server:

```powershell
$env:INFOSERVICES_SSH_PASSWORD = 'your-password'
powershell -ExecutionPolicy Bypass -File .\scripts\remote-ensure-cms-content.ps1 `
  -RemoteHost "168.144.95.99"
Remove-Item Env:INFOSERVICES_SSH_PASSWORD -ErrorAction SilentlyContinue
```

This executes on the server:

| Script | Purpose |
|--------|---------|
| `ensureAiMlServicesV2Page.ts` | AI/ML services v2 page |
| `ensureMarketingPagesAndLinks.ts` | Contact, footer, nav, `/capabilities` |
| `refreshAboutUsPage.ts` | About page sections |
| `applyExcelAuditFixes.ts` | Excel audit CMS flags |
| `fixCaseStudyLegacyContent.ts` | Case study content cleanup |
| `syncBlogParityFromExcel.ts` | Blog parity |
| `syncLegacyRedirects.ts` | Redirect rules |
| `refreshCareersPage.ts` | Careers page |
| `refreshIpPages.ts` | IP pages |
| `applyQaRenderingFixes.ts` | Location industry CMS mode + metrics HTML |
| `migrateBlogFaqsToLexicalBlock.ts --apply` | FAQ accordion blocks |

Then restarts `pm2-infoservices`.

---

## Phase 4 — Clear CDN / frontend cache

In **Payload admin** on production:

1. Log in → **Globals** or site settings → **Clear Site Cache** (if available)
2. Or trigger revalidation by saving any global (Footer) once

CloudFront invalidation runs automatically on publish hooks; for a full flush after bulk migrations, invalidate paths:

- `/`
- `/capabilities`
- `/blogs/*`
- `/case-studies/*`
- `/in/chennai`
- `/us/detroit`

---

## Phase 5 — Production verification checklist

Open these URLs on **https://www.infoservices.com** (or your prod domain):

| URL | Check |
|-----|-------|
| `/` | Homepage loads; RESOURCES cards show latest content |
| `/capabilities` | Portfolio grid; page exists in admin |
| `/technology/servicenow` | Partner/cert logo row visible |
| `/technology/snowflake` | Metric labels render (not blank) |
| `/in/chennai` | Industry section matches CMS HTML (not auto-generated tabs) |
| `/us/detroit` | Same as Chennai for industry block |
| `/blogs/<any-recent-slug>` | Tables have borders; FAQ accordion works |
| `/case-studies/<slug-with-images>` | Rich content images render |
| `/contact` | Footer GET IN TOUCH from CMS |
| `/sitemap.xml` | Includes authors, tags; excludes noIndex pages |

Admin checks:

- **Pages** → search `capabilities` — page editable
- **Pages** → Chennai / Detroit → Dynamic sections → **Use CMS industry HTML** enabled
- **Blog post** with FAQ → Lexical **FAQ section** block (not raw HTML accordion)

---

## Phase 6 — Rollback (if needed)

1. Server Postgres backup is created automatically by `sync-postgres-content.ps1` before push — locate timestamped dump on server
2. Restore that dump with `psql` / `pg_restore`
3. Redeploy previous git commit via `deploy-local-to-server.ps1`
4. `systemctl restart pm2-infoservices`

---

## Quick command reference

```bash
# Local
pnpm dev
pnpm cms:apply-audit-fixes
pnpm cms:apply-qa-fixes
pnpm cms:migrate-blog-faqs --apply
pnpm pages:ensure-marketing
pnpm generate:types
pnpm lint

# Remote (from payload-site/)
.\scripts\remote-ensure-cms-content.ps1 -RemoteHost "168.144.95.99"
.\scripts\deploy-prod-postgres.ps1 -RemoteHost "168.144.95.99"
```

See also: [scripts/DEPLOY_SYNC_USAGE.md](../scripts/DEPLOY_SYNC_USAGE.md)
