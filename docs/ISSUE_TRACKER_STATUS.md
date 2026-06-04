# Issue Tracker Status

Source: `Infoservices_Issue_Tracker-new design (1).xlsx` (27 rows; same IDs as prior sheet).  
UAT: `https://cms-uat.infoservices.com`

## Fixed in codebase (deploy + run CMS scripts)

| ID | Issue | Status |
|----|--------|--------|
| 2 | Start a Conversation scroll (Detroit) | Fixed — `#contact` + in-page scroll handler |
| 4–6 | Capabilities Services nav / flicker / dead clicks | Fixed — `service-tabs.js` re-init on embed load |
| 7–8 | Case study images (archive + capability cards) | Fixed — asset sync + `resolveCaseStudyCoverUrl` |
| 9 | Home blog Keep Reading 404 + latest posts | Fixed — `withDynamicHomeSections` |
| 10 | Tech Partners Get Started | Fixed — `/technology` |
| 11 | Blog filters (Salesforce, Databricks, GCP, etc.) | Fixed — category filters + aliases + `contains` search |
| 12 | Whitepapers topic filter + images + search | Fixed — topic chips, `legacyImageUrl`, `contains` search on title/excerpt/topic |
| 13 | Footer social buttons | Fixed — real URLs in seed + footer global patch |
| 16 | Careers Apply Now | Fixed — links to `/contact` |
| 17 | Client Impact images | Fixed — dynamic case study cards + asset migration |
| 21 | AWS service blueprint links | Fixed — `View Service Details` uses legacy `link` per service |
| 22 | Footer logo | Fixed — prefers site settings logo when set |
| 23 | Latest Insights layout | Fixed — featured + stacked side cards (6+6 grid, Figma proportions) |
| 24 | Tech partner logos → technology pages | Fixed — wrapped logos with `/technology/*` links |
| 26 | Cloud native industry tabs | Fixed — industry cards as tabs + JS re-wire |
| 27 | Footer column alignment | Improved — `.footer-nav-col` spacing |
| 1 | Detroit/Chennai footer hub links | Fixed — Detroit → `/us/detroit`, Chennai → `/in/chennai` |
| 2 | Chennai page | Exists — `/in/chennai` (no extra Chennai capability/tech subpages in backup) |

## Content parity — needs CMS / stakeholder review

| ID | Issue | Notes |
|----|--------|--------|
| 3 | About Us Company Journey | Refreshed — `pnpm pages:refresh-about` (verify vs Figma on UAT) |
| 14 | XOps vs live site | Content decision — remove or align with production copy |
| 15 | Case study body mismatch | Refreshed — `pnpm import:legacy:casestudies` (incl. test-automation-framework) |
| 18 | About testimonials | Refreshed with about-us layout — verify logos vs live on UAT |
| 20 | ServiceNow page content | Re-import `technology/servicenow` from legacy folder |
| 25 | GCC missing description | Fixed — GCC-specific Our Approach title + lead; `pages:ensure-approach-v2` |

## Detroit URL matrix

See [DETROIT_PAGE_URL_MATRIX.md](./DETROIT_PAGE_URL_MATRIX.md).

## Post-deploy commands

```bash
cd payload-site
pnpm import:legacy:capability-folders
pnpm cms:patch-links
pnpm cms:sync-case-images
pnpm pages:ensure-approach-v2
pnpm pages:ensure-capability-cases
```
