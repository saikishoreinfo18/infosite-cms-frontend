'use client'

import { useLivePreview } from '@payloadcms/live-preview-react'
import { useMemo } from 'react'

import { HtmlEmbedClient } from '@/components/HtmlEmbedClient'
import { LexicalContent } from '@/components/LexicalContent'
import { RenderBlocks } from '@/components/RenderBlocks'
import { getHtmlEmbedMarkup } from '@/lib/blockHtml'

type Block = { blockType?: string }

type Doc = { layout?: Block[] | null; mainContent?: unknown }

function mergePreviewDoc(initialData: Doc, live: Doc | undefined | null): Doc {
  if (!live || typeof live !== 'object') return initialData
  const layout = live.layout
  const layoutOk = Array.isArray(layout) && layout.length > 0
  return {
    ...initialData,
    ...live,
    layout: layoutOk ? layout : initialData.layout,
    mainContent:
      live.mainContent !== undefined && live.mainContent !== null ? live.mainContent : initialData.mainContent,
  }
}

export function LiveCMSBlocks({
  initialData,
  serverURL,
  aiSearchEnabled = false,
}: {
  initialData: Doc
  serverURL: string
  aiSearchEnabled?: boolean
}) {
  const { data: live } = useLivePreview<Doc>({ initialData, serverURL, depth: 2 })
  const data = useMemo(() => mergePreviewDoc(initialData, live), [initialData, live])
  const hasLayout = Array.isArray(data.layout) && data.layout.length > 0

  return (
    <div className="cms-page-content">
      <RenderBlocks blocks={data.layout as any} aiSearchEnabled={aiSearchEnabled} />
      {data.mainContent && !hasLayout ? (
        <section className="legacy-main-body text-white" style={{ background: 'var(--bg-dark, #05070d)' }}>
          <div className="html-embed-fullbleed html-embed-root text-white-50">
            {typeof data.mainContent === 'string' ? (
              <HtmlEmbedClient html={getHtmlEmbedMarkup(data.mainContent)} />
            ) : (
              <LexicalContent data={data.mainContent} />
            )}
          </div>
        </section>
      ) : null}
    </div>
  )
}
