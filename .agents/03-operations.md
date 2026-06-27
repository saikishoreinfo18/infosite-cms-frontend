# Operations

How to do the common things. Respect [`04-permissions.md`](04-permissions.md) for anything that
touches AWS, secrets, or the database.

## Deploy

Branch model: `sandbox` → dev (auto), `main` → integration (no deploy), `production` → prod (manual
gate). Promotion flow: feature → sandbox → main → production.

```bash
# dev — auto build + rolling deploy to cms-uat
git checkout sandbox && git merge main && git push origin sandbox

# integrate to main — no deploy
git checkout main && git merge sandbox && git push origin main

# prod — then approve the gate in the CodePipeline console
git checkout production && git merge main && git push origin production
```

Both pipelines: Source (CodeConnection) → CodeBuild (`buildspec.yml`, in-VPC) → ECR → ECS rolling
deploy. **The build is build-only — it never runs migrations.** Rolling deploys are zero-downtime:
ECS keeps old tasks until new ones pass health checks.

## Verify a deploy

```bash
# dev
curl -s -o /dev/null -w "%{http_code}\n" https://cms-uat.infoservices.com/
# prod
for p in / /blogs /case-studies /admin; do
  curl -s -o /dev/null -w "%{http_code}  $p\n" https://www.infoservices.com$p
done
```
Check key routes return 200 and that media loads. For prod, also confirm `robots.txt` is
`Allow: /` (indexable); for dev it must be `Disallow: /` (no-indexed).

## Rollback

- **App:** redeploy the previous image / point the ECS service at the previous task-def revision.
  Rolling update means no downtime.
- **Prod stack-level:** prod `www` is fronted by CloudFront `E2RNMUEYF4Q773`; the origin can be
  re-pointed if the Fargate stack must be bypassed, then invalidate `/*`.

## Database migrations

**Never run by the pipeline.** Create on schema change, run manually and deliberately. Full guide:
[`../docs/MIGRATIONS.md`](../docs/MIGRATIONS.md).

```bash
pnpm generate:types                          # after any field change
pnpm payload migrate:create <description>    # generate migration; review the SQL
pnpm payload migrate:status                  # what's pending
pnpm payload migrate                         # apply (against the target DATABASE_URL; back up prod first)
```

## CMS content / media

- Authoring happens in `/admin`. Content lives in RDS; media in the env's S3 bucket (public-read,
  served direct — not via CloudFront).
- One-off content import/maintenance scripts live in `src/scripts/` and `scripts/` and run via the
  `pnpm` aliases in `package.json` (e.g. `pnpm import:legacy:all`, `pnpm cms:*`). These act on the
  database — treat them with the same care as a migration.

## Local development

```bash
cp .env.example .env     # fill values; SQLite is fine for quick local work
pnpm install
pnpm dev                 # http://localhost:3000, admin at /admin
pnpm lint                # tsc --noEmit
```

## Gotchas

See [`02-infrastructure.md`](02-infrastructure.md) for the build/CI/NAT gotcha list. The most
common foot-guns: wrong CodeBuild image, corepack pnpm in CI, BOM in a Secrets Manager edit,
container name not `web`, and git-bash mangling leading-`/` arguments on Windows.
