import { revalidatePath } from 'next/cache'

import {
  revalidateEntireSite,
  revalidateHomePage,
  revalidateSiteLayout,
  normalizeContentSlug,
} from '@/lib/revalidateSite'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function resolveSecret(request: Request): string | null {
  const url = new URL(request.url)
  return (
    url.searchParams.get('secret') ||
    request.headers.get('x-revalidate-secret') ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    null
  )
}

function isAuthorized(request: Request): boolean {
  const expected = process.env.REVALIDATE_SECRET || process.env.PAYLOAD_SECRET
  if (!expected) return false
  const provided = resolveSecret(request)
  return Boolean(provided && provided === expected)
}

async function handleRevalidate(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown> = {}
  if (request.method === 'POST') {
    try {
      body = (await request.json()) as Record<string, unknown>
    } catch {
      body = {}
    }
  }

  const url = new URL(request.url)
  const pathParam = (body.path as string | undefined) || url.searchParams.get('path') || undefined
  const scope = (body.scope as string | undefined) || url.searchParams.get('scope') || 'path'

  if (scope === 'all' || pathParam === 'all') {
    revalidateEntireSite()
    return Response.json({ ok: true, revalidated: 'all' })
  }

  if (scope === 'layout') {
    revalidateSiteLayout()
    return Response.json({ ok: true, revalidated: 'layout' })
  }

  if (scope === 'home') {
    revalidateHomePage()
    revalidateSiteLayout()
    return Response.json({ ok: true, revalidated: 'home' })
  }

  if (pathParam) {
    const slug = normalizeContentSlug(pathParam)
    if (!slug) {
      return Response.json({ ok: false, message: 'Invalid path' }, { status: 400 })
    }
    const asLayout = scope === 'layout-path'
    revalidatePath(`/${slug}`, asLayout ? 'layout' : 'page')
    return Response.json({ ok: true, revalidated: `/${slug}` })
  }

  revalidateEntireSite()
  return Response.json({ ok: true, revalidated: 'all' })
}

export async function GET(request: Request) {
  return handleRevalidate(request)
}

export async function POST(request: Request) {
  return handleRevalidate(request)
}
