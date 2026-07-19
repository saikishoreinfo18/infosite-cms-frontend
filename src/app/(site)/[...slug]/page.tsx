import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Script from 'next/script'

import { LiveCMSBlocks } from '@/components/LiveCMSBlocks'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { applyCanonicalIpMarketingLayout } from '@/lib/canonicalIpMarketingLayout'
import { applyFallbackMarketingLayout } from '@/lib/fallbackMarketingLayouts'
import { sanitizeAboutUsPage } from '@/lib/sanitizeAboutUsLayout'
import { withDynamicInnerSections } from '@/lib/dynamicInnerSections'
import { resolveAiSearchEnabled } from '@/lib/aiSearch'
import { getPayloadClient } from '@/lib/payload'
import { canonicalRoutes, resolveCanonicalUrl } from '@/lib/canonicalUrl'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { normalizeContentSlug } from '@/lib/revalidateSite'
import { getSiteSettings } from '@/lib/siteSettings'
import { slugifyPath } from '@/lib/slugify'

export const dynamic = 'force-dynamic'

function pathFromParams(slug: string | string[]) {
  return Array.isArray(slug) ? slug.join('/') : slug
}

function toLegacyFlatSlug(pathSlug: string): string {
  const normalized = pathSlug.replace(/^\/+|\/+$/g, '')
  if (normalized.startsWith('capability/')) return `capability-${normalized.slice('capability/'.length)}`
  if (normalized.startsWith('technology/')) return `technology-${normalized.slice('technology/'.length)}`
  if (normalized.startsWith('aws/services/')) return `aws-services-${normalized.slice('aws/services/'.length)}`
  if (normalized.startsWith('aws/sdp/')) return `aws-sdp-${normalized.slice('aws/sdp/'.length)}`
  if (normalized.startsWith('sites/aaro/')) return `sites-aaro-${normalized.slice('sites/aaro/'.length).replace(/\//g, '-')}`
  if (normalized === 'sites/aaro') return 'sites-aaro-home'
  if (normalized === 'product/observability-accelerator') return 'product-observability-accelerator'
  if (normalized === 'us/detroit') return 'us-detroit'
  if (normalized === 'in/chennai') return 'in-chennai'
  return normalized
}

function fromLegacyFlatPath(pathSlug: string): string | null {
  const normalized = pathSlug.replace(/^\/+|\/+$/g, '')
  if (normalized.startsWith('capability-')) return `capability/${normalized.slice('capability-'.length)}`
  if (normalized.startsWith('technology-')) return `technology/${normalized.slice('technology-'.length)}`
  if (normalized.startsWith('aws-services-')) return `aws/services/${normalized.slice('aws-services-'.length)}`
  if (normalized.startsWith('aws-sdp-')) return `aws/sdp/${normalized.slice('aws-sdp-'.length)}`
  if (normalized.startsWith('sites-aaro-')) return `sites/aaro/${normalized.slice('sites-aaro-'.length)}`
  if (normalized === 'sites-aaro-home') return 'sites/aaro'
  if (normalized === 'who-we-are') return 'about-us'
  if (normalized === 'product-observability-accelerator') return 'product/observability-accelerator'
  if (normalized === 'us-detroit') return 'us/detroit'
  if (normalized === 'in-chennai') return 'in/chennai'
  if (normalized.startsWith('us-detroit-')) return `us/detroit/${normalized.slice('us-detroit-'.length)}`
  return null
}

function titleFromSegment(segment: string): string {
  return segment
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase())
}

function deriveEyebrow(pathSlug: string): string {
  if (pathSlug.startsWith('capability/')) return 'CAPABILITY'
  if (pathSlug.startsWith('technology/')) return 'TECHNOLOGY'
  if (pathSlug.startsWith('aws/services/')) return 'AWS SERVICES'
  if (pathSlug.startsWith('aws/sdp/')) return 'AWS SDP'
  if (pathSlug.startsWith('us/detroit') || pathSlug === 'in/chennai') return 'LOCATION'
  if (pathSlug.startsWith('product/')) return 'PRODUCT'
  return 'INSIGHTS'
}

function deriveBreadcrumbs(pathSlug: string) {
  const knownLinks = new Set([
    '/',
    '/capabilities',
    '/blogs',
    '/case-studies',
    '/whitepapers',
    '/about-us',
    '/industries',
    '/contact',
    '/careers',
    '/technology',
    '/technology/aws',
    '/technology/azure',
    '/technology/gcp',
    '/technology/salesforce',
    '/technology/databricks',
    '/product',
    '/us/detroit',
    '/in/chennai',
    '/product/observability-accelerator',
  ])

  const aliasByPath: Record<string, string | undefined> = {
    '/capability': '/capabilities',
    '/aws': '/technology/aws',
    '/aws/services': undefined,
    '/aws/sdp': undefined,
    '/us': undefined,
    '/in': undefined,
  }

  const segments = pathSlug.split('/').filter(Boolean)
  const crumbs: Array<{ label: string; href?: string }> = [{ label: 'Home', href: '/' }]
  let acc = ''
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i]
    acc += `/${seg}`
    const isLast = i === segments.length - 1
    const aliased = aliasByPath[acc]
    const href = isLast ? undefined : aliased !== undefined ? aliased : knownLinks.has(acc) ? acc : undefined
    crumbs.push({ label: titleFromSegment(seg), href })
  }
  return crumbs
}

function normalizeInnerHero(page: Record<string, unknown>, pathSlug: string): Record<string, unknown> {
  const layout = Array.isArray(page.layout) ? [...(page.layout as Array<Record<string, unknown>>)] : []
  const heroIndex = layout.findIndex((block) => block?.blockType === 'hero')
  if (heroIndex < 0) return page

  const hero = { ...layout[heroIndex] }
  const ctas = Array.isArray(hero.ctas) && hero.ctas.length > 0 ? hero.ctas : [
    { label: 'Start a Conversation', href: '#contact', variant: 'v5-primary' },
    { label: 'Explore Insights', href: '/blogs', variant: 'v5-outline' },
  ]

  layout[heroIndex] = {
    ...hero,
    overlay: 'v5',
    eyebrow: hero.eyebrow || deriveEyebrow(pathSlug),
    titleClass: hero.titleClass || 'inner-hero-title',
    breadcrumbs: Array.isArray(hero.breadcrumbs) && hero.breadcrumbs.length ? hero.breadcrumbs : deriveBreadcrumbs(pathSlug),
    ctas,
  }
  return { ...page, layout }
}

function slugLookupVariants(slug: string): string[] {
  const normalized = normalizeContentSlug(slug) || ''
  const pathSlugified = slugifyPath(slug) || ''
  return [
    ...new Set(
      [slug, normalized, normalized ? `/${normalized}` : '', pathSlugified, pathSlugified ? `/${pathSlugified}` : ''].filter(
        Boolean,
      ),
    ),
  ]
}

async function findPageBySlugCandidates(payload: Awaited<ReturnType<typeof getPayloadClient>>, candidates: string[]) {
  const unique = [...new Set(candidates.filter(Boolean))]
  if (!unique.length) return null

  const result = await payload.find({
    collection: 'pages',
    where: {
      or: unique.map((slug) => ({ slug: { equals: slug } })),
    },
    limit: 1,
    depth: 2,
  })
  return result.docs[0] ?? null
}

async function findPageByPath(pathSlug: string) {
  const payload = await getPayloadClient()
  const canonicalSlug = normalizeContentSlug(pathSlug) || pathSlug

  const direct = await findPageBySlugCandidates(payload, slugLookupVariants(pathSlug))
  if (direct) return { page: direct, matchedSlug: pathSlug, canonicalSlug }

  const legacySlug = toLegacyFlatSlug(canonicalSlug)
  if (legacySlug !== canonicalSlug) {
    const legacy = await findPageBySlugCandidates(payload, slugLookupVariants(legacySlug))
    if (legacy) return { page: legacy, matchedSlug: legacySlug, canonicalSlug }
  }

  // Accept old flattened URLs and redirect to canonical nested URL.
  const canonicalFromFlat = fromLegacyFlatPath(canonicalSlug)
  if (canonicalFromFlat && canonicalFromFlat !== canonicalSlug) {
    const canonical = await findPageBySlugCandidates(payload, slugLookupVariants(canonicalFromFlat))
    if (canonical) {
      return {
        page: canonical,
        matchedSlug: pathSlug,
        canonicalSlug: canonicalFromFlat,
      }
    }
  }

  return null
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const { slug } = await params
  const pathSlug = pathFromParams(slug)
  const found = await findPageByPath(pathSlug)
  if (!found?.page) return {}

  const page = found.page as {
    title?: string
    seo?: { title?: string; description?: string; canonicalUrl?: string; noIndex?: boolean }
  }
  const seo = page.seo || {}
  return {
    title: seo.title || page.title,
    description: seo.description,
    alternates: { canonical: resolveCanonicalUrl(seo.canonicalUrl, canonicalRoutes.page(found.canonicalSlug)) },
    robots: seo.noIndex ? { index: false, follow: false } : undefined,
  }
}

export default async function GenericPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const pathSlug = pathFromParams(slug)
  if (pathSlug === 'contact-us') {
    redirect('/contact')
  }
  const found = await findPageByPath(pathSlug)
  if (!found?.page) notFound()

  // If we matched an old flattened slug, bounce to canonical nested URL.
  if (found.matchedSlug !== found.canonicalSlug) {
    redirect(`/${found.canonicalSlug}`)
  }

  const insightsSkin = new Set([
    'blogs',
    'whitepapers',
    'case-studies',
    'about-us',
    'careers',
    'ip-clair-ai',
  ])
  const serviceDetailLike =
    pathSlug.startsWith('capability/') ||
    pathSlug.startsWith('technology/') ||
    pathSlug.startsWith('aws/services/') ||
    pathSlug.startsWith('aws/sdp/') ||
    pathSlug.startsWith('us/detroit/') ||
    pathSlug === 'us/detroit' ||
    pathSlug === 'in/chennai' ||
    pathSlug === 'product/observability-accelerator' ||
    pathSlug === 'ip-clair-ai' ||
    pathSlug === 'ip-accelerators'

  const pageForRender = applyCanonicalIpMarketingLayout(
    pathSlug,
    found.page as unknown as Record<string, unknown>,
  )
  const aboutUsSanitized =
    pathSlug === 'about-us' ? sanitizeAboutUsPage(pageForRender) : pageForRender
  const renderedPage = serviceDetailLike
    ? await withDynamicInnerSections(aboutUsSanitized, await getPayloadClient())
    : aboutUsSanitized
  const hydratedPage = applyFallbackMarketingLayout(
    renderedPage as unknown as Record<string, unknown>,
    pathSlug,
  )
  const normalizedPage = serviceDetailLike || pathSlug === 'capabilities'
    ? normalizeInnerHero(hydratedPage as Record<string, unknown>, pathSlug)
    : hydratedPage

  const siteSettings = await getSiteSettings()
  const aiSearchEnabled = resolveAiSearchEnabled(siteSettings)

  return (
    <>
      <BodyPageClass className="theme-v2-page" />
      {pathSlug === 'databricks' ? <BodyPageClass className="page-databricks" /> : null}
      {insightsSkin.has(pathSlug) ? <BodyPageClass className="insights-page" /> : null}
      {pathSlug === 'capabilities' ? <BodyPageClass className="page-services-v5" /> : null}
      {serviceDetailLike ? <BodyPageClass className="page-servicedel-v5" /> : null}
      <LiveCMSBlocks
        initialData={normalizedPage}
        serverURL={getPublicServerURL()}
        aiSearchEnabled={aiSearchEnabled}
      />
      {pathSlug === 'databricks' || serviceDetailLike || pathSlug === 'capabilities' ? (
        <Script src="/legacy/js/service-tabs.js" strategy="afterInteractive" />
      ) : null}
    </>
  )
}
