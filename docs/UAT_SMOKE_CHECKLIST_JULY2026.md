# UAT Smoke Checklist — Client Feedback Fixes (July 2026)

After deploying the UAT Client Feedback Fixes code (and optionally running `pnpm cms:fix-mojibake --apply` on the UAT runner), verify these URLs on [cms-uat.infoservices.com](https://cms-uat.infoservices.com/).

**Do not** run `pnpm cms:migrate-all-layouts --apply` on UAT/prod — it is lossy for capability/technology htmlEmbeds.

## Important findings (2026-07-22 audit vs client dump)

The zip’s `dev/` dump is **not identical** to live cms-uat today:

| Source | Industry Focus shape |
|--------|----------------------|
| Live cms-uat / live www | Flat `article.sd-industry-card` htmlEmbed (2×N) — **no blueprint panel** until JS upgrade |
| Zip `dev/` dump (older) | Thin structured `industryFocus` blocks (3 tabs, 2 bullets) |
| Code fix | `service-tabs.js` upgrades article grids → interactive tabs + blueprint; React `IndustryFocus` expands thin CMS tabs to full 6-industry UX |

Draft blog access control is already live on the API (anonymous `status=draft` returns 0). Test with a **currently draft** post in Admin, not an old slug from the July dump (some were published later).

## Pre-deploy DB repair (UAT runner)

```bash
cd payload-site
pnpm cms:fix-mojibake          # dry-run
pnpm cms:fix-mojibake --apply  # rewrite stored mojibake in pages/blogs/footer
# optional equivalent:
# pnpm cms:fix-local-db --apply
pnpm cms:apply-qa-fixes         # industryFocusUseCmsContent on capability/technology/aws
```

## Smoke URLs

| # | URL | Expect |
|---|-----|--------|
| 1 | `/` | Home loads; main content visible; loader clears (tap or auto) |
| 2 | `/capability/cloud-native` | Industry Focus = **clickable tab cards** + blueprint panel (not static 2×2 articles only) |
| 3 | `/capability/xops` | Same industry interaction |
| 4 | `/technology/aws` | Approach section readable; no `â€` / `Â©` / `Â€` mojibake |
| 5 | `/blogs/<published-slug>` | Published post renders |
| 6 | `/blogs/<current-draft-slug>` | **404** when logged out; loads when logged in as admin/editor (CMS preview) |
| 7 | Footer | Copyright shows `©` (not `Â©`) |

## Hard-refresh blank-page check

1. Open `/capability/cloud-native` with DevTools → Network → Disable cache.
2. Hard refresh (Ctrl+Shift+R).
3. Main must not stay blank forever with only the footer visible.

## Pass criteria

- Industry Focus interactive after deploy (tabs change blueprint copy)
- No permanent blank main
- Draft detail 404 for anonymous users
- Mojibake gone from approach titles / footer
