import fs from 'node:fs'
import path from 'node:path'

import * as cheerio from 'cheerio'

import {
  MISSING_PRODUCTION_BLOGS,
  UAT_ONLY_BLOG_SLUGS,
} from '../seed/excelAuditConfig'
import { buildLexicalFromHtml, getPayloadClient } from './legacyMigrationUtils'

const PRODUCTION_ORIGIN = 'https://www.infoservices.com'

function cleanText(value?: string | null) {
  return (value || '').replace(/\s+/g, ' ').trim()
}

async function fetchProductionBlogMeta(legacyPath: string) {
  const url = `${PRODUCTION_ORIGIN}${legacyPath}`
  const res = await fetch(url, { headers: { 'User-Agent': 'infoservices-cms-sync/1.0' } })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  const html = await res.text()
  const $ = cheerio.load(html)
  const title = cleanText($('h1').first().text() || $('title').text())
  const excerpt = cleanText($('meta[name="description"]').attr('content') || $('p').first().text()).slice(0, 280)
  return { title, excerpt, html }
}

async function run() {
  const payload = await getPayloadClient()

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
    if (existing.docs[0]) {
      console.log(`[blog-parity] already exists: ${target.slug}`)
      continue
    }

    try {
      const meta = await fetchProductionBlogMeta(target.legacyPath)
      await payload.create({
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
        } as never,
        overrideAccess: true,
      })
      console.log(`[blog-parity] imported missing slug: ${target.slug}`)
    } catch (error) {
      console.warn(`[blog-parity] failed to import ${target.slug}:`, error)
    }
  }

  console.log('[blog-parity] done.')
  process.exit(0)
}

void run().catch((error) => {
  console.error('[blog-parity] failed', error)
  process.exit(1)
})
