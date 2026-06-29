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
    merged.outcome || merged.publishedAt
      ? `<div class="inner-hero-meta"><span>${esc(merged.outcome)}</span><span class="inner-hero-meta-sep">·</span><span>${esc(formatDate(merged.publishedAt))}</span></div>`
      : undefined

  return (
    <div className="cms-page-content">
      <InnerPageHero
        overlay="v5"
        backgroundType="image"
        image="/generic-banner.jpg"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Case Studies', href: '/case-studies' },
          { label: 'Story' },
        ]}
        tag={merged.industry || undefined}
        title={title}
        subtitle={merged.excerpt || undefined}
        metaHtml={meta}
      />
      <section className="detail-section insights-main-section py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <div className="detail-body">
                <div className="v5-glass-card mb-5 border border-secondary border-opacity-10 position-relative overflow-hidden">
                  <div className="row g-0">
                    <div className="col-md-5">
                      <div className="h-100 position-relative" style={{ minHeight: 280 }}>
                        <img
                          src={heroImageSrc(merged, serverURL)}
                          className="w-100 h-100 object-fit-cover"
                          alt=""
                          style={{ minHeight: 280, objectFit: 'cover' }}
                        />
                      </div>
                    </div>
                    <div className="col-md-7 p-5">
                      <h3 className="text-primary fw-bold h4 mb-4">Executive Summary</h3>
                      <p className="text-white-50 fs-6 lh-base mb-0">{summary}</p>
                      {merged.client ? (
                        <p className="text-white-50 small mt-3 mb-0">
                          <strong className="text-white">Client:</strong> {merged.client}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                {hasLexicalContent ? (
                  <div className="mb-5">
                    <LexicalContent data={merged.content} />
                  </div>
                ) : null}

                <div className="case-accordion-wrap mb-5 position-relative">
                  <div className="accordion accordion-flush" id="caseStudyAccordion">
                    {merged.challenge ? (
                      <div className="accordion-item mb-3 v5-glass-card border-secondary border-opacity-10 overflow-hidden">
                        <h2 className="accordion-header">
                          <button
                            className="accordion-button px-4 py-3 bg-transparent text-white"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseChallenge"
                          >
                            <span className="text-primary fw-bold h5 mb-0">The Business Challenge</span>
                          </button>
                        </h2>
                        <div id="collapseChallenge" className="accordion-collapse collapse show" data-bs-parent="#caseStudyAccordion">
                          <div className="accordion-body px-4 pb-4 pt-0">
                            <p className="text-white-50 lh-lg mb-0">{merged.challenge}</p>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {merged.strategy ? (
                      <div className="accordion-item mb-3 v5-glass-card border-secondary border-opacity-10 overflow-hidden">
                        <h2 className="accordion-header">
                          <button
                            className="accordion-button px-4 py-3 bg-transparent text-white"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseStrategy"
                          >
                            <span className="text-primary fw-bold h5 mb-0">Modernization Strategy</span>
                          </button>
                        </h2>
                        <div id="collapseStrategy" className="accordion-collapse collapse show" data-bs-parent="#caseStudyAccordion">
                          <div className="accordion-body px-4 pb-4 pt-0">
                            <p className="text-white-50 lh-lg mb-0">{merged.strategy}</p>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {merged.solutionOverview ? (
                      <div className="accordion-item mb-3 v5-glass-card border-secondary border-opacity-10 overflow-hidden">
                        <h2 className="accordion-header">
                          <button
                            className="accordion-button px-4 py-3 bg-transparent text-white"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseSolution"
                          >
                            <span className="text-primary fw-bold h5 mb-0">Solution Architecture</span>
                          </button>
                        </h2>
                        <div id="collapseSolution" className="accordion-collapse collapse show" data-bs-parent="#caseStudyAccordion">
                          <div className="accordion-body px-4 pb-4 pt-0">
                            <p className="text-white-50 lh-lg mb-0">{merged.solutionOverview}</p>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {merged.resiliency ? (
                      <div className="accordion-item mb-3 v5-glass-card border-secondary border-opacity-10 overflow-hidden">
                        <h2 className="accordion-header">
                          <button
                            className="accordion-button px-4 py-3 bg-transparent text-white"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseResiliency"
                          >
                            <span className="text-primary fw-bold h5 mb-0">Scale &amp; Resiliency</span>
                          </button>
                        </h2>
                        <div id="collapseResiliency" className="accordion-collapse collapse show" data-bs-parent="#caseStudyAccordion">
                          <div className="accordion-body px-4 pb-4 pt-0">
                            <p className="text-white-50 lh-lg mb-0">{merged.resiliency}</p>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {merged.results?.length ? (
                      <div className="accordion-item mb-3 v5-glass-card border-secondary border-opacity-10 overflow-hidden">
                        <h2 className="accordion-header">
                          <button
                            className="accordion-button px-4 py-3 bg-transparent text-white"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseImpact"
                          >
                            <span className="text-primary fw-bold h5 mb-0">Measurable Business Impact</span>
                          </button>
                        </h2>
                        <div id="collapseImpact" className="accordion-collapse collapse show" data-bs-parent="#caseStudyAccordion">
                          <div className="accordion-body px-4 pb-4 pt-0">
                            <div className="row g-3 pt-2">
                              {merged.results.map((r, i) => (
                                <div key={i} className="col-md-6">
                                  <div className="case-study-impact-item d-flex gap-3 align-items-center p-3 rounded-4">
                                    <div className="case-study-impact-item__icon flex-shrink-0 p-2 rounded d-flex align-items-center justify-content-center">
                                      <i className="bi bi-award-fill text-white" />
                                    </div>
                                    <span className="case-study-impact-item__text fw-medium small">{r.result}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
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
                {relatedItems?.length ? (
                  <nav className="case-related-nav ps-lg-4 border-start border-secondary border-opacity-10" aria-label="Related success stories">
                    <p className="case-related-nav__label">Related Success Stories</p>
                    <ul className="case-related-nav__list list-unstyled mb-0">
                      {relatedItems.map((r) => (
                        <li key={r.id} className="case-related-nav__item">
                          <Link href={`/case-studies/${r.slug}`} className="case-related-card">
                            <span className="case-related-card__thumb">
                              <img
                                src={heroImageSrc(
                                  {
                                    heroImage: r.heroImage,
                                    legacyImageUrl: r.legacyImageUrl,
                                  },
                                  serverURL,
                                )}
                                alt=""
                                width={160}
                                height={160}
                                loading="lazy"
                                decoding="async"
                              />
                            </span>
                            <span className="case-related-card__body">
                              <span className="case-related-card__title">{r.title}</span>
                              <span className="case-related-card__meta">{r.industry || ''}</span>
                            </span>
                            <span className="case-related-card__chev" aria-hidden="true">
                              <i className="bi bi-chevron-right" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}

                <div className="detail-sidebar-card mt-4 mt-lg-5 ps-lg-4">
                  <h4 className="mb-4">Technical Info</h4>
                  <div className="d-flex flex-column gap-3">
                    <div>
                      <small className="text-white-50 d-block text-uppercase letter-spacing-1 mb-1">
                        Industry
                      </small>
                      <span className="text-white fw-medium small">{merged.industry}</span>
                    </div>
                    <div>
                      <small className="text-white-50 d-block text-uppercase letter-spacing-1 mb-1">
                        Engagement
                      </small>
                      <span className="text-white fw-medium small">{merged.outcome}</span>
                    </div>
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

                <CaseStudyRequestForm
                  caseStudySlug={merged.slug || ''}
                  legacyHtmlPath={merged.legacyHtmlPath}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
