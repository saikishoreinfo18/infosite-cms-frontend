import { headers } from 'next/headers'

import { isStaff } from '@/access/roles'
import {
  cloudfrontPaths,
  invalidateMediaCloudFront,
  invalidateSiteCloudFront,
} from '@/lib/cloudfrontInvalidate'
import { getPayloadClient } from '@/lib/payload'
import {
  revalidateEntireSite,
  revalidateMediaAssets,
  revalidateSiteLayout,
} from '@/lib/revalidateSite'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Scope = 'all' | 'layout' | 'media'

async function requireStaffUser() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || !isStaff(user)) {
    return null
  }
  return user
}

export async function POST(request: Request) {
  const user = await requireStaffUser()
  if (!user) {
    return Response.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
  }

  let scope: Scope = 'all'
  try {
    const body = (await request.json()) as { scope?: Scope }
    if (body.scope === 'layout' || body.scope === 'media' || body.scope === 'all') {
      scope = body.scope
    }
  } catch {
    scope = 'all'
  }

  if (scope === 'layout') {
    revalidateSiteLayout()
    const cloudfront = await invalidateSiteCloudFront([...cloudfrontPaths.layout()])
    return Response.json({
      ok: true,
      scope,
      message: 'Layout cache cleared (header, footer, navigation).',
      cloudfront,
    })
  }

  if (scope === 'media') {
    revalidateMediaAssets()
    const cloudfront = await invalidateMediaCloudFront([...cloudfrontPaths.mediaAll()])
    return Response.json({
      ok: true,
      scope,
      message: 'Media CDN cache invalidation requested.',
      cloudfront,
    })
  }

  revalidateEntireSite()
  revalidateMediaAssets()
  const cloudfront = {
    site: await invalidateSiteCloudFront([...cloudfrontPaths.entireSite()]),
    media: await invalidateMediaCloudFront([...cloudfrontPaths.mediaAll()]),
  }

  return Response.json({
    ok: true,
    scope: 'all',
    message: 'Full site cache cleared (Next.js + CloudFront when configured).',
    cloudfront,
  })
}
