import Link from 'next/link'

import { resolveMediaURL } from '@/lib/mediaUrl'

import type { BlogAuthor, BlogPost, BlogTag, Media } from '@/payload-types'

function formatDate(d?: string | null) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

function primaryTag(post: BlogPost): BlogTag | null {
  const tags = (post.tags || []) as Array<number | BlogTag>
  const first = tags.find((t) => t && typeof t === 'object') as BlogTag | undefined
  return first || null
}

function primaryAuthor(post: BlogPost): BlogAuthor | null {
  const authors = (post.authors || []) as Array<number | BlogAuthor>
  const first = authors.find((a) => a && typeof a === 'object') as BlogAuthor | undefined
  return first || null
}

function featureMedia(post: BlogPost): Media | null {
  const feat = post.featureImage as number | Media | null | undefined
  if (feat && typeof feat === 'object') return feat
  const hero = post.heroImage as number | Media | null | undefined
  if (hero && typeof hero === 'object') return hero
  return null
}

/**
 * Compact insights card using the `glass-blog-card` style from the legacy
 * design so archive / tag / author pages stay visually consistent.
 */
export function BlogPostCard({ post }: { post: BlogPost }) {
  const tag = primaryTag(post)
  const media = featureMedia(post)
  const imageUrl = resolveMediaURL(media || undefined)
  const tagLabel = tag?.name || post.category || 'Insight'
  const author = primaryAuthor(post)
  const authorName = author?.name || post.author || 'Info Services'

  return (
    <article className="glass-blog-card h-100 overflow-hidden" data-gsap="cardReveal" data-gsap-hover="lift">
      {imageUrl ? (
        <Link
          href={`/blogs/${post.slug}`}
          className="d-block overflow-hidden"
          style={{ borderRadius: '20px 20px 0 0' }}
        >
          <div className="ratio ratio-16x9" style={{ background: '#0b1220' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={media?.alt || post.title}
              loading="lazy"
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
            />
          </div>
        </Link>
      ) : null}

      <div className="p-4 d-flex flex-column flex-grow-1">
        <span className="badge bg-primary bg-opacity-20 text-primary mb-3 align-self-start">
          {tagLabel}
        </span>
        <h4 className="text-white fw-bold mb-3">
          <Link
            href={`/blogs/${post.slug}`}
            className="text-white text-decoration-none"
          >
            {post.title}
          </Link>
        </h4>
        {post.excerpt ? (
          <p className="text-white-50 small mb-4">{post.excerpt}</p>
        ) : null}

        <div className="mt-auto d-flex justify-content-between align-items-center pt-3 border-top border-white-10">
          <div className="small text-white-50">
            <span>{authorName}</span>
            {post.publishedAt ? (
              <>
                <span className="mx-1">·</span>
                <span>{formatDate(post.publishedAt)}</span>
              </>
            ) : null}
          </div>
          <Link
            href={`/blogs/${post.slug}`}
            className="text-primary text-decoration-none fw-bold small"
          >
            Read More <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
