import * as cheerio from 'cheerio'

import {
  MISSING_PRODUCTION_BLOGS,
  UAT_ONLY_BLOG_SLUGS,
} from '../seed/excelAuditConfig'
import {
  buildLexicalFromHtml,
  ensureMediaForSource,
  getPayloadClient,
} from './legacyMigrationUtils'

const PRODUCTION_ORIGIN = 'https://www.infoservices.com'

function cleanText(value?: string | null) {
  return (value || '').replace(/\s+/g, ' ').trim()
}

/** Production blog pages use `article .prose`; CMS pages use `.detail-body`. */
function extractArticleBodyHtml($: cheerio.CheerioAPI): string {
  const selectors = [
    'article [class*="prose"]',
    'article .prose',
    '.detail-body .payload-richtext',
    '.detail-body',
  ]
  for (const selector of selectors) {
    const nodes = $(selector)
    if (!nodes.length) continue

    if (selector.includes('prose')) {
      const combined = nodes
        .map((_, el) => $.html(el))
        .get()
        .join('\n')
        .trim()
      if (combined.length > 200) return combined
    }

    const inner = nodes.first().html()?.trim()
    if (inner && inner.length > 200) return inner
  }
  return ''
}

function extractOgImage($: cheerio.CheerioAPI): string {
  const candidates = [
    $('meta[property="og:image"]').attr('content'),
    $('meta[name="og:image"]').attr('content'),
    $('meta[property="twitter:image"]').attr('content'),
    $('meta[name="twitter:image"]').attr('content'),
  ]
  return cleanText(candidates.find((value) => value && value.trim()) || '')
}

async function fetchProductionBlogMeta(legacyPath: string) {
  const url = `${PRODUCTION_ORIGIN}${legacyPath}`
  const res = await fetch(url, { headers: { 'User-Agent': 'infoservices-cms-sync/1.0' } })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  const html = await res.text()
  const $ = cheerio.load(html)
  const title = cleanText($('h1').first().text() || $('title').text())
  const excerpt = cleanText($('meta[name="description"]').attr('content') || $('p').first().text()).slice(0, 280)
  const ogImage = extractOgImage($)
  const articleHtml = extractArticleBodyHtml($)
  if (!articleHtml) throw new Error(`No article body found at ${url}`)
  return { title, excerpt, html: articleHtml, ogImage }
}

async function attachFeatureImage(
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  postId: unknown,
  imageUrl: string,
  alt: string,
  cache: Map<string, number | string>,
) {
  if (!imageUrl) return
  const mediaId = await ensureMediaForSource(payload, imageUrl, alt, cache)
  if (!mediaId) return
  await payload.update({
    collection: 'blogPosts',
    id: postId as never,
    data: {
      featureImage: mediaId,
      legacyImageUrl: imageUrl,
    } as never,
    overrideAccess: true,
  })
}

async function run() {
  const payload = await getPayloadClient()
  const mediaCache = new Map<string, number | string>()

  for (const slug of UAT_ONLY_BLOG_SLUGS) {
    const found = await payload.find({
      collection: 'blogPosts',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const post = found.docs[0] as { id?: unknown; status?: string } | undefined
    if (!post?.id) {
      console.warn(`[blog-parity] slug not found: ${slug}`)
      continue
    }
    if (post.status === 'draft') continue
    await payload.update({
      collection: 'blogPosts',
      id: post.id as never,
      data: { status: 'draft' } as never,
      overrideAccess: true,
    })
    console.log(`[blog-parity] unpublished UAT-only slug: ${slug}`)
  }

  for (const target of MISSING_PRODUCTION_BLOGS) {
    const existing = await payload.find({
      collection: 'blogPosts',
      where: { slug: { equals: target.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const post = existing.docs[0] as {
      id?: unknown
      title?: string
      featureImage?: unknown
      legacyImageUrl?: string | null
    } | undefined

    try {
      const meta = await fetchProductionBlogMeta(target.legacyPath)

      if (!post) {
        const created = await payload.create({
          collection: 'blogPosts',
          data: {
            title: meta.title || target.slug.replace(/-/g, ' '),
            slug: target.slug,
            status: 'published',
            category: target.category,
            excerpt: meta.excerpt || meta.title,
            legacyCanonicalPath: target.legacyPath,
            content: buildLexicalFromHtml(meta.html, `Production import — ${target.slug}`),
            publishedAt: new Date().toISOString(),
            legacyImageUrl: meta.ogImage || undefined,
          } as never,
          overrideAccess: true,
        })
        if (meta.ogImage) {
          await attachFeatureImage(
            payload,
            created.id,
            meta.ogImage,
            meta.title || target.slug,
            mediaCache,
          )
        }
        console.log(`[blog-parity] imported missing slug: ${target.slug}`)
        continue
      }

      // These four slugs were imported with full production page HTML — refresh article body only.
      await payload.update({
        collection: 'blogPosts',
        id: post.id as never,
        data: {
          content: buildLexicalFromHtml(meta.html, `Production import — ${target.slug}`),
        } as never,
        overrideAccess: true,
        context: { disableHooks: true },
      })
      console.log(`[blog-parity] refreshed article body: ${target.slug}`)

      const needsImage = !post.featureImage && !post.legacyImageUrl
      if (needsImage && meta.ogImage) {
        await attachFeatureImage(payload, post.id, meta.ogImage, post.title || target.slug, mediaCache)
        console.log(`[blog-parity] backfilled feature image: ${target.slug}`)
      }
    } catch (error) {
      console.warn(`[blog-parity] failed for ${target.slug}:`, error)
    }
  }

  console.log('[blog-parity] done.')
  process.exit(0)
}

void run().catch((error) => {
  console.error('[blog-parity] failed', error)
  process.exit(1)
})
