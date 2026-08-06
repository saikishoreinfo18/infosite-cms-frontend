# InfoServices Website — Payload CMS + Next.js

The marketing website and CMS for **infoservices.com**, built on **Payload CMS 3** and
**Next.js 16 (App Router)**. Content is authored in the Payload admin, stored in **PostgreSQL
(RDS)**, with media on **S3**. The site runs on **AWS ECS Fargate** behind an **ALB** and
**CloudFront**, deployed by a **CodePipeline** CI/CD pipeline.

> **New here?** Read this file for the overview, then:
> - [`docs/INFRASTRUCTURE.md`](docs/INFRASTRUCTURE.md) — full dev + prod AWS architecture and resource IDs
> - [`docs/MIGRATIONS.md`](docs/MIGRATIONS.md) — how to create & run database migrations safely
> - [`.agents/`](.agents/) — machine-readable context for AI coding agents (Claude, Codex, etc.)

---

## Tech stack

| Layer | Choice |
|-------|--------|
| CMS | Payload CMS `3.82` |
| Framework | Next.js `16` (App Router, standalone output), React `19` |
| Database | PostgreSQL (Amazon RDS) via `@payloadcms/db-postgres` |
| Media storage | Amazon S3 (`@payloadcms/storage-s3`), served direct from S3 (public-read) |
| Rich text | Lexical (`@payloadcms/richtext-lexical`) + a custom HTML-embed block |
| Runtime | Docker image on ECS Fargate, behind ALB + CloudFront |
| CI/CD | GitHub → CodeConnection → CodeBuild (in-VPC) → ECS rolling deploy |
| Package manager | pnpm `10.27.0` (Node `>=20.9`) |

Local development can also use **SQLite** (`PAYLOAD_DATABASE=sqlite`); production is always Postgres.

## Application layout

```
src/
  app/
    (site)/        Next.js public site routes (ISR, revalidate=300)
    (payload)/     Payload admin + GraphQL
    api/           contact, case-study, chat, revalidate, preview, seed, robots, llms.txt
  collections/     Users, Media, Pages, BlogPosts, BlogTags, BlogAuthors, CaseStudies, Whitepapers
  globals/         HomePage, SiteSettings, Navigation, Footer
  blocks/          Lexical blocks (incl. HTML embed)
  components/      React components (site + admin)
  lib/             helpers (e.g. publicServerUrl, body classes)
  migrations/      Payload/Drizzle SQL migrations (see docs/MIGRATIONS.md)
  seed/            seed content for globals/collections
  scripts/         one-off content import/maintenance scripts (run with tsx)
```

Public routes: `/`, `/[...slug]`, `/services`, `/case-studies`, `/blogs`, `/whitepapers`,
`/capabilities`, admin at `/admin`.

---

## Architecture

Two environments, same blueprint. **DEV** (`sandbox` branch) serves `cms-uat.infoservices.com`
directly off the ALB, is no-indexed, and auto-deploys. **PROD** (`production` branch) serves
`www.infoservices.com` through CloudFront and requires a manual approval before each deploy. Both
run the app on ECS Fargate in private subnets, with RDS PostgreSQL and S3 media, built by an in-VPC
CodeBuild pipeline. Full details in [`docs/INFRASTRUCTURE.md`](docs/INFRASTRUCTURE.md).

### Dev

![Dev architecture](docs/diagrams/dev-architecture.webp)

### Prod

![Prod architecture](docs/diagrams/prod-architecture.webp)

## Local development

### Frontend-Only Setup (SQLite Quick Start)
If you only need to work on the frontend UI and don't want to install PostgreSQL, use this flow:

1. **Prerequisites:** Node `>=20.9`, `pnpm@10.27.0` (`corepack enable` or `npm i -g pnpm@10.27.0`).
2. Copy the environment file: `cp .env.example .env`
3. Edit `.env` and make sure these two lines are set for SQLite:
   ```env
   PAYLOAD_DATABASE=sqlite
   DATABASE_URL=file:./payload.db
   ```
4. Install dependencies and start the app:
   ```bash
   pnpm install
   pnpm dev
   ```
   *(Wait a few seconds for Next.js and Payload to initialize the local database file `payload.db`)*
5. Stop the dev server (`Ctrl+C`), then seed the dummy data so you aren't looking at a blank site:
   ```bash
   pnpm seed:legacy
   ```
6. Restart `pnpm dev` and you're good to go!

### Standard Setup (PostgreSQL for Prod Parity)
1. **Prerequisites:** Node `>=20.9`, `pnpm@10.27.0`, and a local PostgreSQL server.
2. Copy env: `cp .env.example .env` and configure `DATABASE_URL` with your local Postgres string.
3. Ensure `PAYLOAD_DATABASE=postgres` is set.
4. Install and run:

   ```bash
   pnpm install
   pnpm dev            # http://localhost:3000  (admin at /admin)
   ```

Useful commands:

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build (`next build --webpack`) — needs DB reachable (ISR prerender) |
| `pnpm start` | Run the production build locally |
| `pnpm lint` | Typecheck (`tsc --noEmit`) |
| `pnpm generate:types` | Regenerate `payload-types.ts` from collections/globals |
| `pnpm payload` | Payload CLI (e.g. `pnpm payload migrate:create`) |
| `pnpm seed:legacy` | Seed/update globals and default content |

> **Schema changed?** Whenever you change a collection/global field, generate types
> (`pnpm generate:types`) **and** create a migration (`pnpm payload migrate:create`). See
> [`docs/MIGRATIONS.md`](docs/MIGRATIONS.md). Deploys never run migrations automatically.

---

## Environments & deployment

Three branches. **`sandbox` and `production` deploy; `main` does not.**

| Branch | Role | Environment | Pipeline |
|--------|------|-------------|----------|
| `sandbox` | dev / testing | `cms-uat.infoservices.com` (no-indexed) | auto-deploy |
| `main` | integration / source of truth | — | **none** (no deploy) |
| `production` | release | `www.infoservices.com` | **manual approval** before deploy |

`main` is a non-deploying aggregator: it holds the stable, integrated history but is not wired to any
pipeline. Promotion flow:

```
feature → sandbox  (auto-deploys to cms-uat — test here)
        → main     (merge; integrate; no deploy)
        → production (release to www — manual approval)
```

Deploy mechanics for `sandbox`/`production`: **GitHub push → CodeConnection (Source) → CodeBuild
builds the Docker image in-VPC (so `next build` can reach RDS for ISR) → push to ECR → ECS rolling
deploy (zero downtime)**. Prod adds a manual approval step between build and deploy.

```bash
# Test on dev
git checkout sandbox && git merge main && git push origin sandbox

# Integrate to main (no deploy)
git checkout main && git merge sandbox && git push origin main

# Release to prod (then approve the pipeline in the CodePipeline console)
git checkout production && git merge main && git push origin production
```

Rolling deploys mean no downtime; if a prod deploy misbehaves, ECS keeps the previous tasks until
the new ones are healthy. See [`docs/INFRASTRUCTURE.md`](docs/INFRASTRUCTURE.md) for resource names,
rollback steps, and the build/runtime config (`Dockerfile`, `buildspec.yml`).

### Build / runtime config

- [`Dockerfile`](Dockerfile) — multi-stage build, Next.js standalone output, non-root runtime.
- [`buildspec.yml`](buildspec.yml) — CodeBuild recipe. **Build-only — never runs migrations.**
- Secrets (DB URL, `PAYLOAD_SECRET`, S3 creds, canonical URL) come from **AWS Secrets Manager**,
  injected at build time (CodeBuild) and runtime (ECS task definition). See `.env.example` for the
  full list of variables.

---

## Other docs

- [`docs/INFRASTRUCTURE.md`](docs/INFRASTRUCTURE.md) — AWS architecture, dev + prod resource IDs, rollback.
- [`docs/MIGRATIONS.md`](docs/MIGRATIONS.md) — database migration workflow.
- [`docs/S3_MEDIA_SETUP.md`](docs/S3_MEDIA_SETUP.md) — media storage configuration.
- [`docs/cms-getting-started.md`](docs/cms-getting-started.md) — authoring in the CMS.
- [`.agents/`](.agents/) — context pack for AI coding agents; keep it current (see `.agents/README.md`).
