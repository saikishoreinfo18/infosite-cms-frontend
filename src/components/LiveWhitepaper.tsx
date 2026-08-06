'use client'

import Link from 'next/link'
import { useLivePreview } from '@payloadcms/live-preview-react'

import { InnerPageHero } from '@/components/site/InnerPageHero'
import { LexicalContent } from '@/components/LexicalContent'

type MediaLike = { url?: string | null } | number | null | undefined
type Doc = {
  content?: unknown
  excerpt?: string | null
  title?: string | null
  slug?: string | null
  topic?: string | null
  author?: string | null
  publishedAt?: string | null
  pdf?: MediaLike
}
type RelatedWhitepaper = {
  id?: number | string
  slug?: string | null
  title?: string | null
}

function esc(s: string | null | undefined) {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatDate(d?: string | null) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  } catch {
    return ''
  }
}

const DEFAULT_BODY = `
                    <p class="lead text-white">This whitepaper provides practical guidance for enterprise leaders and technology teams looking to adopt generative AI and modern data practices.</p>
                    <h3>Introduction</h3>
                    <p>We draw on real-world engagements across financial services, healthcare, and retail to outline patterns that work—and pitfalls to avoid.</p>
                    <h3>Key themes</h3>
                    <ul>
                        <li>Governance and control: how to keep AI-driven processes auditable and compliant.</li>
                        <li>Data quality and matching: using Gen AI to improve master data without replacing existing systems.</li>
                        <li>Security and privacy: design principles for sensitive and regulated data.</li>
                        <li>Measuring impact: KPIs that connect technical change to business outcomes.</li>
                    </ul>
                    <h3>Recommendations</h3>
                    <p>Start with a bounded use case and expand once you have clear metrics and stakeholder buy-in. Ensure your data governance and security teams are involved from day one.</p>
                    <h3>Conclusion</h3>
                    <p>Generative AI can significantly accelerate outcomes when applied with clear guardrails and measurable goals.</p>
`

function resolvePath(path: string, serverURL: string) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = serverURL.replace(/\/$/, '')
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`
}

function extractDownloadUrl(doc: Doc, serverURL: string): string | undefined {
  if (doc.pdf && typeof doc.pdf === 'object' && doc.pdf.url) {
    return resolvePath(doc.pdf.url, serverURL)
  }

  const stack: unknown[] = [doc.content]
  let fallback: string | undefined
  while (stack.length) {
    const node = stack.pop()
    if (typeof node === 'string') {
      const anchors = node.matchAll(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)
      for (const m of anchors) {
        const href = (m[1] || '').trim()
        const text = (m[2] || '').toLowerCase()
        if (!href) continue
        if (href.toLowerCase().includes('.pdf') || text.includes('download')) {
          return href.startsWith('http') ? href : resolvePath(href, serverURL)
        }
        if (!fallback) fallback = href.startsWith('http') ? href : resolvePath(href, serverURL)
      }
    } else if (Array.isArray(node)) {
      stack.push(...node)
    } else if (node && typeof node === 'object') {
      const obj = node as Record<string, unknown>
      const maybeUrl = typeof obj.url === 'string' ? obj.url.trim() : ''
      if (maybeUrl) {
        const isLikelyDownload =
          maybeUrl.toLowerCase().includes('.pdf') ||
          String(obj.type || '').toLowerCase() === 'link'
        if (isLikelyDownload) {
          return maybeUrl.startsWith('http') ? maybeUrl : resolvePath(maybeUrl, serverURL)
        }
        if (!fallback) {
          fallback = maybeUrl.startsWith('http') ? maybeUrl : resolvePath(maybeUrl, serverURL)
        }
      }
      stack.push(...Object.values(obj))
    }
  }
  return fallback
}

export function LiveWhitepaper({
  initialData,
  relatedItems,
  serverURL,
}: {
  initialData: Doc
  relatedItems?: RelatedWhitepaper[]
  serverURL: string
}) {
  const { data } = useLivePreview<Doc>({ initialData, serverURL, depth: 2 })
  const title = data.title || 'Whitepaper'
  const meta =
    data.author || data.publishedAt
      ? `<div class="inner-hero-meta"><span>${esc(data.author)}</span><span class="inner-hero-meta-sep">·</span><span>${esc(formatDate(data.publishedAt))}</span></div>`
      : undefined

  const hasLexical =
    data.content &&
    typeof data.content === 'object' &&
    (data.content as { root?: unknown }).root != null
  const downloadUrl = extractDownloadUrl(data, serverURL)

  return (
    <div className="cms-page-content">
      <InnerPageHero
        overlay="v5"
        backgroundType="image"
        image="/generic-banner.jpg"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Whitepapers', href: '/whitepapers' },
          { label: 'Resource' },
        ]}
        tag={data.topic || undefined}
        title={title}
        subtitle={data.excerpt || undefined}
        metaHtml={meta}
      />
      <section className="detail-section insights-main-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <div className="detail-body">
                {hasLexical ? (
                  <LexicalContent data={data.content} />
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: DEFAULT_BODY }} />
                )}
              </div>
            </div>
            <div className="col-lg-4">
              <div className="detail-sidebar-card">
                <h4>Download PDF</h4>
                {downloadUrl ? (
                  <a
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v5-gradient-pill-btn text-decoration-none"
                  >
                    <i className="bi bi-file-earmark-pdf me-2" style={{ WebkitTextFillColor: 'initial', color: '#d946ef' }} /> Download whitepaper
                  </a>
                ) : (
                  <span className="text-white-50 small">PDF not available for this whitepaper yet.</span>
                )}
              </div>
              <div className="detail-sidebar-card">
                <h4>Related</h4>
                <ul className="list-unstyled mb-0">
                  {(relatedItems || []).slice(0, 3).map((item) => (
                    <li key={item.id} className="mb-2">
                      <Link href={`/whitepapers/${item.slug}`} className="text-white-50 text-decoration-none">
                        {item.title}
                      </Link>
                    </li>
                  ))}
                  <li className="mt-2">
                    <Link href="/whitepapers" className="text-white-50 text-decoration-none">
                      View all whitepapers
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
