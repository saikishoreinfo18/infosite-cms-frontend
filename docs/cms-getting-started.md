# Kinfo2 CMS Getting Started

This guide explains how to run and use the Payload CMS + Next.js app in `payload-site`.

## 1) Prerequisites

- Node.js `22.x` (confirmed working on this machine: `v22.22.2`)
- npm or pnpm (confirmed: `pnpm 10.27.0`)
- Project path: `d:\xampp\htdocs\kinfo2\payload-site`

## 2) Environment setup

1. Copy env file:

```bash
copy .env.example .env
```

2. Review these important variables in `.env`:

- `PAYLOAD_SECRET` - required secret for Payload auth/session
- `PAYLOAD_DATABASE` - `postgres` (recommended) or `sqlite` (legacy)
- `DATABASE_URL` - Postgres connection string or `file:./payload.db` for SQLite
- `SEED_SECRET` - used by `/api/seed`

## 3) Install and run

From `payload-site`:

```bash
npm install
npm run dev
```

If you prefer pnpm:

```bash
pnpm install
pnpm dev
```

## 4) Local access links

Primary local URL:

- Site: `http://localhost:3000`

Verified frontend routes:

- Home: `http://localhost:3000/`
- Blogs: `http://localhost:3000/blogs`
- Case studies: `http://localhost:3000/case-studies`
- Whitepapers: `http://localhost:3000/whitepapers`
- Services: `http://localhost:3000/services`
- Databricks page: `http://localhost:3000/databricks`
- Who We Are page: `http://localhost:3000/who-we-are`

Payload/CMS routes:

- Admin entry: `http://localhost:3000/admin`
- Admin login redirect: `http://localhost:3000/admin/login`
- Create first user route: `http://localhost:3000/admin/create-first-user`
- Seed endpoint: `http://localhost:3000/api/seed?secret=dev-payload-secret-change-me`
- REST example: `http://localhost:3000/api/users`
- GraphQL playground: `http://localhost:3000/graphql-playground`

## 5) Admin onboarding flow

1. Open `http://localhost:3000/admin`.
2. If no users exist yet, Payload redirects to create-first-user flow.
3. Create your first admin user.
4. Sign in and manage collections/globals from the admin UI.

## 6) Content model in this project

Collections:

- `users`
- `media`
- `pages`
- `services`
- `blogPosts`
- `caseStudies`
- `whitepapers`

Globals:

- `siteSettings`
- `navigation`
- `footer`
- `homePage`

## 7) Frontend route mapping

- Dynamic marketing pages: `/[slug]` (from `pages` collection)
- Service list/detail: `/services`, `/services/[slug]`
- Blog list/detail: `/blogs`, `/blogs/[slug]`
- Case study list/detail: `/case-studies`, `/case-studies/[slug]`
- Whitepaper list/detail: `/whitepapers`, `/whitepapers/[slug]`

## 8) Seeding content

Current seed route:

- `GET /api/seed?secret=<SEED_SECRET>`

Example:

```bash
curl "http://localhost:3000/api/seed?secret=dev-payload-secret-change-me"
```

Expected response:

```json
{"ok":true}
```

## 9) Useful commands

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run generate:types
npm run payload -- info
```

## 10) Troubleshooting

### A) Port already in use

- Stop old Next processes:

```bash
taskkill /PID <pid> /F
```

- Or restart dev server after stopping existing `next dev`.

### B) Admin route errors

- Confirm these files exist:
  - `src/app/(payload)/admin/[[...segments]]/page.tsx`
  - `src/app/(payload)/admin/[[...segments]]/not-found.tsx`
  - `src/app/(payload)/api/[...slug]/route.ts`
  - `src/app/(payload)/graphql/route.ts`
  - `src/app/(payload)/graphql-playground/route.ts`
- Confirm import map exists at:
  - `src/app/(payload)/admin/importMap.js`
- Restart dev server after config or route changes.

### C) DB schema/local DB reset (SQLite)

If local schema gets stuck, stop Node processes and delete:

- `payload.db`
- `payload.db-wal`
- `payload.db-shm`

Then start dev server and seed again.

## 11) Recommended next steps

- Create first admin user and verify collection CRUD in admin.
- Replace `dev-payload-secret-change-me` with a secure `SEED_SECRET`.
- Add production-ready `PAYLOAD_SECRET`, database, and object storage values.
- Lock down public API access rules as needed before production.

