import Link from 'next/link'

import { BlogAuthorFilter } from '@/components/site/BlogAuthorFilter'
import { BlogPostCard } from '@/components/site/BlogPostCard'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { buildPublishedPostsByAuthorSlugWhere } from '@/lib/blogAuthorFilter'
import { getPayloadClient } from '@/lib/payload'
import { resolveMediaURL } from '@/lib/mediaUrl'

import type { Where } from 'payload'

import type { BlogAuthor, BlogPost, BlogTag, Media } from '@/payload-types'

const POSTS_PER_PAGE = 12

type Search = { tag?: string; category?: string; author?: string; page?: string; q?: string }

const BLOG_CATEGORY_FILTERS = [
  'Salesforce',
  'Databricks',
  'Google Cloud',
  'Azure',
  'AWS',
  'Artificial Intelligence',
  'ServiceNow',
  'SAP',
] as const

function isObject<T>(value: T | number | null | undefined): value is T {
  return value != null && typeof value === 'object'
}

function primaryTag(post: BlogPost): BlogTag | null {
  const tags = (post.tags || []) as Array<number | BlogTag>
  const first = tags.find((t): t is BlogTag => isObject<BlogTag>(t))
  return first || null
}

function primaryAuthor(post: BlogPost): BlogAuthor | null {
  const authors = (post.authors || []) as Array<number | BlogAuthor>
  const first = authors.find((a): a is BlogAuthor => isObject<BlogAuthor>(a))
  return first || null
}

function featureMedia(post: BlogPost): Media | null {
  const feat = post.featureImage as number | Media | null | undefined
  if (isObject<Media>(feat)) return feat
  const hero = post.heroImage as number | Media | null | undefined
  if (isObject<Media>(hero)) return hero
  return null
}

function formatDate(d?: string | null) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

async function loadAuthors() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'blogAuthors',
    limit: 100,
    sort: 'name',
    depth: 0,
  })
  return result.docs as BlogAuthor[]
}

async function loadPosts(search: Search, activeAuthor?: BlogAuthor | null) {
  const payload = await getPayloadClient()
  const page = Math.max(1, Number(search.page) || 1)

  if (search.author) {
    return payload.find({
      collection: 'blogPosts',
      where: buildPublishedPostsByAuthorSlugWhere(
        search.author,
        activeAuthor?.slug === search.author ? activeAuthor.name : undefined,
      ),
      limit: POSTS_PER_PAGE,
      page,
      sort: '-publishedAt',
      depth: 2,
    })
  }

  const clauses: Where[] = [{ status: { equals: 'published' } }]
  if (search.tag) clauses.push({ 'tags.slug': { equals: search.tag } })
  if (search.category) {
    const aliases: Record<string, string[]> = {
      'Google Cloud': ['Google Cloud', 'GCP'],
      'Artificial Intelligence': ['Artificial Intelligence', 'Generative AI'],
      'Data Engineering': ['Data Engineering', 'Data Engineering & Analytics'],
    }
    const values = aliases[search.category] || [search.category]
    clauses.push(
      values.length === 1 ? { category: { equals: values[0] } } : { category: { in: values } },
    )
  }
  const q = (search.q || '').trim()
  if (q) {
    clauses.push({
      or: [
        { title: { contains: q } },
        { excerpt: { contains: q } },
        { category: { contains: q } },
      ],
    })
  }
  const where: Where = clauses.length === 1 ? clauses[0]! : { and: clauses }

  return payload.find({
    collection: 'blogPosts',
    where,
    limit: POSTS_PER_PAGE,
    page,
    sort: '-publishedAt',
    depth: 2,
  })
}

async function loadTopTags() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'blogTags',
    where: { visibility: { equals: 'public' } },
    limit: 50,
    sort: 'name',
    depth: 0,
  })
  return result.docs as BlogTag[]
}

export default async function BlogArchivePage({
  searchParams,
}: {
  searchParams: Promise<Search>
}) {
  const params = await searchParams
  const authors = await loadAuthors()
  const activeAuthorSlug = params.author
  const activeAuthor = activeAuthorSlug
    ? authors.find((author) => author.slug === activeAuthorSlug) || null
    : null
  const [posts, tags] = await Promise.all([loadPosts(params, activeAuthor), loadTopTags()])

  const activeTagSlug = params.tag
  const activeCategory = params.category
  const activeTag = activeTagSlug ? tags.find((t) => t.slug === activeTagSlug) : null
  const isFirstPage =
    (posts.page || 1) === 1 && !params.q && !activeCategory && !activeAuthorSlug

  const heroTitle = activeAuthor
    ? `${activeAuthor.name} <span class="text-primary">Insights</span>`
    : activeCategory
      ? `${activeCategory} <span class="text-primary">Insights</span>`
      : activeTag
        ? `${activeTag.name} <span class="text-primary">Insights</span>`
        : 'Intelligence <span class="text-primary">Defined</span> by Impact.'
  const heroSubtitle =
    activeAuthor?.bio ||
    activeTag?.description ||
    (activeCategory
      ? `Explore published insights focused on ${activeCategory}.`
      : activeAuthor
        ? `All published insights by ${activeAuthor.name}.`
        : 'Stay ahead with the latest industry insights, strategic technology trends, and real-world success stories from the front lines of digital transformation.')

  const postsDocs = posts.docs as BlogPost[]
  const featured = isFirstPage ? postsDocs[0] : null
  const gridPosts = featured ? postsDocs.slice(1) : postsDocs

  const totalPages = posts.totalPages || 1
  const currentPage = posts.page || 1
  const basePath = activeAuthorSlug
    ? `/blogs?author=${encodeURIComponent(activeAuthorSlug)}`
    : activeCategory
      ? `/blogs?category=${encodeURIComponent(activeCategory)}`
      : activeTagSlug
        ? `/blogs?tag=${encodeURIComponent(activeTagSlug)}`
        : '/blogs'
  const pageQuery = (n: number) => `${basePath}${basePath.includes('?') ? '&' : '?'}page=${n}`

  const toolbarTags = tags.slice(0, 4)

  return (
    <>
      <BodyPageClass className="insights-page theme-v2-page" />
      <InnerPageHero
        overlay="v5"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Insights', href: activeTag || activeAuthor ? '/blogs' : undefined },
          ...(activeAuthor ? [{ label: activeAuthor.name }] : []),
          ...(activeTag && !activeAuthor ? [{ label: activeTag.name }] : []),
        ]}
        tag="NEWSROOM & PERSPECTIVES"
        title={heroTitle}
        titleHtml
        subtitle={heroSubtitle}
        video="/legacy/images/media/Banner1.mp4"
      />

      <section className="py-5 insights-main-section theme-v2-section">
        <div className="container py-5">
          <div className="row mb-5">
            <div className="col-lg-12">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-4 p-4 rounded-4 insights-toolbar-panel theme-v2-toolbar">
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <span className="text-white-50 small text-uppercase fw-bold letter-spacing-1">
                    Filter by:
                  </span>
                  <div className="btn-group flex-wrap" role="group" aria-label="Filters">
                    <Link
                      href="/blogs"
                      className={`v5-btn-outline v5-btn-sm text-decoration-none${
                        !activeTagSlug && !activeCategory && !activeAuthorSlug ? ' active' : ''
                      }`}
                    >
                      All
                    </Link>
                    {BLOG_CATEGORY_FILTERS.map((name) => (
                      <Link
                        key={name}
                        href={`/blogs?category=${encodeURIComponent(name)}`}
                        className={`v5-btn-outline v5-btn-sm text-decoration-none${
                          activeCategory === name ? ' active' : ''
                        }`}
                      >
                        {name}
                      </Link>
                    ))}
                  </div>
                </div>
                <BlogAuthorFilter
                  authors={authors.map((author) => ({ slug: author.slug, name: author.name }))}
                  activeSlug={activeAuthorSlug}
                />
                <form
                  action="/blogs"
                  method="get"
                  className="search-box-premium"
                  role="search"
                >
                  {activeTagSlug ? (
                    <input type="hidden" name="tag" value={activeTagSlug} />
                  ) : null}
                  {activeCategory ? (
                    <input type="hidden" name="category" value={activeCategory} />
                  ) : null}
                  {activeAuthorSlug ? (
                    <input type="hidden" name="author" value={activeAuthorSlug} />
                  ) : null}
                  <input
                    type="search"
                    name="q"
                    defaultValue={params.q || ''}
                    className="form-control bg-transparent text-white border-0 insights-toolbar-search"
                    placeholder="Search insights..."
                    aria-label="Search insights"
                  />
                  <button
                    type="submit"
                    className="btn btn-link p-0 m-0 border-0"
                    aria-label="Search"
                  >
                    <i className="bi bi-search text-primary" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {postsDocs.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-white-50">No insights matched your filters. Try clearing them.</p>
              <Link
                href="/blogs"
                className="v5-btn-outline v5-btn-sm text-decoration-none motion-cta-button"
                data-gsap="scaleIn"
                data-gsap-hover="lift"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="row g-4" id="blogGrid">
              {featured ? (
                <FeaturedCard post={featured} />
              ) : null}
              {gridPosts.map((post) => (
                <div key={post.id} className="col-lg-4 col-md-6 d-flex">
                  <BlogPostCard post={post} />
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 ? (
            <nav
              className="blog-pagination mt-5 d-flex justify-content-center align-items-center gap-3"
              aria-label="Pagination"
            >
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

function FeaturedCard({ post }: { post: BlogPost }) {
  const tag = primaryTag(post)
  const author = primaryAuthor(post)
  const media = featureMedia(post)
  const imageUrl = resolveMediaURL(media || undefined)
  const authorName = author?.name || post.author || 'Info Services'
  const authorAvatar = resolveMediaURL(author?.profileImage || undefined)

  return (
    <div className="col-lg-12 mb-4">
      <div className="glass-blog-card-featured theme-v2-card p-4 p-lg-5" data-gsap="cardReveal" data-gsap-hover="lift">
        <div className="row align-items-center">
          <div className="col-lg-6">
            {imageUrl ? (
              <Link
                href={`/blogs/${post.slug}`}
                className="rounded-4 overflow-hidden mb-4 mb-lg-0 shadow-lg d-block"
              >
                <div className="ratio ratio-16x9" style={{ background: '#0b1220' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={media?.alt || post.title}
                    style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                  />
                </div>
              </Link>
            ) : (
              <div
                className="rounded-4 mb-4 mb-lg-0"
                style={{ background: 'linear-gradient(135deg, #1f2a44, #0f172a)', aspectRatio: '16/9' }}
              />
            )}
          </div>
          <div className="col-lg-6 ps-lg-5 text-white">
            <span className="text-primary fw-bold mb-3 d-block text-uppercase small letter-spacing-1" data-gsap="fadeIn" data-gsap-delay="0.08">
              {tag?.name || post.category || 'Featured'}
            </span>
            <h2 className="display-6 fw-bold mb-4" data-gsap="textReveal" data-gsap-delay="0.14">
              <Link
                href={`/blogs/${post.slug}`}
                className="text-white text-decoration-none"
              >
                {post.title}
              </Link>
            </h2>
            {post.excerpt ? (
              <p className="text-white-50 mb-4" data-gsap="fadeIn" data-gsap-delay="0.2">{post.excerpt}</p>
            ) : null}
            <div className="d-flex align-items-center gap-3 mb-4">
              <div
                className="author-img d-flex align-items-center justify-content-center"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'rgba(78, 143, 255, 0.1)',
                }}
              >
                {authorAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={authorAvatar}
                    alt={authorName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <i className="bi bi-person-circle fs-3 text-primary" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="mb-0 fw-bold">
                  {author?.slug ? (
                    <Link
                      href={`/blogs/author/${author.slug}`}
                      className="text-white text-decoration-none"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    authorName
                  )}
                </p>
                <p className="mb-0 text-white-50 small">
                  {formatDate(post.publishedAt)}
                  {post.readingTime ? ` · ${post.readingTime} min read` : ''}
                </p>
              </div>
            </div>
            <Link
              href={`/blogs/${post.slug}`}
              className="v5-btn-primary text-decoration-none motion-cta-button"
              data-gsap="scaleIn"
              data-gsap-delay="0.24"
              data-gsap-hover="lift"
            >
              Read Full Insight
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export const metadata = {
  title: 'Insights',
  description:
    'Perspectives, engineering notes, and playbooks from the Info Services team.',
}
