# Payload Site Migration

This folder contains the Payload CMS + Next.js application that replaces the legacy PHP/XAMPP site under `d:\xampp\htdocs\kinfo2`.

## What is included

- Payload config with **SQLite by default** (or PostgreSQL when `PAYLOAD_DATABASE=postgres` and `DATABASE_URL` are set)
- S3 + CloudFront storage for `media`, static legacy assets, and migration scripts — see [docs/S3_MEDIA_SETUP.md](docs/S3_MEDIA_SETUP.md)
- Collections: `users`, `media`, `pages`, `services`, `blogPosts`, `caseStudies`, `whitepapers`, plus blog metadata collections
- Globals: `siteSettings`, `navigation`, `footer`, `homePage`
- Next.js routes: `/`, `/[...slug]`, `/services`, `/services/[slug]`, `/blogs`, `/blogs/[slug]`, `/case-studies`, `/case-studies/[slug]`, `/whitepapers`, `/whitepapers/[slug]`, Payload admin under `/admin`
- Legacy content seed: `pnpm seed:legacy`

## Local setup

1. **Node.js** `20.9.0+` and **pnpm** (see `packageManager` in `package.json`)
2. Copy **`.env.example`** → **`.env`** and adjust secrets and URLs
3. **SQLite (default):** ensure `DATABASE_URL` points at your `payload.db` (or rely on the default `file:…/payload.db` next to this package)
4. Install and run:

```bash
pnpm install
pnpm dev
pnpm generate:types
pnpm seed:legacy
```

If you use **npm**:

```bash
npm install --legacy-peer-deps
npm run dev
```

## Commands

| Command | Purpose |
|--------|---------|
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build (`next build --webpack`) |
| `pnpm start` | Run production build locally |
| `pnpm lint` | Typecheck (`tsc --noEmit`) |
| `pnpm seed:legacy` | Seed/update globals and default content from `src/seed` |
| `pnpm audit:public-assets` | Report unreferenced images under `public/` (uses `payload.db` when present) |

## Production deployment

Deploy from a machine that has **pnpm**, **tar**, **OpenSSH** (`ssh` / `scp`), and network access to the server. Run all paths from **`payload-site/`** (the folder that contains `package.json`).

### 1. Server prerequisites (one-time or when stack changes)

- **Node.js** `20.9.0+` and **pnpm** on the server
- App directory owned by an app user (e.g. `infoservices`) under something like `/var/www/infoservices`
- **systemd** (or equivalent) running the app via **PM2** (e.g. `pm2-infoservices`); **Nginx** (or another reverse proxy) terminating TLS and forwarding to the Node port
- **`.env` on the server** (never copied by deploy scripts): set at least `PAYLOAD_SECRET`, database URL, and **public site URLs** so media and links are not built as `localhost`:

  - `PAYLOAD_PUBLIC_SERVER_URL` — canonical public origin, e.g. `https://your-domain.com` or `http://YOUR_IP`
  - `NEXT_PUBLIC_SERVER_URL` — same value is typical for this app

- For **heavy builds**, set `NODE_OPTIONS=--max-old-space-size=2048` (or similar) for the user that runs `pnpm build`

### 2. Pre-deploy checks (local)

```bash
pnpm lint
pnpm build
```

Optional: `pnpm audit:public-assets` to catch orphan static files before release.

### 3. Deploy application code

The script packs the project (excluding `.git`, `node_modules`, `.next`, `.env`, and SQLite files), uploads it, extracts on the server, runs `pnpm install`, `pnpm build`, and restarts PM2.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-local-to-server.ps1 `
  -RemoteHost "YOUR_SERVER_IP_OR_HOST"
```

Common optional flags: `-RemoteUser`, `-RemotePort`, `-RemotePath`, `-RemoteAppUser`, `-SkipInstall`, `-SkipBuild`, `-NoRestart`.

**Note:** `.env` is **not** included in the archive. Create or edit `.env` on the server separately.

More examples and flags: [`scripts/DEPLOY_SYNC_USAGE.md`](scripts/DEPLOY_SYNC_USAGE.md).

### 4. Deploy content (database + optional media)

After **code** is on the server, push **SQLite** (and optionally `media/`) so production CMS content matches your machine:

1. **Check** local DB counts and freshness:

   ```bash
   pnpm run db:verify
   ```

2. **Push** database (stops PM2 briefly, copies `payload.db`, restarts):

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\sync-content.ps1 `
     -Direction push `
     -RemoteHost "YOUR_SERVER_IP_OR_HOST"
   ```

   Add `-IncludeMedia` to also replace remote `media/` from your project (larger upload).

**One-shot (code + build + DB verify + DB push)** — run from a shell where **SSH keys** for the server are loaded:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-code-and-content.ps1 `
  -RemoteHost "YOUR_SERVER_IP_OR_HOST"
```

Optional: `-IncludeMedia`, `-SkipLintBuild`, `-SkipCodeDeploy`, `-SkipDbVerify`.

**Pull server → local**

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-content.ps1 `
  -Direction pull `
  -RemoteHost "YOUR_SERVER_IP_OR_HOST" `
  -IncludeMedia
```

The sync script may stop the app briefly while copying `payload.db` to avoid corruption. If you replace the database **manually**, remove stale **`payload.db-wal`** and **`payload.db-shm`** on the server when swapping in a new main `payload.db` file so SQLite does not replay an old journal into the new file.

### 5. After deploy

- Confirm **HTTP 200** on `/` and `/admin/login`
- Hard-refresh the browser or verify **logo/media URLs** use your public origin (not `localhost`)
- If you use **Nginx**, confirm `proxy_pass` targets the same port your PM2 process listens on

### 6. Scripts folder in production

The [`scripts/`](scripts/) directory is **not** required for `next start` at runtime. Keep it in the **git clone** on the server if you want to run deploy/sync or other `pnpm`/PowerShell helpers from there; a minimal artifact deploy may omit it only if you never run those commands on that host.

---

## Next migration tasks

- Move remaining homepage sections from legacy PHP into structured blocks where still missing
- Expand seeds from legacy PHP sources where needed
- Replace any remaining placeholder rendering with full Lexical/React blocks where applicable
