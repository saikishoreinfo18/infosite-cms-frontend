import Link from 'next/link'

import { BodyPageClass } from '@/components/site/BodyPageClass'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'

import type { CaseStudy, Media } from '@/payload-types'
import type { Where } from 'payload'

const ITEMS_PER_PAGE = 12

type Search = { industry?: string; page?: string; q?: string }

function isMedia(value: number | Media | null | undefined): value is Media {
  return value != null && typeof value === 'object'
}

function heroMedia(item: CaseStudy): Media | null {
  return isMedia(item.heroImage) ? item.heroImage : null
}

async function loadCases(search: Search) {
  const payload = await getPayloadClient()
  const page = Math.max(1, Number(search.page) || 1)
  const where: Where = {}
  if (search.industry) where.industry = { equals: search.industry }
  if (search.q) where.title = { like: search.q }

  return payload.find({
    collection: 'caseStudies',
    where,
    limit: ITEMS_PER_PAGE,
    page,
    sort: '-publishedAt',
    depth: 1,
  })
}

async function loadTopIndustries() {
  const payload = await getPayloadClient()
  const docs = await payload.find({
    collection: 'caseStudies',
    limit: 200,
    sort: 'industry',
    depth: 0,
  })
  const names = Array.from(
    new Set(
      (docs.docs as Array<{ industry?: string }>)
        .map((d) => (d.industry || '').trim())
        .filter(Boolean),
    ),
  )
  return names.slice(0, 4)
}

export default async function CaseStudyArchivePage({
  searchParams,
}: {
  searchParams: Promise<Search>
}) {
  return <CaseStudiesArchive searchParams={searchParams} />
}

async function CaseStudiesArchive({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const [cases, industries] = await Promise.all([loadCases(params), loadTopIndustries()])

  const activeIndustry = params.industry
  const isFirstPage = (cases.page || 1) === 1 && !params.q
  const docs = cases.docs as CaseStudy[]
  const featured = isFirstPage ? docs[0] : null
  const gridItems = featured ? docs.slice(1) : docs
  const totalPages = cases.totalPages || 1
  const currentPage = cases.page || 1
  const basePath = activeIndustry ? `/case-studies?industry=${encodeURIComponent(activeIndustry)}` : '/case-studies'
  const pageQuery = (n: number) => `${basePath}${basePath.includes('?') ? '&' : '?'}page=${n}`

  return (
    <>
      <BodyPageClass className="insights-page theme-v2-page" />
      <InnerPageHero
        overlay="v5"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Case Studies' },
        ]}
        tag="SUCCESS STORIES"
        title={'Outcomes <span class="text-primary">that Matter</span>'}
        titleHtml
        subtitle="Explore real-world client engagements delivered across AI, cloud, data, and enterprise modernization programs."
      />
      <section className="py-5 insights-main-section theme-v2-section">
        <div className="container py-5">
          <div className="row mb-5">
            <div className="col-lg-12">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-4 p-4 rounded-4 insights-toolbar-panel theme-v2-toolbar">
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <span className="text-white-50 small text-uppercase fw-bold letter-spacing-1">Industry:</span>
                  <div className="btn-group flex-wrap" role="group" aria-label="Filters">
                    <Link
                      href="/case-studies"
                      className={`v5-btn-outline v5-btn-sm text-decoration-none${
                        !activeIndustry ? ' active' : ''
                      }`}
                    >
                      All
                    </Link>
                    {industries.map((industry) => (
                      <Link
                        key={industry}
                        href={`/case-studies?industry=${encodeURIComponent(industry)}`}
                        className={`v5-btn-outline v5-btn-sm text-decoration-none${
                          activeIndustry === industry ? ' active' : ''
                        }`}
                      >
                        {industry}
                      </Link>
                    ))}
                  </div>
                </div>
                <form action="/case-studies" method="get" className="search-box-premium" role="search">
                  {activeIndustry ? <input type="hidden" name="industry" value={activeIndustry} /> : null}
                  <input
                    type="search"
                    name="q"
                    defaultValue={params.q || ''}
                    className="form-control bg-transparent text-white border-0 insights-toolbar-search"
                    placeholder="Search case studies..."
                    aria-label="Search case studies"
                  />
                  <button type="submit" className="btn btn-link p-0 m-0 border-0" aria-label="Search">
                    <i className="bi bi-search text-primary" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {featured ? (
            <div className="row g-4 mb-4">
              <div className="col-lg-12">
                <div className="glass-blog-card-featured theme-v2-card p-4 p-lg-5" data-gsap="cardReveal" data-gsap-hover="lift">
                  <div className="row align-items-center">
                    <div className="col-lg-6">
                      <Link
                        href={`/case-studies/${featured.slug}`}
                        className="rounded-4 overflow-hidden mb-4 mb-lg-0 shadow-lg d-block"
                      >
                        <div className="ratio ratio-16x9" style={{ background: '#0b1220' }}>
                          {resolveMediaURL(heroMedia(featured) || undefined) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={resolveMediaURL(heroMedia(featured) || undefined) || ''}
                              alt={featured.title}
                              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                            />
                          ) : (
                            <div
                              className="w-100 h-100"
                              style={{ background: 'linear-gradient(135deg, rgba(59,150,255,0.35), rgba(15,23,42,0.9))' }}
                            />
                          )}
                        </div>
                      </Link>
                    </div>
                    <div className="col-lg-6 ps-lg-5 text-white">
                      <span className="text-primary fw-bold mb-3 d-block text-uppercase small letter-spacing-1" data-gsap="fadeIn" data-gsap-delay="0.08">
                        {featured.industry || 'Case Study'}
                      </span>
                      <h2 className="display-6 fw-bold mb-4" data-gsap="textReveal" data-gsap-delay="0.14">
                        <Link href={`/case-studies/${featured.slug}`} className="text-white text-decoration-none">
                          {featured.title}
                        </Link>
                      </h2>
                      <p className="text-white-50 mb-4" data-gsap="fadeIn" data-gsap-delay="0.2">{featured.excerpt}</p>
                      <Link
                        href={`/case-studies/${featured.slug}`}
                        className="v5-btn-primary text-decoration-none motion-cta-button"
                        data-gsap="scaleIn"
                        data-gsap-delay="0.24"
                        data-gsap-hover="lift"
                      >
                        View Full Case Study
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="row g-4">
            {gridItems.map((item, idx) => (
              <div key={item.id} className="col-lg-4 col-md-6 d-flex">
                <article
                  className="glass-blog-card theme-v2-card insights-list-card h-100 w-100 overflow-hidden position-relative"
                  data-gsap="cardReveal"
                  data-gsap-delay={String(Math.min(idx * 0.05, 0.25))}
                  data-gsap-hover="lift"
                >
                  <div className="d-block overflow-hidden" style={{ borderRadius: '20px 20px 0 0' }}>
                    <div className="ratio ratio-16x9" style={{ background: '#0b1220' }}>
                      {resolveMediaURL(heroMedia(item) || undefined) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={resolveMediaURL(heroMedia(item) || undefined) || ''}
                          alt={item.title || 'Case study'}
                          loading="lazy"
                          style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                        />
                      ) : (
                        <div
                          className="w-100 h-100"
                          style={{ background: 'linear-gradient(135deg, rgba(59,150,255,0.35), rgba(15,23,42,0.9))' }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="p-4 d-flex flex-column flex-grow-1">
                    <span className="badge bg-primary bg-opacity-20 text-primary mb-3 align-self-start">
                      {item.industry || 'Case Study'}
                    </span>
                    <h4 className="text-white fw-bold mb-3 insights-list-title">{item.title}</h4>
                    <p className="text-white-50 small mb-4 insights-list-excerpt">{item.excerpt}</p>
                    <div className="mt-auto d-flex justify-content-start align-items-center pt-3 border-top border-white-10">
                      <Link
                        href={`/case-studies/${item.slug}`}
                        className="text-primary text-decoration-none fw-bold small stretched-link"
                      >
                        View Detail <i className="bi bi-arrow-right" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>

          {totalPages > 1 ? (
            <nav className="blog-pagination mt-5 d-flex justify-content-center align-items-center gap-3" aria-label="Pagination">
              {currentPage > 1 ? (
                <Link
                  href={pageQuery(currentPage - 1)}
                  className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                  data-gsap="scaleIn"
                  data-gsap-hover="lift"
                >
                  <i className="bi bi-arrow-left" aria-hidden="true" />
                  Previous
                </Link>
              ) : null}
              <span className="text-white-50 small">
                Page {currentPage} of {totalPages}
              </span>
              {currentPage < totalPages ? (
                <Link
                  href={pageQuery(currentPage + 1)}
                  className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                  data-gsap="scaleIn"
                  data-gsap-hover="lift"
                >
                  Next
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </section>
    </>
  )
}
