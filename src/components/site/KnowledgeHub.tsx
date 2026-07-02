'use client'

import Link from 'next/link'

import { resolveBlogPostImageUrl } from '@/lib/mediaUrl'

export type KnowledgeHubArticle = {
  title?: string | null
  badge?: string | null
  href?: string | null
  legacyImageUrl?: string | null
  blogPost?: { slug?: string; title?: string; category?: string; featuredImage?: unknown } | string | null
}

type Props = {
  eyebrow?: string | null
  title?: string | null
  ctaLabel?: string | null
  ctaHref?: string | null
  emptyMessage?: string | null
  articles?: KnowledgeHubArticle[] | null
}

function articleHref(article: KnowledgeHubArticle): string {
  if (article.href) return String(article.href)
  const rel = article.blogPost
  if (rel && typeof rel === 'object' && rel.slug) return `/blogs/${rel.slug}`
  return '/blogs'
}

function articleTitle(article: KnowledgeHubArticle): string {
  if (article.title) return String(article.title)
  const rel = article.blogPost
  if (rel && typeof rel === 'object' && rel.title) return String(rel.title)
  return 'Insight'
}

function articleBadge(article: KnowledgeHubArticle): string {
  if (article.badge) return String(article.badge)
  const rel = article.blogPost
  if (rel && typeof rel === 'object' && rel.category) return String(rel.category)
  return 'Insights'
}

function articleImage(article: KnowledgeHubArticle): string {
  if (article.legacyImageUrl) return String(article.legacyImageUrl)
  const rel = article.blogPost
  if (rel && typeof rel === 'object') {
    const url = resolveBlogPostImageUrl(rel as Record<string, unknown>)
    if (url) return url
  }
  return ''
}

export function KnowledgeHub({ eyebrow, title, ctaLabel, ctaHref, emptyMessage, articles }: Props) {
  const items = Array.isArray(articles) ? articles.filter((a) => articleTitle(a)) : []

  return (
    <section className="sd-insights-section">
      <div className="container">
        <div className="row align-items-end sd-section-header mb-0">
          <div className="col-lg-8">
            {eyebrow ? (
              <span className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
                {eyebrow}
              </span>
            ) : null}
            {title ? (
              <h2 className="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">
                {title}
              </h2>
            ) : null}
          </div>
          {ctaLabel ? (
            <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
              <Link
                href={ctaHref || '/blogs'}
                className="v5-btn-outline text-decoration-none motion-cta-button"
                data-gsap="scaleIn"
                data-gsap-delay="0.18"
                data-gsap-hover="lift"
              >
                {ctaLabel} <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>
          ) : null}
        </div>
        {items.length ? (
          <div className="row g-4 mt-4 align-items-stretch">
            {items.map((article, idx) => {
              const href = articleHref(article)
              const heading = articleTitle(article)
              const image = articleImage(article)
              return (
                <div key={`${heading}-${idx}`} className="col-md-4 d-flex">
                  <article
                    className="sd-insight-card w-100 position-relative"
                    data-gsap="cardReveal"
                    data-gsap-delay={String(Math.min(idx * 0.06, 0.24))}
                    data-gsap-hover="lift"
                  >
                    {image ? (
                      <div className="sd-insight-image">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image} alt={heading} loading="lazy" />
                      </div>
                    ) : null}
                    <div className="sd-insight-body">
                      <span className="sd-insight-badge">{articleBadge(article)}</span>
                      <h3 className="sd-insight-title">{heading}</h3>
                      <Link href={href} className="sd-insight-cta stretched-link">
                        Read Article <i className="bi bi-arrow-right" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="row g-4 mt-4">
            <div className="col-12">
              <p className="text-white-50 mb-0">
                {emptyMessage ||
                  'No articles configured yet. Add articles in this block or publish blog posts with matching tags.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
