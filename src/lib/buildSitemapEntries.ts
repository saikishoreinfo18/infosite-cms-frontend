import type { MetadataRoute } from 'next'

import { buildPublishedPostsByAuthorWhere } from '@/lib/blogAuthorFilter'
import { buildPublishedPostsByTagWhere } from '@/lib/blogTagFilter'
import { getPayloadClient } from '@/lib/payload'
import { normalizeContentSlug } from '@/lib/revalidateSite'

function toAbsoluteUrl(baseUrl: string, path: string): string {
  const base = baseUrl.replace(/\/$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

function pagePath(slug: string): string {
  const normalized = normalizeContentSlug(slug) || slug.replace(/^\/+|\/+$/g, '')
  return normalized ? `/${normalized}` : '/'
}

export async function buildSitemapEntries(baseUrl: string): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const now = new Date()

  const staticPaths = [
    '/',
    '/blogs',
    '/case-studies',
    '/whitepapers',
    '/capabilities',
    '/about-us',
    '/contact',
    '/careers',
    '/industries',
    '/technology',
    '/product',
  ]
  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: toAbsoluteUrl(baseUrl, path),
    lastModified: now,
    changeFrequency: path === '/' ? 'weekly' : 'daily',
    priority: path === '/' ? 1 : 0.8,
  }))

  try {
    const [pages, blogs, caseStudies, whitepapers, blogAuthors, blogTags] = await Promise.all([
      payload.find({ collection: 'pages', limit: 1000, depth: 0 }),
      payload.find({
        collection: 'blogPosts',
        where: { status: { equals: 'published' } },
        limit: 1000,
        depth: 0,
      }),
      payload.find({ collection: 'caseStudies', limit: 1000, depth: 0 }),
      payload.find({ collection: 'whitepapers', limit: 1000, depth: 0 }),
      payload.find({ collection: 'blogAuthors', limit: 200, depth: 0 }),
      payload.find({
        collection: 'blogTags',
        where: { visibility: { equals: 'public' } },
        limit: 500,
        depth: 0,
      }),
    ])

    for (const page of pages.docs) {
      const slug = typeof page.slug === 'string' ? page.slug : ''
      if (!slug || slug === 'home') continue
      const seo = page.seo && typeof page.seo === 'object' ? (page.seo as { noIndex?: boolean }) : null
      if (seo?.noIndex) continue
      const path = pagePath(slug)
      if (path === '/contact-us') continue
      entries.push({
        url: toAbsoluteUrl(baseUrl, path),
        lastModified: page.updatedAt ? new Date(page.updatedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    }

    for (const post of blogs.docs) {
      const slug = typeof post.slug === 'string' ? post.slug : ''
      if (!slug) continue
      entries.push({
        url: toAbsoluteUrl(baseUrl, `/blogs/${slug}`),
        lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.6,
      })
    }

    for (const item of caseStudies.docs) {
      const slug = typeof item.slug === 'string' ? item.slug : ''
      if (!slug) continue
      entries.push({
        url: toAbsoluteUrl(baseUrl, `/case-studies/${slug}`),
        lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.6,
      })
    }

    for (const item of whitepapers.docs) {
      const slug = typeof item.slug === 'string' ? item.slug : ''
      if (!slug) continue
      entries.push({
        url: toAbsoluteUrl(baseUrl, `/whitepapers/${slug}`),
        lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.6,
      })
    }

    const authorsWithPosts = await Promise.all(
      blogAuthors.docs.map(async (author) => {
        const slug = typeof author.slug === 'string' ? author.slug : ''
        if (!slug) return null
        const count = await payload.count({
          collection: 'blogPosts',
          where: buildPublishedPostsByAuthorWhere(author),
        })
        return count.totalDocs > 0 ? author : null
      }),
    )

    for (const author of authorsWithPosts) {
      if (!author) continue
      const slug = typeof author.slug === 'string' ? author.slug : ''
      if (!slug) continue
      entries.push({
        url: toAbsoluteUrl(baseUrl, `/blogs/author/${slug}`),
        lastModified: author.updatedAt ? new Date(author.updatedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.5,
      })
    }

    const tagsWithPosts = await Promise.all(
      blogTags.docs.map(async (tag) => {
        const slug = typeof tag.slug === 'string' ? tag.slug : ''
        if (!slug) return null
        const count = await payload.count({
          collection: 'blogPosts',
          where: buildPublishedPostsByTagWhere(tag),
        })
        return count.totalDocs > 0 ? tag : null
      }),
    )

    for (const tag of tagsWithPosts) {
      if (!tag) continue
      const slug = typeof tag.slug === 'string' ? tag.slug : ''
      if (!slug) continue
      entries.push({
        url: toAbsoluteUrl(baseUrl, `/blogs/tag/${slug}`),
        lastModified: tag.updatedAt ? new Date(tag.updatedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.5,
      })
    }
  } catch (error) {
    console.error('[sitemap] CMS query failed; returning static paths only:', error)
    return entries
  }

  const seen = new Set<string>()
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
