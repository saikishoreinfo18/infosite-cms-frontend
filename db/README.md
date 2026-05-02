# Database snapshots

This folder holds **committed SQL dumps** of the Payload CMS database so environments can be aligned and history is visible in git.

A given `payload-snapshot.sql` is for **one engine only** (whatever you used when you ran `pnpm run db:dump`: SQLite or Postgres). Do not apply a SQLite dump to Postgres or vice versa.

## Create or refresh the dump

From `payload-site/` (with a working local DB and `sqlite3` or `pg_dump` on your PATH):

```bash
pnpm run db:dump
```

- Reads `PAYLOAD_DATABASE` and `DATABASE_URL` from the environment, or from `.env` if present.
- **SQLite** (`PAYLOAD_DATABASE=sqlite` or `DATABASE_URL=file:...`): dumps `payload.db` (or the configured file) to `db/payload-snapshot.sql`.
- **Postgres**: runs `pg_dump` into the same file.

Commit when you intend to publish that snapshot:

```bash
git add db/payload-snapshot.sql db/README.md
git commit -m "chore(db): refresh payload snapshot"
git push
```

## Verify local DB before pushing to the server

After code deploy, confirm the SQLite file you are about to copy matches expectations:

```bash
pnpm run db:verify
```

This prints file size, last modified time, and row counts for main tables. If `payload.db` is newer than `db/payload-snapshot.sql`, refresh the git snapshot with `pnpm run db:dump` before committing.

## Restore locally (SQLite)

Back up any existing DB, then:

```bash
cd payload-site
pnpm run db:reset-sqlite   # optional: removes local payload.db + WAL/SHM
sqlite3 payload.db < db/payload-snapshot.sql
pnpm run seed:legacy      # optional: if you rely on seed after empty DB
```

## Move changes to production

1. **Deploy code** (merge/push branch, then on the server pull the new commit or deploy your usual CI artifact).
2. **Database**
   - **Postgres (typical prod):** stop the app (or enable maintenance mode), then apply the **plain SQL** snapshot:

     ```bash
     psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/payload-snapshot.sql
     ```

     Use a maintenance window and a backup first; `pg_dump` was generated with `--clean --if-exists` when the snapshot was taken from Postgres.

   - **SQLite (rare on prod):** replace the server’s `payload.db` only during maintenance; same `sqlite3 payload.db < db/payload-snapshot.sql` pattern as local.
3. **Env:** ensure `DATABASE_URL`, `PAYLOAD_SECRET`, `PAYLOAD_PUBLIC_SERVER_URL`, and any S3 keys match prod.
4. **App:** `pnpm install`, `pnpm run build`, `pnpm start` (or your process manager). Run Payload migrations if your deploy process requires them.

Secrets and `.env` are never committed; only the SQL under `db/` is intended for git.
