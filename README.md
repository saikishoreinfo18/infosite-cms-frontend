# Payload Site Migration

This folder contains the new Payload CMS + Next.js application that replaces the legacy PHP/XAMPP website in `d:\\xampp\\htdocs\\kinfo2`.

## What is included
- Payload config with PostgreSQL and optional S3 storage
- Core collections:
  - `users`
  - `media`
  - `pages`
  - `services`
  - `blogPosts`
  - `caseStudies`
  - `whitepapers`
- Globals:
  - `siteSettings`
  - `navigation`
  - `footer`
  - `homePage`
- Next.js frontend routes for:
  - `/`
  - `/[slug]`
  - `/services`
  - `/services/[slug]`
  - `/blogs`
  - `/blogs/[slug]`
  - `/case-studies`
  - `/case-studies/[slug]`
  - `/whitepapers`
  - `/whitepapers/[slug]`
- Legacy content seed script for the first migration slice

## Local setup
1. Install a supported Node.js toolchain:
   - Node `20.9.0+`
   - `pnpm` preferred
2. Copy `.env.example` to `.env`
3. Install dependencies
4. Start Postgres
5. Run the app and seed content

## Commands
```bash
pnpm install
pnpm dev
pnpm generate:types
pnpm seed:legacy
```

If you must use npm instead of pnpm:
```bash
npm install --legacy-peer-deps
npm run dev
```

## Current environment note
This machine currently does not have a supported Node package manager in PATH, so the app was scaffolded by hand and has not been dependency-installed yet.

## Next migration tasks
- Move remaining homepage sections from `index.php` into structured blocks
- Expand `services` seed content from the full arrays in `services.php` and `service-detail.php`
- Migrate `databricks.php`, `careers.php`, `ip-accelerators.php`, and `ip-clair-ai.php` into richer `pages` entries
- Replace placeholder JSON rendering of rich text with proper Payload-rich-text React rendering
- Add production deployment config for Vercel or another Node host
