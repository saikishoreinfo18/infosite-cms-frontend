'use client'

import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { useMemo } from 'react'

import { getHtmlEmbedMarkup } from '@/lib/blockHtml'
import { fixMojibakeHtml } from '@/lib/fixMojibake'
import {
  renderArticleFaqAccordionHtml,
  transformLegacyFaqInHtml,
} from '@/lib/faqAccordionHtml'
import { normalizeLocalhostAssetUrlsInHtml, rewriteCmsAssetPathsInHtml } from '@/lib/s3PublicUrl'

import type { HTMLConvertersFunction } from '@payloadcms/richtext-lexical/html'

function wrapTablesInScrollContainers(html: string): string {
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (tableHtml, offset, full) => {
    const before = full.slice(Math.max(0, offset - 160), offset)
    if (/<div[^>]*class=["'][^"']*table-scroll/i.test(before)) return tableHtml
    if (/wp-block-table/i.test(before) && before.lastIndexOf('<figure') > before.lastIndexOf('</figure>')) {
      return tableHtml
    }
    return `<div class="table-scroll">${tableHtml}</div>`
  })
}

/** Extends default Lexical→HTML with our Lexical “HTML section” block (main body / rich text blocks). */
const lexicalToHtmlConverters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    ...(defaultConverters.blocks ?? {}),
    lexicalHtmlEmbed: ({ node }: { node: { fields?: { html?: unknown } } }) =>
      getHtmlEmbedMarkup(node.fields?.html),
    lexicalFaq: ({
      node,
    }: {
      node: {
        fields?: {
          id?: string | null
          title?: string | null
          items?: Array<{ question?: string | null; answer?: string | null }> | null
        }
      }
    }) => {
      const items = (node.fields?.items || [])
        .map((item) => ({
          question: String(item?.question || '').trim(),
          answer: String(item?.answer || '').trim(),
        }))
        .filter((item) => item.question && item.answer)
      if (!items.length) return ''
      return renderArticleFaqAccordionHtml({
        title: node.fields?.title || 'FAQ',
        items,
        accordionId: node.fields?.id ? `article-faq-${node.fields.id}` : undefined,
      })
    },
  },
})

export function LexicalContent({ data }: { data: unknown }) {
  const prefixForBasePath = (path: string) => {
    const p = String(path || '')
    if (!p.startsWith('/')) return p
    if (typeof window === 'undefined') return p
    const base = window.location.pathname.startsWith('/v2') ? '/v2' : ''
    if (!base) return p
    if (p === base || p.startsWith(`${base}/`)) return p
    return `${base}${p}`
  }

  const html = useMemo(() => {
    if (!data || typeof data !== 'object') return ''
    try {
      const converted = convertLexicalToHTML({
        data: data as Parameters<typeof convertLexicalToHTML>[0]['data'],
        converters: lexicalToHtmlConverters,
        disableContainer: true,
      })
      const normalized = fixMojibakeHtml(normalizeLocalhostAssetUrlsInHtml(converted))
      const rewritten = rewriteCmsAssetPathsInHtml(normalized)
      const withTables = wrapTablesInScrollContainers(rewritten)
      const withFaqs = transformLegacyFaqInHtml(withTables)
      if (typeof window === 'undefined') return withFaqs
      return withFaqs.replace(
        /((?:src|href)=["'])(\/(?:api\/media\/file|legacy|figma-images)\/[^"']+)/gi,
        (_, prefix: string, path: string) => `${prefix}${prefixForBasePath(path)}`,
      )
    } catch {
      return ''
    }
  }, [data])

  if (!html) return null

  return <div className="payload-richtext" dangerouslySetInnerHTML={{ __html: html }} />
}
