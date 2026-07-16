import { revalidatePath } from 'next/cache'

import { cloudfrontPaths, queueMediaCloudFrontInvalidation, queueSiteCloudFrontInvalidation } from '@/lib/cloudfrontInvalidate'

function safeRevalidate(label: string, fn: () => void) {
  try {
    fn()
  } catch (error) {
    console.error(`[revalidate] ${label} failed`, error)
  }
}

/** Strip leading/trailing slashes for path matching. Does not rewrite characters. */
export function normalizeContentSlug(slug: unknown): string | null {
  const value = String(slug || '').replace(/^\/+|\/+$/g, '')
  return value || null
}

/** Header, footer, and site-wide chrome from `(site)/layout.tsx`. */
export function revalidateSiteLayout() {
  safeRevalidate('layout', () => {
    revalidatePath('/', 'layout')
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.layout()])
}

export function revalidateHomePage() {
  safeRevalidate('home', () => {
    revalidatePath('/')
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.home()])
}

export function revalidatePageBySlug(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`page:${pathSlug}`, () => {
    revalidatePath(`/${pathSlug}`)
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.page(pathSlug)])
}

export function revalidateBlogPost(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`blog:${pathSlug}`, () => {
    revalidatePath(`/blogs/${pathSlug}`)
    revalidatePath('/blogs')
    revalidatePath('/sitemap.xml')
    revalidateHomePage()
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.blogPost(pathSlug)])
}

export function revalidateBlogTag(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`blog-tag:${pathSlug}`, () => {
    revalidatePath(`/blogs/tag/${pathSlug}`)
    revalidatePath('/blogs')
    revalidatePath('/sitemap.xml')
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.blogTag(pathSlug)])
}

export function revalidateBlogAuthor(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`blog-author:${pathSlug}`, () => {
    revalidatePath(`/blogs/author/${pathSlug}`)
    revalidatePath('/blogs')
    revalidatePath('/sitemap.xml')
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.blogAuthor(pathSlug)])
}

export function revalidateCaseStudy(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`case-study:${pathSlug}`, () => {
    revalidatePath(`/case-studies/${pathSlug}`)
    revalidatePath('/case-studies')
    revalidateHomePage()
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.caseStudy(pathSlug)])
}

export function revalidateWhitepaper(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`whitepaper:${pathSlug}`, () => {
    revalidatePath(`/whitepapers/${pathSlug}`)
    revalidatePath('/whitepapers')
  })
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.whitepaper(pathSlug)])
}

/** Broad invalidation for media or manual ops. */
export function revalidateEntireSite() {
  revalidateSiteLayout()
  revalidateHomePage()
  safeRevalidate('blogs-index', () => revalidatePath('/blogs'))
  safeRevalidate('case-studies-index', () => revalidatePath('/case-studies'))
  safeRevalidate('whitepapers-index', () => revalidatePath('/whitepapers'))
  safeRevalidate('robots-txt', () => revalidatePath('/robots.txt'))
  safeRevalidate('llms-txt', () => revalidatePath('/llms.txt'))
  safeRevalidate('sitemap-xml', () => revalidatePath('/sitemap.xml'))
  queueSiteCloudFrontInvalidation([...cloudfrontPaths.entireSite()])
}

export function revalidateMediaAssets() {
  queueMediaCloudFrontInvalidation([...cloudfrontPaths.mediaAll()])
}
