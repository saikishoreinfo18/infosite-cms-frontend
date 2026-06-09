import { revalidatePath } from 'next/cache'

import {
  cloudfrontPaths,
  invalidateMediaCloudFront,
  invalidateSiteCloudFront,
} from '@/lib/cloudfrontInvalidate'
import {
  revalidateEntireSite,
  revalidateHomePage,
  revalidateMediaAssets,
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

  const withCloudFront = scope !== 'next-only'
  const includeMedia = scope === 'all' || scope === 'media' || pathParam === 'all'

  if (scope === 'all' || pathParam === 'all') {
    revalidateEntireSite()
    if (includeMedia) revalidateMediaAssets()
    const cloudfront = withCloudFront
      ? {
          site: await invalidateSiteCloudFront([...cloudfrontPaths.entireSite()]),
          media: includeMedia
            ? await invalidateMediaCloudFront([...cloudfrontPaths.mediaAll()])
            : undefined,
        }
      : undefined
    return Response.json({ ok: true, revalidated: 'all', cloudfront })
  }

  if (scope === 'media') {
    revalidateMediaAssets()
    const cloudfront = withCloudFront
      ? { media: await invalidateMediaCloudFront([...cloudfrontPaths.mediaAll()]) }
      : undefined
    return Response.json({ ok: true, revalidated: 'media', cloudfront })
  }

  if (scope === 'layout') {
    revalidateSiteLayout()
    const cloudfront = withCloudFront
      ? { site: await invalidateSiteCloudFront([...cloudfrontPaths.layout()]) }
      : undefined
    return Response.json({ ok: true, revalidated: 'layout', cloudfront })
  }

  if (scope === 'home') {
    revalidateHomePage()
    revalidateSiteLayout()
    const cloudfront = withCloudFront
      ? { site: await invalidateSiteCloudFront([...cloudfrontPaths.home(), ...cloudfrontPaths.layout()]) }
      : undefined
    return Response.json({ ok: true, revalidated: 'home', cloudfront })
  }

  if (pathParam) {
    const slug = normalizeContentSlug(pathParam)
    if (!slug) {
      return Response.json({ ok: false, message: 'Invalid path' }, { status: 400 })
    }
    const asLayout = scope === 'layout-path'
    revalidatePath(`/${slug}`, asLayout ? 'layout' : 'page')
    const cloudfront = withCloudFront
      ? { site: await invalidateSiteCloudFront([`/${slug}`]) }
      : undefined
    return Response.json({ ok: true, revalidated: `/${slug}`, cloudfront })
  }

  revalidateEntireSite()
  const cloudfront = withCloudFront
    ? { site: await invalidateSiteCloudFront([...cloudfrontPaths.entireSite()]) }
    : undefined
  return Response.json({ ok: true, revalidated: 'all', cloudfront })
}

export async function GET(request: Request) {
  return handleRevalidate(request)
}

export async function POST(request: Request) {
  return handleRevalidate(request)
}
