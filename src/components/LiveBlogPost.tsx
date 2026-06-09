'use client'

import { useLivePreview } from '@payloadcms/live-preview-react'

import { InnerPageHero } from '@/components/site/InnerPageHero'
import { LexicalContent } from '@/components/LexicalContent'
import { resolveMediaURL } from '@/lib/mediaUrl'

import type { BlogAuthor, BlogPost, BlogTag, Media } from '@/payload-types'
type RelatedBlog = {
  id?: number | string
  slug?: string | null
  title?: string | null
  category?: string | null
  tags?: Array<number | BlogTag> | null
  featureImage?: number | Media | null
  heroImage?: number | Media | null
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
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

function isObject<T>(value: T | number | null | undefined): value is T {
  return value != null && typeof value === 'object'
}

function pickAuthor(post: BlogPost): BlogAuthor | null {
  const authors = (post.authors || []) as Array<number | BlogAuthor>
  const first = authors.find((a) => isObject<BlogAuthor>(a)) as BlogAuthor | undefined
  if (first) return first
  if (post.author) return { name: post.author } as BlogAuthor
  return null
}

function pickTags(post: BlogPost): BlogTag[] {
  return ((post.tags || []) as Array<number | BlogTag>).filter((t): t is BlogTag => isObject<BlogTag>(t))
}

function pickFeatureImage(post: BlogPost): Media | null {
  const feat = post.featureImage as number | Media | null | undefined
  if (isObject<Media>(feat)) return feat
  const hero = post.heroImage as number | Media | null | undefined
  if (isObject<Media>(hero)) return hero
  return null
}

/** Fallback body when rich text is empty (mirrors blog-detail.php). */
const DEFAULT_ARTICLE = `
                    <p class="lead text-white">Organizations across industries are under pressure to reduce cost, improve customer and employee experience, and move faster.</p>
                    <h3>The business context</h3>
                    <p>Organizations across industries are under pressure to reduce cost, improve customer and employee experience, and move faster. The stories we share here are based on real engagements—with names and figures anonymized where requested—to illustrate what's possible when technology and process change are aligned with clear business outcomes.</p>
                    <h3>What we did</h3>
                    <p>We worked alongside the client's teams to design and implement solutions that addressed root causes rather than symptoms. That meant integrating systems, introducing automation where it added the most value, and building in governance and measurement from the start.</p>
                    <h3>Results and lessons</h3>
                    <p>The outcomes you see in the headline came from a combination of technology choices, process redesign, and change management. The main lesson: start with a well-defined problem and success metrics, then iterate.</p>
                    <h3>Next steps</h3>
                    <p>If your organization is facing similar challenges, we'd be glad to discuss how we can help. <a href="/#contact" class="text-info">Get in touch</a> to start the conversation.</p>
`

function pickRelatedThumb(item: RelatedBlog): string {
  const feat = item.featureImage
  if (feat && typeof feat === 'object') {
    const u = resolveMediaURL(feat)
    if (u) return u
  }
  const hero = item.heroImage
  if (hero && typeof hero === 'object') {
    const u = resolveMediaURL(hero)
    if (u) return u
  }
  return 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=320'
}

export function LiveBlogPost({
  initialData,
  relatedItems = [],
  serverURL,
}: {
  initialData: BlogPost
  relatedItems?: RelatedBlog[]
  serverURL: string
}) {
  const { data } = useLivePreview<BlogPost>({ initialData, serverURL, depth: 2 })
  const title = data.title || 'Article'
  const author = pickAuthor(data)
  const tags = pickTags(data)
  const featureImage = pickFeatureImage(data)
  const featureImageUrl = resolveMediaURL(featureImage || undefined)
  const authorName = author?.name || (data as { author?: string | null }).author || 'Info Services'
  const displayCategory = tags[0]?.name || data.category || undefined

  const meta = authorName || data.publishedAt
    ? `<div class="inner-hero-meta"><span>${esc(authorName)}</span><span class="inner-hero-meta-sep">·</span><span>${esc(formatDate(data.publishedAt))}</span>${
        data.readingTime
          ? `<span class="inner-hero-meta-sep">·</span><span>${esc(String(data.readingTime))} min read</span>`
          : ''
      }</div>`
    : undefined

  const hasLexical =
    data.content && typeof data.content === 'object' && (data.content as { root?: unknown }).root != null

  return (
    <div className="cms-page-content">
      <InnerPageHero
        overlay="v5"
        backgroundType={featureImageUrl ? 'image' : 'video'}
        image={featureImageUrl || undefined}
        imageAlt={featureImage?.alt || title}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Insights', href: '/blogs' },
          { label: 'Article' },
        ]}
        tag={displayCategory}
        title={title}
        subtitle={data.excerpt || undefined}
        metaHtml={meta}
      />
      <section className="detail-section insights-main-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              {featureImageUrl ? (
                <figure className="detail-feature-image mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featureImageUrl} alt={featureImage?.alt || title} className="img-fluid rounded" />
                  {data.seo?.featureImageCaption ? (
                    <figcaption className="small text-white-50 mt-2">{data.seo.featureImageCaption}</figcaption>
                  ) : null}
                </figure>
              ) : null}

              <div className="detail-body">
                {hasLexical ? (
                  <LexicalContent data={data.content} />
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: DEFAULT_ARTICLE }} />
                )}
              </div>

              {tags.length ? (
                <div className="detail-tags mt-4">
                  {tags.map((tag) => (
                    <a
                      key={tag.id}
                      href={`/blogs/tag/${tag.slug}`}
                      className="badge me-2 mb-2 text-decoration-none"
                      style={{
                        background: 'rgba(255,255,255,0.08)',
                        color: 'var(--site-body-text, #e2e8f0)',
                        padding: '0.5rem 0.75rem',
                      }}
                    >
                      #{tag.name}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="col-lg-4">
              <div className="case-sidebar-fixed-wrap mt-5 mt-lg-0">
                {author ? (
                  <div className="detail-sidebar-card">
                    <h4>Author</h4>
                    {author.slug ? (
                      <a
                        href={`/blogs/author/${author.slug}`}
                        className="d-flex align-items-center gap-3 text-decoration-none mb-2"
                      >
                        {resolveMediaURL(author.profileImage || undefined) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resolveMediaURL(author.profileImage || undefined)}
                            alt={author.name || ''}
                            width={56}
                            height={56}
                            style={{ borderRadius: '50%', objectFit: 'cover' }}
                          />
                        ) : null}
                        <span className="text-white">{author.name}</span>
                      </a>
                    ) : (
                      <p className="mb-0 text-white">{authorName}</p>
                    )}
                    {author.bio ? <p className="small text-white-50 mb-2">{author.bio}</p> : null}
                    <p className="small text-white-50 mb-0">{formatDate(data.publishedAt)}</p>
                  </div>
                ) : (
                  <div className="detail-sidebar-card">
                    <h4>Author</h4>
                    <p className="mb-0 text-white">{authorName}</p>
                    <p className="small text-white-50 mb-0">{formatDate(data.publishedAt)}</p>
                  </div>
                )}

                {relatedItems.length ? (
                  <nav
                    className="case-related-nav ps-lg-4 border-start border-secondary border-opacity-10 mt-4"
                    aria-label="Latest insights"
                  >
                    <p className="case-related-nav__label">Latest Insights</p>
                    <ul className="case-related-nav__list list-unstyled mb-0">
                      {relatedItems.map((item) => (
                        <li key={item.id || item.slug} className="case-related-nav__item">
                          <a href={`/blogs/${item.slug}`} className="case-related-card">
                            <span className="case-related-card__thumb">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={pickRelatedThumb(item)}
                                alt=""
                                width={160}
                                height={160}
                                loading="lazy"
                                decoding="async"
                              />
                            </span>
                            <span className="case-related-card__body">
                              <span className="case-related-card__title">{item.title}</span>
                              <span className="case-related-card__meta">
                                {item.category ||
                                  ((item.tags || [])
                                    .filter((t): t is BlogTag => typeof t === 'object')
                                    .map((t) => t.name)
                                    .filter(Boolean)[0] ||
                                    'Insights')}
                              </span>
                            </span>
                            <span className="case-related-card__chev" aria-hidden="true">
                              <i className="bi bi-chevron-right" />
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}
                </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
