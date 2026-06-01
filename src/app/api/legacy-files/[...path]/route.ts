import fs from 'node:fs'
import path from 'node:path'

import { type NextRequest, NextResponse } from 'next/server'

const LEGACY_PUBLIC = path.join(
  process.env.LEGACY_SITE_ROOT || 'd:/xampp/htdocs/infoservices-nextjs-master',
  'public',
)

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
}

function contentTypeFor(filePath: string): string {
  return MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params
  if (!segments?.length) return new NextResponse('Not found', { status: 404 })

  const LEGACY_ROOT_RESOLVED = path.resolve(LEGACY_PUBLIC)
  const decoded = segments.map((part) => decodeURIComponent(part)).join('/')
  const resolved = path.resolve(LEGACY_ROOT_RESOLVED, decoded)
  if (!resolved.startsWith(LEGACY_ROOT_RESOLVED)) {
    return new NextResponse('Forbidden', { status: 403 })
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return new NextResponse('Not found', { status: 404 })
  }

  const body = fs.readFileSync(resolved)
  return new NextResponse(body, {
    headers: {
      'Content-Type': contentTypeFor(resolved),
      'Cache-Control': 'public, max-age=86400, immutable',
    },
  })
}
