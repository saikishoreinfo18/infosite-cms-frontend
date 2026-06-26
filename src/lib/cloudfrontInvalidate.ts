import {
  CloudFrontClient,
  CreateInvalidationCommand,
  type CreateInvalidationCommandOutput,
} from '@aws-sdk/client-cloudfront'

export type CloudFrontInvalidateResult = {
  ok: boolean
  skipped?: boolean
  distributionId?: string
  invalidationId?: string
  paths?: string[]
  error?: string
}

function siteDistributionId(): string | undefined {
  return process.env.CLOUDFRONT_DISTRIBUTION_ID?.trim() || undefined
}

function mediaDistributionId(): string | undefined {
  return process.env.CLOUDFRONT_MEDIA_DISTRIBUTION_ID?.trim() || undefined
}

function isEnabled(): boolean {
  const flag = process.env.CLOUDFRONT_INVALIDATION_ENABLED?.trim().toLowerCase()
  if (flag === '0' || flag === 'false' || flag === 'no') return false
  return Boolean(siteDistributionId() || mediaDistributionId())
}

function normalizePaths(paths: string[]): string[] {
  const unique = new Set<string>()
  for (const raw of paths) {
    const value = String(raw || '').trim()
    if (!value) continue
    if (value === '/*') {
      unique.add('/*')
      continue
    }
    const withSlash = value.startsWith('/') ? value : `/${value}`
    unique.add(withSlash)
  }
  return [...unique]
}

function buildClient(): CloudFrontClient | null {
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim()
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim()
  if (!accessKeyId || !secretAccessKey) return null

  return new CloudFrontClient({
    region: 'us-east-1',
    credentials: { accessKeyId, secretAccessKey },
  })
}

async function createInvalidation(
  distributionId: string,
  paths: string[],
): Promise<CreateInvalidationCommandOutput> {
  const client = buildClient()
  if (!client) {
    throw new Error('Missing S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY for CloudFront invalidation')
  }

  const normalized = normalizePaths(paths)
  if (!normalized.length) {
    throw new Error('No CloudFront paths to invalidate')
  }

  return client.send(
    new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        Paths: {
          Quantity: normalized.length,
          Items: normalized,
        },
      },
    }),
  )
}

/** Invalidate the public website CloudFront distribution (HTML/pages). */
export async function invalidateSiteCloudFront(paths: string[]): Promise<CloudFrontInvalidateResult> {
  const distributionId = siteDistributionId()
  if (!isEnabled() || !distributionId) {
    return { ok: false, skipped: true, error: 'site distribution not configured' }
  }

  const normalized = normalizePaths(paths)
  try {
    const result = await createInvalidation(distributionId, normalized)
    return {
      ok: true,
      distributionId,
      invalidationId: result.Invalidation?.Id,
      paths: normalized,
    }
  } catch (error) {
    return {
      ok: false,
      distributionId,
      paths: normalized,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

/** Invalidate the media CDN distribution (S3/CloudFront assets). */
export async function invalidateMediaCloudFront(
  paths: string[] = ['/*'],
): Promise<CloudFrontInvalidateResult> {
  const distributionId = mediaDistributionId()
  if (!isEnabled() || !distributionId) {
    return { ok: false, skipped: true, error: 'media distribution not configured' }
  }

  const normalized = normalizePaths(paths)
  try {
    const result = await createInvalidation(distributionId, normalized)
    return {
      ok: true,
      distributionId,
      invalidationId: result.Invalidation?.Id,
      paths: normalized,
    }
  } catch (error) {
    return {
      ok: false,
      distributionId,
      paths: normalized,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

export function queueSiteCloudFrontInvalidation(paths: string[]) {
  if (!isEnabled() || !siteDistributionId()) return
  void invalidateSiteCloudFront(paths).then((result) => {
    if (!result.ok && !result.skipped) {
      console.error('[cloudfront] site invalidation failed', result)
    }
  })
}

export function queueMediaCloudFrontInvalidation(paths: string[] = ['/*']) {
  if (!isEnabled() || !mediaDistributionId()) return
  void invalidateMediaCloudFront(paths).then((result) => {
    if (!result.ok && !result.skipped) {
      console.error('[cloudfront] media invalidation failed', result)
    }
  })
}

export const cloudfrontPaths = {
  entireSite: () => ['/*'] as const,
  layout: () => ['/*'] as const,
  home: () => ['/', '/index.html'] as const,
  page: (slug: string) => [`/${slug}`] as const,
  blogPost: (slug: string) =>
    ['/', '/blogs', '/blogs/*', `/blogs/${slug}`, '/blogs/tag/*', '/blogs/author/*'] as const,
  blogTag: (slug: string) => ['/blogs', `/blogs/tag/${slug}`] as const,
  blogAuthor: (slug: string) => ['/blogs', `/blogs/author/${slug}`] as const,
  caseStudy: (slug: string) => ['/', '/case-studies', `/case-studies/${slug}`] as const,
  whitepaper: (slug: string) => ['/whitepapers', `/whitepapers/${slug}`] as const,
  mediaAll: () => ['/*'] as const,
}
