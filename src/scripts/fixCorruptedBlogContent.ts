/**
 * Repair blog posts that accidentally stored a full HTML document in content.
 * pnpm cms:fix-blog-content
 */
import * as cheerio from 'cheerio'

import { sanitizeArticleEmbedHtml } from '@/lib/sanitizeArticleEmbedHtml'
import { buildLexicalFromHtml, getPayloadClient } from './legacyMigrationUtils'

type LexicalRoot = {
  root?: {
    children?: Array<{
      type?: string
      fields?: { html?: string; label?: string }
    }>
  }
}

function extractFromFullPage(html: string): string {
  const $ = cheerio.load(html)
  const selectors = ['.detail-body .payload-richtext', '.detail-body', '.payload-richtext', 'article', 'main']
  for (const selector of selectors) {
    const inner = $(selector).first().html()?.trim()
    if (inner && inner.length > 80) return inner
  }
  return sanitizeArticleEmbedHtml(html)
}

async function run() {
  const payload = await getPayloadClient()
  const posts = await payload.find({
    collection: 'blogPosts',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  let fixed = 0

  for (const post of posts.docs as Array<{ id: number | string; slug?: string; content?: LexicalRoot }>) {
    const children = post.content?.root?.children || []
    const block = children.find((child) => child.type === 'block' && child.fields?.html)
    const html = block?.fields?.html
    if (!html || !/<!DOCTYPE\s+html|<html[\s>]/i.test(html)) continue

    const cleaned = extractFromFullPage(html)
    if (!cleaned || cleaned === html) {
      console.warn(`[fix-blog-content] could not clean: ${post.slug || post.id}`)
      continue
    }

    await payload.update({
      collection: 'blogPosts',
      id: post.id as never,
      data: {
        content: buildLexicalFromHtml(cleaned, `Repaired content — ${post.slug || post.id}`),
      } as never,
      overrideAccess: true,
    })
    fixed += 1
    console.log(`[fix-blog-content] repaired: ${post.slug || post.id}`)
  }

  console.log(`[fix-blog-content] done — fixed=${fixed}`)
  process.exit(0)
}

void run().catch((error) => {
  console.error('[fix-blog-content] failed', error)
  process.exit(1)
})
