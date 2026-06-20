# Application

The marketing website and CMS for **infoservices.com**.

## Stack

- **Payload CMS 3.82** (admin at `/admin`, GraphQL + REST APIs).
- **Next.js 16** App Router, **React 19**, standalone output. Webpack build (`next build --webpack`).
- **PostgreSQL** (Amazon RDS) via `@payloadcms/db-postgres` in prod; SQLite supported locally
  (`PAYLOAD_DATABASE=sqlite`).
- **S3** for media (`@payloadcms/storage-s3`), served **direct from S3** (public-read), not via CloudFront.
- **Lexical** rich text + a custom **HTML-embed block** (`src/blocks`).
- **pnpm 10.27.0**, Node `>=20.9`.

## Repository structure

```
src/
  app/
    (site)/        public site routes — ISR (revalidate=300), no force-dynamic
    (payload)/     Payload admin UI + /graphql
    api/           contact, case-study, chat, revalidate, preview, seed; robots.txt, llms.txt
  collections/     Users, Media, Pages, BlogPosts, BlogTags, BlogAuthors, CaseStudies, Whitepapers
  globals/         HomePage, SiteSettings, Navigation, Footer  (+ tab/mega-menu field helpers)
  blocks/          Lexical blocks incl. lexicalHtmlEmbedBlock
  components/      React components (site + admin); e.g. HtmlEmbedClient
  fields/ access/ hooks/   reusable Payload field configs, access control, hooks
  lib/             helpers — e.g. publicServerUrl (canonical URL), bodyPageClass
  middleware.ts    Next.js middleware
  migrations/      Payload/Drizzle migrations (+ index.ts)
  seed/            seed content; scripts/ one-off content import/maintenance (run via tsx)
payload.config.ts  Payload config (collections, globals, db adapter, live preview, plugins)
Dockerfile         multi-stage build → Next.js standalone runtime image
buildspec.yml      CodeBuild recipe (build-only)
```

## Key behaviours an agent must respect

- **Rendering model:** nearly all pages are **ISR** (`revalidate=300`). Because of this, `next build`
  prerenders pages and **needs the database reachable at build time** — that's why CI builds run
  inside the VPC.
- **Canonical URL:** `src/lib/publicServerUrl.ts` (`getPublicServerURL()`) derives the public origin
  from env (`SITE_CANONICAL_URL`, then `PAYLOAD_PUBLIC_SERVER_URL` / `NEXT_PUBLIC_SERVER_URL`) — it
  is **env-based, not request-host-based**. Keep dev/prod secrets internally consistent.
- **HTML embeds:** `src/components/HtmlEmbedClient.tsx` injects CMS-authored raw HTML on the
  **client** (`useEffect` → `el.innerHTML = html`), returning an empty `div` with
  `suppressHydrationWarning`. ⚠️ Do **not** convert this to server-side `dangerouslySetInnerHTML` —
  the browser reparents invalid CMS markup during hydration and causes a React #418 hydration
  mismatch (blank page). This was a real production incident; the client-inject form is intentional.
- **Schema changes** require `pnpm generate:types` **and** a migration — see
  [`03-operations.md`](03-operations.md) and [`../docs/MIGRATIONS.md`](../docs/MIGRATIONS.md).

## Environment variables

See [`../.env.example`](../.env.example) for the full, commented list. Highlights:
`PAYLOAD_SECRET`, `PAYLOAD_DATABASE`, `DATABASE_URL`, `SITE_CANONICAL_URL`,
`PAYLOAD_PUBLIC_SERVER_URL`/`NEXT_PUBLIC_SERVER_URL`, `S3_BUCKET`, `S3_REGION`,
`S3_PUBLIC_BASE_URL`, `S3_ACCESS_KEY_ID`/`S3_SECRET_ACCESS_KEY`, `CLOUDFRONT_DISTRIBUTION_ID`,
`REVALIDATE_SECRET`, `LAMBDA_CHAT_URL`, `MARKETING_FORMS_API_BASE`. In dev/prod these come from
**AWS Secrets Manager** (`infoservices/website-cms/{env}/app`), not from a checked-in file.
