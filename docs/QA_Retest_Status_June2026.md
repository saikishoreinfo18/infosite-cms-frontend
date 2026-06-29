# QA Retest Status Matrix (June 2026)

**Test URL:** https://cms-uat.infoservices.com (sandbox) — not www.infoservices.com until prod deploy.

| # | Issue | QA mark | UAT status | Prod (www) | Action |
|---|-------|---------|------------|------------|--------|
| 3 | Hero eyebrow | fixed | PASS | — | Close |
| 4 | Snowflake metrics | fixed | PASS | — | Close |
| 5–6 | Partner / logo grid | need check | PASS ServiceNow | static home partners | Home partner row: use CMS Unique IP / logoGrid |
| 7 | Capabilities CMS editable | not fixed | Partial | — | Portfolio auto/manual mode added; approach/industry flags |
| 8 | Footer GET IN TOUCH | fixed | PASS | — | Close |
| 9 | Homepage latest posts | not fixed | **PASS** | FAIL (not deployed) | Close on UAT; prod needs deploy |
| 10 | Industry Chennai/Detroit/gcc | not fixed | PASS Chennai | — | Run `cms:apply-qa-fixes` for capability/* |
| 11–12 | Section CTAs / blueprint | fixed | PASS | — | Close |
| 13 | Knowledge hub tags | not fixed | Fixed empty-state | — | Assign tags on page + posts |
| 14 | Capabilities in admin | fixed | PASS | — | Close |
| 15 | Blog table borders | not up to mark | Partial | — | CSS in globals.css; retest specific URL |
| 16 | Blog typography | fixed | PASS | — | Close |
| 17 | FAQ Lexical block | not fixed | Partial (frontend OK) | — | Run `cms:migrate-blog-faqs --apply` + `cms:migrate-page-faqs --apply` on UAT |
| 18 | Blog cache | not fixed | not measured | — | revalidate=60 on UAT |
| 19–20 | Case study rich content / PDF | not fixed | Partial | — | PDF field added; upload in admin |
| 21–22 | Sitemap authors/tags | not fixed | **PASS** UAT | FAIL prod | Close UAT; prod deploy |

## Docx items (Leela)

| Item | Status after this release |
|------|---------------------------|
| Capabilities content wrong in CMS | `approachUseCmsContent` + `industryFocusUseCmsContent` on capability pages |
| FAQ not editable on capability pages | `cms:migrate-page-faqs --apply` |
| Our Approach not editable | Same flags + approach v2 JS scroll fixes |
| Last approach tab empty | Fixed `indexFromScroll` + rail scroll |
| Unique IP not editable | Home global tab **Unique IP & Accelerators** |
| Case study PDF | `pdf` upload on case studies |
| About Us cards/logos/leaders | Planned — use `pages:refresh-about` until structured fields ship |

## Post-deploy on UAT

```bash
pnpm payload migrate
pnpm cms:apply-qa-fixes
pnpm cms:migrate-blog-faqs --apply
pnpm cms:migrate-page-faqs --apply
```

Or from Windows: `scripts/remote-ensure-cms-content-uat.ps1`
