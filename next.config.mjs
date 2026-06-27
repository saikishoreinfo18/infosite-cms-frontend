import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

import { withPayload } from '@payloadcms/next/withPayload'

const here = dirname(fileURLToPath(import.meta.url))

/**
 * Ghost legacy URL redirects produced by `pnpm import:ghost`.
 * Each entry maps the old Ghost path (e.g. `/databricks/my-post/`) to the new
 * Payload-backed route. Missing file is fine — redirects become a no-op.
 */
function loadGhostRedirects() {
  try {
    const raw = readFileSync(join(here, 'src/seed/generated/ghost-redirects.json'), 'utf8')
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr
      .filter((entry) => entry && typeof entry.source === 'string' && typeof entry.destination === 'string')
      .map((entry) => ({
        source: entry.source,
        destination: entry.destination,
        permanent: true,
      }))
  } catch {
    return []
  }
}

function getPublicMediaCdnBase() {
  const configured = process.env.S3_PUBLIC_BASE_URL?.trim()
  if (configured) return configured.replace(/\/$/, '')
  const bucket = process.env.S3_BUCKET?.trim()
  const region = process.env.S3_REGION?.trim()
  if (bucket && region) return `https://${bucket}.s3.${region}.amazonaws.com`
  return ''
}

const publicMediaCdnBase = getPublicMediaCdnBase()

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  env: {
    NEXT_PUBLIC_SERVER_URL:
      process.env.PAYLOAD_PUBLIC_SERVER_URL || process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
    NEXT_PUBLIC_MEDIA_CDN_BASE: publicMediaCdnBase,
  },
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'placehold.co' },
      { protocol: 'https', hostname: 'blogs.infoservices.com' },
      ...(publicMediaCdnBase
        ? [{ protocol: 'https', hostname: new URL(publicMediaCdnBase).hostname }]
        : []),
    ],
  },
  async redirects() {
    return [
      {
        source: '/case-study/:slug',
        destination: '/case-studies/:slug',
        permanent: true,
      },
      {
        source: '/blogs/:category((?!tag)(?!author)[^/]+)/:slug',
        destination: '/blogs/:slug',
        permanent: true,
      },
      {
        source: '/author/:slug',
        destination: '/blogs/author/:slug',
        permanent: true,
      },
      ...loadGhostRedirects(),
    ]
  },
  async rewrites() {
    return [
      {
        source: '/aws-migration-services',
        destination: 'https://layout-redesign.d2xj7dcejxgba1.amplifyapp.com/aws-migration-services',
      },
      {
        source: '/aws-migration-services/:path*',
        destination: 'https://layout-redesign.d2xj7dcejxgba1.amplifyapp.com/aws-migration-services/:path*',
      },
    ]
  },
}

export default withPayload(nextConfig)
