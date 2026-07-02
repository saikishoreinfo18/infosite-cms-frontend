# Database migrations

This project uses **Payload's migration system** (Drizzle SQL under the hood) for the PostgreSQL
database. Migrations live in [`src/migrations/`](../src/migrations) and are registered in
`src/migrations/index.ts`.

> **Golden rule:** the CI/CD pipeline **never runs migrations**. `buildspec.yml` is build-only, so a
> deploy can never alter the database as a side effect. Migrations are a deliberate, separately
> triggered, reviewed step. This protects production content.

## When you need a migration

Create a migration whenever you change the **database shape**, i.e. any Payload
collection/global field change that adds/removes/renames columns or tables — new fields, changed
field types, new collections, etc. Pure front-end/React/styling changes do **not** need one.

After any schema change also regenerate types:

```bash
pnpm generate:types        # updates src/payload-types.ts
```

## Creating a migration

1. Make your collection/global field changes in `src/`.
2. Point your local env at a database that reflects the **current** (pre-change) schema
   (`DATABASE_URL` in `.env`). Payload diffs the live schema against your code to generate the SQL.
3. Generate the migration:

   ```bash
   pnpm payload migrate:create <short_description>
   # e.g. pnpm payload migrate:create add_blog_editor_role
   ```

   This writes a timestamped `.ts` (and sometimes `.json` snapshot) into `src/migrations/` and wires
   it into `index.ts`.
4. **Review the generated SQL** before committing — confirm it does only what you intend (no
   unexpected drops). Commit the migration file(s) alongside the code change in the same PR.

## Running a migration

Migrations are run **manually and deliberately**, never by the pipeline. Run against the target
database with that environment's `DATABASE_URL`:

```bash
pnpm payload migrate            # apply pending migrations
pnpm payload migrate:status     # list applied / pending
pnpm payload migrate:down       # roll back the last batch
```

For dev/prod, run from a host (or a one-off task) that can reach the private RDS, using the
environment's real `DATABASE_URL` (from Secrets Manager). **Back up the database first** for prod.

> ⚠️ **Local dev "push" drift.** When developing against a dev database, Payload may auto-`push`
> schema changes in dev mode, which can make `migrate:create` see no diff or `migrate` show an
> interactive "ran in dev mode" prompt. Generate migrations against a clean schema that matches
> production, and review the SQL. Never run an interactive migration unattended in CI.

## Safety checklist (prod)

- [ ] Migration file reviewed — only the intended DDL, no surprise `DROP`.
- [ ] Database backed up (snapshot or `pg_dump`) immediately before running.
- [ ] Run `pnpm payload migrate:status` first to see exactly what's pending.
- [ ] Run during a low-traffic window; rolling app deploys are zero-downtime but DDL can lock tables.
- [ ] Have `pnpm payload migrate:down` (or the backup) ready as rollback.
