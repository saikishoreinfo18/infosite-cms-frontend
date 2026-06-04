import Link from 'next/link'

import { BodyPageClass } from '@/components/site/BodyPageClass'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'

import type { Media, Whitepaper } from '@/payload-types'
import type { Where } from 'payload'

const ITEMS_PER_PAGE = 12

type Search = { topic?: string; page?: string; q?: string }

function isMedia(value: number | Media | null | undefined): value is Media {
  return value != null && typeof value === 'object'
}

function heroMediaUrl(item: Whitepaper): string | undefined {
  const hero = heroMedia(item)
  if (hero) return resolveMediaURL(hero)
  const legacy = (item.legacyImageUrl || '').trim()
  if (legacy.startsWith('http://') || legacy.startsWith('https://')) return legacy
  if (legacy.startsWith('/')) return legacy
  return undefined
}

function heroMedia(item: Whitepaper): Media | null {
  return isMedia(item.heroImage) ? item.heroImage : null
}

async function loadPapers(search: Search) {
  const payload = await getPayloadClient()
  const page = Math.max(1, Number(search.page) || 1)
  const clauses: Where[] = []
  if (search.topic) clauses.push({ topic: { equals: search.topic } })
  const q = (search.q || '').trim()
  if (q) {
    clauses.push({
      or: [
        { title: { contains: q } },
        { excerpt: { contains: q } },
        { topic: { contains: q } },
      ],
    })
  }
  const where: Where = clauses.length === 1 ? clauses[0]! : clauses.length > 1 ? { and: clauses } : {}

  return payload.find({
    collection: 'whitepapers',
    where,
    limit: ITEMS_PER_PAGE,
    page,
    sort: '-publishedAt',
    depth: 1,
  })
}

async function loadTopTopics() {
  const payload = await getPayloadClient()
  const docs = await payload.find({
    collection: 'whitepapers',
    limit: 200,
    sort: 'topic',
    depth: 0,
  })
  const names = Array.from(
    new Set(
      (docs.docs as Array<{ topic?: string }>)
        .map((d) => (d.topic || '').trim())
        .filter(Boolean),
    ),
  )
  const curated = [
    'AWS',
    'Azure',
    'Google Cloud',
    'Databricks',
    'Salesforce',
    'Artificial Intelligence',
    'Data Engineering',
    'Cloud',
  ]
  const merged = [...curated]
  for (const name of names) {
    if (!merged.some((t) => t.toLowerCase() === name.toLowerCase())) merged.push(name)
  }
  return merged.slice(0, 10)
}

export default async function WhitepaperArchivePage({
  searchParams,
}: {
  searchParams: Promise<Search>
}) {
  return <WhitepapersArchive searchParams={searchParams} />
}

async function WhitepapersArchive({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const [papers, topics] = await Promise.all([loadPapers(params), loadTopTopics()])
  const activeTopic = params.topic
  const isFirstPage = (papers.page || 1) === 1 && !params.q
  const docs = papers.docs as Whitepaper[]
  const featured = isFirstPage ? docs[0] : null
  const gridItems = featured ? docs.slice(1) : docs
  const totalPages = papers.totalPages || 1
  const currentPage = papers.page || 1
  const basePath = activeTopic ? `/whitepapers?topic=${encodeURIComponent(activeTopic)}` : '/whitepapers'
  const pageQuery = (n: number) => `${basePath}${basePath.includes('?') ? '&' : '?'}page=${n}`

  return (
    <>
      <BodyPageClass className="insights-page theme-v2-page" />
      <InnerPageHero
        overlay="v5"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Whitepapers' },
        ]}
        tag="RESOURCES"
        title={'Research <span class="text-primary">you can use</span>'}
        titleHtml
        subtitle="Access downloadable whitepapers focused on AI, data, cloud, and business transformation."
      />
      <section className="py-5 insights-main-section theme-v2-section">
        <div className="container py-5">
          <div className="row mb-5">
            <div className="col-lg-12">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-4 p-4 rounded-4 insights-toolbar-panel theme-v2-toolbar">
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <span className="text-white-50 small text-uppercase fw-bold letter-spacing-1">Topic:</span>
                  <div className="btn-group flex-wrap" role="group" aria-label="Filters">
                    <Link
                      href="/whitepapers"
                      className={`v5-btn-outline v5-btn-sm text-decoration-none${
                        !activeTopic ? ' active' : ''
                      }`}
                    >
                      All
                    </Link>
                    {topics.map((topic) => (
                      <Link
                        key={topic}
                        href={`/whitepapers?topic=${encodeURIComponent(topic)}`}
                        className={`v5-btn-outline v5-btn-sm text-decoration-none${
                          activeTopic === topic ? ' active' : ''
                        }`}
                      >
                        {topic}
                      </Link>
                    ))}
                  </div>
                </div>
                <form action="/whitepapers" method="get" className="search-box-premium" role="search">
                  {activeTopic ? <input type="hidden" name="topic" value={activeTopic} /> : null}
                  <input
                    type="search"
                    name="q"
                    defaultValue={params.q || ''}
                    className="form-control bg-transparent text-white border-0 insights-toolbar-search"
                    placeholder="Search whitepapers..."
                    aria-label="Search whitepapers"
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
                        href={`/whitepapers/${featured.slug}`}
                        className="rounded-4 overflow-hidden mb-4 mb-lg-0 shadow-lg d-block"
                      >
                        <div className="ratio ratio-16x9" style={{ background: '#0b1220' }}>
                          {heroMediaUrl(featured) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={heroMediaUrl(featured) || ''}
                              alt={featured.title}
                              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                            />
                          ) : (
                            <div
                              className="w-100 h-100"
                              style={{ background: 'linear-gradient(135deg, rgba(144,35,174,0.35), rgba(15,23,42,0.9))' }}
                            />
                          )}
                        </div>
                      </Link>
                    </div>
                    <div className="col-lg-6 ps-lg-5 text-white">
                      <span className="text-primary fw-bold mb-3 d-block text-uppercase small letter-spacing-1" data-gsap="fadeIn" data-gsap-delay="0.08">
                        {featured.topic || 'Whitepaper'}
                      </span>
                      <h2 className="display-6 fw-bold mb-4" data-gsap="textReveal" data-gsap-delay="0.14">
                        <Link href={`/whitepapers/${featured.slug}`} className="text-white text-decoration-none">
                          {featured.title}
                        </Link>
                      </h2>
                      <p className="text-white-50 mb-4" data-gsap="fadeIn" data-gsap-delay="0.2">{featured.excerpt}</p>
                      <Link
                        href={`/whitepapers/${featured.slug}`}
                        className="v5-btn-primary text-decoration-none motion-cta-button"
                        data-gsap="scaleIn"
                        data-gsap-delay="0.24"
                        data-gsap-hover="lift"
                      >
                        Open Whitepaper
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
                      {heroMediaUrl(item) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={heroMediaUrl(item) || ''}
                          alt={item.title || 'Whitepaper'}
                          loading="lazy"
                          style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                        />
                      ) : (
                        <div
                          className="w-100 h-100"
                          style={{ background: 'linear-gradient(135deg, rgba(144,35,174,0.35), rgba(15,23,42,0.9))' }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="p-4 d-flex flex-column flex-grow-1">
                    <span className="badge bg-primary bg-opacity-20 text-primary mb-3 align-self-start">
                      {item.topic || 'Whitepaper'}
                    </span>
                    <h4 className="text-white fw-bold mb-3 insights-list-title">{item.title}</h4>
                    <p className="text-white-50 small mb-4 insights-list-excerpt">{item.excerpt}</p>
                    <div className="mt-auto d-flex justify-content-start align-items-center pt-3 border-top border-white-10">
                      <Link
                        href={`/whitepapers/${item.slug}`}
                        className="text-primary text-decoration-none fw-bold small stretched-link"
                      >
                        Open <i className="bi bi-arrow-right" aria-hidden="true" />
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
