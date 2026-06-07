# S3 Media Setup

Payload CMS media, static legacy assets, and `legacyImageUrl` imports are stored in:

- **Bucket:** `infoservices-website-cms-prod-media`
- **Region:** `us-east-1`
- **Public delivery:** CloudFront (`S3_PUBLIC_BASE_URL`)

## Environment variables

Copy from `.env.example` into `.env` (never commit `.env`):

```env
S3_BUCKET=infoservices-website-cms-prod-media
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_BASE_URL=https://<your-cloudfront-domain>
```

When `S3_BUCKET` and `S3_REGION` are set, Payload uses `@payloadcms/storage-s3` for the `media` collection. New admin uploads go directly to S3.

If `S3_PUBLIC_BASE_URL` is unset, public URLs fall back to the S3 virtual-hosted endpoint.

## S3 key layout

| Prefix | Content |
|--------|---------|
| `media/` | Payload `media` collection (uploads + variants) |
| `legacy/` | Files from `public/legacy/**` |
| `static/figma-images/` | Files from `public/figma-images/**` |

## Database schema (SQLite)

Enabling `@payloadcms/storage-s3` adds a `prefix` column on the `media` table. If production SQLite predates S3, run once before build:

```bash
pnpm run db:migrate-s3-prefix
```

`pnpm build` runs this automatically (`prebuild`). On the server you can also apply manually:

```bash
sqlite3 payload.db "ALTER TABLE media ADD COLUMN prefix text DEFAULT 'media';"
sqlite3 payload.db "UPDATE media SET prefix = 'media' WHERE prefix IS NULL;"
```

Or replace `payload.db` with the committed `db/payload.db` from git (already includes `prefix`).

## Migration commands

From `payload-site/` with `.env` configured:

```bash
# 1. Payload media collection (~1,145 rows)
pnpm cms:migrate-media-s3 --dry-run
pnpm cms:migrate-media-s3

# 2. Static legacy + figma assets + CMS HTML path rewrite
pnpm cms:migrate-legacy-static --dry-run
pnpm cms:migrate-legacy-static

# 3. blogPosts / caseStudies / whitepapers legacyImageUrl → S3 media
pnpm cms:migrate-legacy-urls --dry-run
pnpm cms:migrate-legacy-urls

# All steps
pnpm cms:migrate-s3-all

# Refresh DB snapshot after migration
pnpm run db:dump
```

Use `--limit N` on media and legacy-urls scripts for spot checks.

## AWS prerequisites

- CloudFront distribution with behaviors for `/media/*`, `/legacy/*`, `/static/*`
- Bucket policy: CloudFront OAC/OAI read access
- CORS on bucket: allow `PUT` from CMS admin origins
- IAM user: `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket`

## Rollback (local dev)

Unset `S3_BUCKET` in `.env` — Payload reverts to local disk storage under `media/`.

## References

- [Payload storage adapters](https://payloadcms.com/docs/upload/storage-adapters)
- [@payloadcms/storage-s3](https://github.com/payloadcms/payload/tree/3.x/packages/storage-s3)
