'use client'

import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { useMemo } from 'react'

import { getHtmlEmbedMarkup } from '@/lib/blockHtml'
import { normalizeLocalhostAssetUrlsInHtml, rewriteCmsAssetPathsInHtml } from '@/lib/s3PublicUrl'

import type { HTMLConvertersFunction } from '@payloadcms/richtext-lexical/html'

/** Extends default Lexical→HTML with our Lexical “HTML section” block (main body / rich text blocks). */
const lexicalToHtmlConverters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    ...(defaultConverters.blocks ?? {}),
    lexicalHtmlEmbed: ({ node }: { node: { fields?: { html?: unknown } } }) =>
      getHtmlEmbedMarkup(node.fields?.html),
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
      const normalized = normalizeLocalhostAssetUrlsInHtml(converted)
      const rewritten = rewriteCmsAssetPathsInHtml(normalized)
      if (typeof window === 'undefined') return rewritten
      return rewritten.replace(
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
