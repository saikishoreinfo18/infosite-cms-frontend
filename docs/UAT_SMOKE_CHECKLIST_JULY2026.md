# UAT Smoke Checklist — Client Feedback Fixes (July 2026)

After deploying the UAT Client Feedback Fixes code (and optionally running `pnpm cms:fix-mojibake --apply` on the UAT runner), verify these URLs on [cms-uat.infoservices.com](https://cms-uat.infoservices.com/).

**Do not** run `pnpm cms:migrate-all-layouts --apply` on UAT/prod — it is lossy for capability/technology htmlEmbeds.

## Pre-deploy DB repair (UAT runner)

```bash
cd payload-site
pnpm cms:fix-mojibake          # dry-run
pnpm cms:fix-mojibake --apply  # rewrite stored mojibake in pages/blogs/footer
pnpm cms:apply-qa-fixes         # ensure industryFocusUseCmsContent on capability/technology/aws
```

## Smoke URLs

| # | URL | Expect |
|---|-----|--------|
| 1 | `/` | Home loads; main content visible within ~1s (no permanent blank); loader clears |
| 2 | `/capability/cloud-native` | Industry Focus interactive tabs + blueprint panel (not a flat non-interactive 2×2); Explore CTA text not overlapping |
| 3 | `/capability/xops` | Same industry interaction + content visible |
| 4 | `/technology/aws` | Approach section readable; no `â€` / `Â©` / `Â€` mojibake in titles |
| 5 | `/blogs/<published-slug>` | Published post renders normally |
| 6 | `/blogs/<draft-slug>` | **404** for anonymous visitors (drafts must not open publicly) |
| 7 | Footer on any page | Copyright shows `©` (not `Â©`) |

## Hard-refresh blank-page check

1. Open `/capability/cloud-native` with DevTools → Network → Disable cache.
2. Hard refresh (Ctrl+Shift+R).
3. Main content must become visible even if the loader is slow; it must **never** stay blank indefinitely with only the footer showing.

## Pass criteria

- No permanent `opacity: 0` main content
- Draft blog detail routes return 404 publicly
- Mojibake gone from AWS approach titles and footer copyright
- Cloud-native Industry Focus matches prod-style tab interaction
