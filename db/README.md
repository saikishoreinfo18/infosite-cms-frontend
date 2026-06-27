# Database snapshots

## Restore from client shared folder (use this)

Production dumps arrive in a **shared folder from the client** (not git — git snapshot may be stale).

1. Set in `.env`:

   ```
   CLIENT_DB_DUMPS_DIR=C:\Users\...\Downloads\fwdproddatabasedumps
   ```

2. From `payload-site/`:

   ```bash
   pnpm run db:restore
   pnpm run db:verify
   ```

   Uses the **latest dated** `.sql` in that folder (currently `infoservices-prod-20260623.sql`).

## Push local changes back (via git, when ready)

After editing locally:

```bash
pnpm run db:dump
git add db/payload-snapshot.sql
git commit -m "chore(db): update payload snapshot"
git push
```

Prod applies `db/payload-snapshot.sql` after `git pull` (see deploy docs).

## Other commands

| Command | Purpose |
|--------|---------|
| `pnpm run db:restore` | Client folder → local DB |
| `pnpm run db:restore:snapshot` | Git `payload-snapshot.sql` → local (often old) |
| `pnpm run db:dump` | Local DB → `payload-snapshot.sql` for git |
| `pnpm run db:verify` | Row counts before/after restore |
