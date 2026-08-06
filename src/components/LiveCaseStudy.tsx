'use client'

import Link from 'next/link'
import { useLivePreview } from '@payloadcms/live-preview-react'

import { CaseStudyRequestForm } from '@/components/forms/CaseStudyRequestForm'
import { LexicalContent } from '@/components/LexicalContent'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { resolveCaseStudyCoverUrl, resolveMediaURL } from '@/lib/mediaUrl'

type Result = { result?: string | null }
type MediaLike = { url?: string | null } | number | null | undefined
type Doc = {
  id?: number | string
  slug?: string | null
  excerpt?: string | null
  industry?: string | null
  outcome?: string | null
  client?: string | null
  publishedAt?: string | null
  title?: string | null
  background?: string | null
  challenge?: string | null
  strategy?: string | null
  solutionOverview?: string | null
  resiliency?: string | null
  content?: unknown
  pdf?: MediaLike
  results?: Result[] | null
  heroImage?: MediaLike
  legacyImageUrl?: string | null
  legacyHtmlPath?: string | null
  awsServices?: { name?: string | null }[] | null
}
type RelatedCase = {
  id?: number | string
  slug?: string | null
  title?: string | null
  industry?: string | null
  heroImage?: MediaLike
  legacyImageUrl?: string | null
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

function heroImageSrc(doc: Doc, serverURL: string): string {
  return (
    resolveCaseStudyCoverUrl(
      { heroImage: doc.heroImage, legacyImageUrl: doc.legacyImageUrl },
      serverURL,
    ) || 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200'
  )
}

function awsIcon(serviceName?: string | null) {
  const l = (serviceName || '').toLowerCase()
  if (l.includes('opensearch')) return 'bi-database-fill-gear'
  if (l.includes('lambda')) return 'bi-lightning-charge-fill'
  if (l.includes('step function')) return 'bi-diagram-3-fill'
  if (l.includes('glue')) return 'bi-puzzle-fill'
  if (l.includes('s3')) return 'bi-hdd-stack-fill'
  if (l.includes('cloudfront')) return 'bi-globe2'
  return 'bi-cloud-arrow-up-fill'
}

export function LiveCaseStudy({
  initialData,
  relatedItems,
  serverURL,
}: {
  initialData: Doc
  relatedItems?: RelatedCase[]
  serverURL: string
}) {
  const { data } = useLivePreview<Doc>({ initialData, serverURL, depth: 2 })
  const merged: Doc = {
    ...initialData,
    ...data,
    background: data.background || initialData.background,
    challenge: data.challenge || initialData.challenge,
    strategy: data.strategy || initialData.strategy,
    solutionOverview: data.solutionOverview || initialData.solutionOverview,
    resiliency: data.resiliency || initialData.resiliency,
    results: data.results?.length ? data.results : initialData.results,
    awsServices: data.awsServices?.length ? data.awsServices : initialData.awsServices,
    content: data.content ?? initialData.content,
    pdf: data.pdf ?? initialData.pdf,
  }
  const title = merged.title || 'Case study'
  const pdfHref = resolveMediaURL(merged.pdf, serverURL)
  const hasLexicalContent =
    merged.content &&
    typeof merged.content === 'object' &&
    Boolean((merged.content as { root?: unknown }).root)
  const summary = merged.background || merged.excerpt || ''
  const meta =
    merged.client || merged.publishedAt
      ? `<div class="inner-hero-meta">
           ${merged.client ? `<span><span class="text-white me-2 fw-bold" style="font-size: 1.1em;">Client:</span>${esc(merged.client)}</span>` : ''}
           ${merged.client && merged.publishedAt ? `<span class="inner-hero-meta-sep">·</span>` : ''}
           ${merged.publishedAt ? `<span>${esc(formatDate(merged.publishedAt))}</span>` : ''}
         </div>`
      : undefined
  // A simple code dictionary to easily override backgrounds for specific case studies by their slug
  const bgConfig: Record<string, { type: 'video' | 'image', src: string }> = {
    'digital-marketing-iguroo': {
      type: 'video',
      // Example video from your existing assets - you can change this URL to any video or GIF!
      src: '/legacy/images/media/Banner1.mp4' 
    },
    // Add more case studies here like this:
    // 'another-case-study': { type: 'image', src: '/some-cool-gif.gif' }
  }

  const customBg = bgConfig[merged.slug || '']
  const finalBackgroundType = customBg?.type || 'image'
  const finalImage = customBg?.type === 'image' ? customBg.src : '/generic-banner.jpg'
  const finalVideo = customBg?.type === 'video' ? customBg.src : undefined

  return (
    <div className="cms-page-content">
      <InnerPageHero
        overlay="v5"
        backgroundType={finalBackgroundType as any}
        image={finalImage}
        video={finalVideo}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Case Studies', href: '/case-studies' },
          { label: 'Story' },
        ]}
        tag={merged.industry || undefined}
        title={title}
        subtitle={merged.industry ? `<span class="text-white-50 me-2 fw-medium">Industry:</span>${esc(merged.industry)}` : undefined}
        subtitleHtml={true}
        metaHtml={meta}
      />
      <section className="detail-section insights-main-section py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <div className="detail-body">


                {hasLexicalContent ? (
                  <div className="mb-5">
                    <LexicalContent data={merged.content} />
                  </div>
                ) : null}

                <div className="case-content-blocks mb-5">
                  {merged.background ? (
                    <div className="v5-glass-card mb-4 border border-secondary border-opacity-10 overflow-hidden p-4 p-md-5">
                      <h3 className="text-white fw-bold h4 mb-4">Background</h3>
                      <p className="text-white-50 lh-lg mb-0">{merged.background}</p>
                    </div>
                  ) : null}

                  {merged.challenge ? (
                    <div className="v5-glass-card mb-4 border border-secondary border-opacity-10 overflow-hidden p-4 p-md-5">
                      <h3 className="text-white fw-bold h4 mb-4">Challenge</h3>
                      <p className="text-white-50 lh-lg mb-0">{merged.challenge}</p>
                    </div>
                  ) : null}

                  {merged.strategy ? (
                    <div className="v5-glass-card mb-4 border border-secondary border-opacity-10 overflow-hidden p-4 p-md-5">
                      <h3 className="text-white fw-bold h4 mb-4">Strategy</h3>
                      <p className="text-white-50 lh-lg mb-0">{merged.strategy}</p>
                    </div>
                  ) : null}

                  {merged.solutionOverview ? (
                    <div className="v5-glass-card mb-4 border border-secondary border-opacity-10 overflow-hidden p-4 p-md-5">
                      <h3 className="text-white fw-bold h4 mb-4">Solution Overview</h3>
                      <p className="text-white-50 lh-lg mb-0">{merged.solutionOverview}</p>
                    </div>
                  ) : null}

                  {merged.resiliency ? (
                    <div className="v5-glass-card mb-4 border border-secondary border-opacity-10 overflow-hidden p-4 p-md-5">
                      <h3 className="text-white fw-bold h4 mb-4">Resiliency</h3>
                      <p className="text-white-50 lh-lg mb-0">{merged.resiliency}</p>
                    </div>
                  ) : null}

                  {merged.testimonial?.quote ? (
                    <div className="v5-glass-card mt-5 border border-secondary border-opacity-10 overflow-visible p-4 p-md-5 position-relative ms-3">
                      <div className="position-absolute d-flex align-items-center justify-content-center rounded-3 shadow-lg" style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #a855f7, #ec4899)', left: '-24px', top: '50%', transform: 'translateY(-50%)', zIndex: 10 }}>
                        <i className="bi bi-award-fill text-white fs-4" />
                      </div>
                      <p className="text-white lh-lg mb-0 fw-medium">{merged.testimonial.quote}</p>
                      {merged.testimonial.author ? (
                        <div className="mt-4 pt-3 border-top border-secondary border-opacity-10">
                          <p className="text-white mb-0 fw-semibold">{merged.testimonial.author}</p>
                          {merged.testimonial.role ? (
                            <small className="text-white-50 d-block">{merged.testimonial.role}</small>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {merged.results?.length ? (
                    <div className="v5-glass-card mb-4 border border-secondary border-opacity-10 overflow-hidden p-4 p-md-5">
                      <h3 className="text-primary fw-bold h4 mb-4">Measurable Business Impact</h3>
                      <div className="row g-3 pt-2">
                        {merged.results.map((r, i) => (
                          <div key={i} className="col-md-6">
                            <div className="case-study-impact-item d-flex gap-3 align-items-start p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                              <div className="case-study-impact-item__icon flex-shrink-0 p-2 rounded d-flex align-items-center justify-content-center" style={{ background: 'rgba(102, 16, 242, 0.15)' }}>
                                <i className="bi bi-check2-circle text-primary fs-5" />
                              </div>
                              <span className="case-study-impact-item__text fw-medium small text-white-50 lh-base">{r.result}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                {merged.awsServices?.length ? (
                  <div className="case-tech-stack v5-glass-card mb-5 border border-secondary border-opacity-10">
                    <h3 className="case-tech-stack__title">
                      <span className="case-tech-stack__title-icon" aria-hidden="true">
                        <i className="bi bi-layers-fill" />
                      </span>
                      <span>Technical Stack Architecture</span>
                    </h3>
                    <div className="case-tech-stack__grid" role="list">
                      {merged.awsServices.map((s, i) => (
                        <div key={i} className="case-tech-stack__tile" role="listitem">
                          <div className="case-tech-stack__icon-wrap" aria-hidden="true">
                            <i className={`bi ${awsIcon(s.name)}`} />
                          </div>
                          <span className="case-tech-stack__label">{s.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="col-lg-4">
              <div className="case-sidebar-fixed-wrap mt-5 mt-lg-0">
                <div className="mb-5">
                  <CaseStudyRequestForm
                    caseStudySlug={merged.slug || ''}
                    legacyHtmlPath={merged.legacyHtmlPath}
                  />
                </div>

                {(() => {
                  const isIguroo = merged.slug === 'digital-marketing-iguroo'
                  const displayItems = isIguroo ? [
                    { id: 'ig1', slug: 'digital-marketing-gentoolabs', title: 'Empowering Test Aspirants with Interactive Learning Apps', industry: 'General', legacyImageUrl: 'https://infoservices-website-cms-prod-media.s3.us-east-1.amazonaws.com/media/dm-cs-banner.svg' },
                    { id: 'ig2', slug: 'data-quality-pipeline', title: 'Data Quality Pipeline', industry: 'General', legacyImageUrl: '/legacy/case-studies/data-quality-pipeline.svg' },
                    { id: 'ig3', slug: 'Transforming-Exam-Preparation-with-Gentoo-Labs', title: 'Transforming Exam Preparation with Gentoo Labs', industry: 'General', legacyImageUrl: 'https://infoservices-website-cms-prod-media.s3.us-east-1.amazonaws.com/media/gen-banner.svg' },
                    { id: 'ig4', slug: 'Transforming-Data-Engineering-with-Databricks-for-a-Leading-Media-and-Entertainment', title: 'Transforming Data Engineering with Databricks for a Leading Media and Entertainment Company', industry: 'General', legacyImageUrl: 'https://infoservices-website-cms-prod-media.s3.us-east-1.amazonaws.com/media/transformdecesion.jpg' },
                    { id: 'ig5', slug: 'The-KCF-Machine-Health-Platform', title: 'The KCF Machine Health Platform Success Story | InfoServices', industry: 'General', legacyImageUrl: 'https://infoservices-website-cms-prod-media.s3.us-east-1.amazonaws.com/media/The KCF Machine Health Platform Success Story.png' },
                    { id: 'ig6', slug: 'test-automation-framework-for-streaming-data', title: 'Implementation of test automation framework for streaming data', industry: 'Media and Entertainment', legacyImageUrl: 'https://infoservices-website-cms-prod-media.s3.us-east-1.amazonaws.com/media/case-study3-banner.svg' }
                  ] : relatedItems

                  if (!displayItems?.length) return null

                  return (
                    <div className="mb-5">
                      <p className="case-related-nav__label mb-4 text-uppercase">Related Success Stories</p>
                      <div className="d-flex flex-column gap-3">
                        {displayItems.map((r: any) => (
                        <Link 
                          key={r.id} 
                          href={`/case-studies/${r.slug}`} 
                          className="v5-glass-card d-flex align-items-center p-3 rounded-4 border border-secondary border-opacity-10 text-decoration-none transition-all"
                          style={{ '&:hover': { background: 'rgba(255,255,255,0.05)' } } as React.CSSProperties}
                        >
                          <div className="flex-shrink-0 me-3">
                            <img
                              src={heroImageSrc({ heroImage: r.heroImage, legacyImageUrl: r.legacyImageUrl }, serverURL)}
                              alt=""
                              width={64}
                              height={64}
                              className="rounded-3 object-fit-cover"
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                          <div className="flex-grow-1 min-w-0 pe-3">
                            <h4 className="text-white fw-bold mb-1 fs-6 lh-sm" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.title}</h4>
                            <span className="text-white-50 small d-block">{r.industry || 'General'}</span>
                          </div>
                          <i className="bi bi-chevron-right text-info ms-auto fs-5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                  )
                })()}

                <div className="detail-sidebar-card mt-5 p-4 rounded-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <p className="case-related-nav__label mb-4">Technical Info</p>
                  <div className="d-flex flex-column gap-4">
                    <div>
                      <small className="text-white-50 d-block text-uppercase letter-spacing-1 mb-2 fw-semibold">
                        Industry
                      </small>
                      <span className="text-white fw-medium small">{merged.industry}</span>
                    </div>
                    {merged.outcome ? (
                      <div>
                        <small className="text-white-50 d-block text-uppercase letter-spacing-1 mb-2 fw-semibold">
                          Engagement
                        </small>
                        <span className="text-white fw-medium small lh-base d-block">{merged.outcome}</span>
                      </div>
                    ) : null}
                    {pdfHref ? (
                      <div>
                        <a
                          href={pdfHref}
                          className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                        >
                          Download PDF <i className="bi bi-download ms-2" aria-hidden="true" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
