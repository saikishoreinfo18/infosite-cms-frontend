import { revalidatePath } from 'next/cache'

function safeRevalidate(label: string, fn: () => void) {
  try {
    fn()
  } catch (error) {
    console.error(`[revalidate] ${label} failed`, error)
  }
}

export function normalizeContentSlug(slug: unknown): string | null {
  const value = String(slug || '').replace(/^\/+|\/+$/g, '')
  return value || null
}

/** Header, footer, and site-wide chrome from `(site)/layout.tsx`. */
export function revalidateSiteLayout() {
  safeRevalidate('layout', () => {
    revalidatePath('/', 'layout')
  })
}

export function revalidateHomePage() {
  safeRevalidate('home', () => {
    revalidatePath('/')
  })
}

export function revalidatePageBySlug(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`page:${pathSlug}`, () => {
    revalidatePath(`/${pathSlug}`)
  })
}

export function revalidateBlogPost(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`blog:${pathSlug}`, () => {
    revalidatePath(`/blogs/${pathSlug}`)
    revalidatePath('/blogs')
    revalidateHomePage()
  })
}

export function revalidateBlogTag(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`blog-tag:${pathSlug}`, () => {
    revalidatePath(`/blogs/tag/${pathSlug}`)
    revalidatePath('/blogs')
  })
}

export function revalidateBlogAuthor(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`blog-author:${pathSlug}`, () => {
    revalidatePath(`/blogs/author/${pathSlug}`)
    revalidatePath('/blogs')
  })
}

export function revalidateCaseStudy(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`case-study:${pathSlug}`, () => {
    revalidatePath(`/case-studies/${pathSlug}`)
    revalidatePath('/case-studies')
    revalidateHomePage()
  })
}

export function revalidateWhitepaper(slug: unknown) {
  const pathSlug = normalizeContentSlug(slug)
  if (!pathSlug) return

  safeRevalidate(`whitepaper:${pathSlug}`, () => {
    revalidatePath(`/whitepapers/${pathSlug}`)
    revalidatePath('/whitepapers')
  })
}

/** Broad invalidation for media or manual ops. */
export function revalidateEntireSite() {
  revalidateSiteLayout()
  revalidateHomePage()
  safeRevalidate('blogs-index', () => revalidatePath('/blogs'))
  safeRevalidate('case-studies-index', () => revalidatePath('/case-studies'))
  safeRevalidate('whitepapers-index', () => revalidatePath('/whitepapers'))
}
