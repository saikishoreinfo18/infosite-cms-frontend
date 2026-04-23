'use client'

import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { useMemo } from 'react'

import { getHtmlEmbedMarkup } from '@/lib/blockHtml'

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
  const html = useMemo(() => {
    if (!data || typeof data !== 'object') return ''
    try {
      return convertLexicalToHTML({
        data: data as Parameters<typeof convertLexicalToHTML>[0]['data'],
        converters: lexicalToHtmlConverters,
        disableContainer: true,
      })
    } catch {
      return ''
    }
  }, [data])

  if (!html) return null

  return <div className="payload-richtext" dangerouslySetInnerHTML={{ __html: html }} />
}
