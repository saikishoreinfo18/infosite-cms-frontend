import {
  resolveBlogPostImageUrl,
  resolveCaseStudyCoverUrl,
  resolveWhitepaperCoverUrl,
} from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

type AnyDoc = Record<string, unknown>

type HomeResources = {
  caseStudy?: AnyDoc
  useCase?: AnyDoc
  blog?: AnyDoc
  whitepaper?: AnyDoc
}

function text(value: unknown): string {
  return String(value || '').trim()
}

function buildImpactCards(resources: HomeResources) {
  const featured = resources.caseStudy
  const blog = resources.blog
  const useCase = resources.useCase
  const whitepaper = resources.whitepaper

  return {
    featuredCard: {
      tag: 'Case study',
      metric: text(featured?.outcome) || 'Workload -40%',
      metricIcon: 'bi-graph-down-arrow',
      title: text(featured?.title) || 'AI Interview Agent Cuts Workload by 40%',
      excerpt:
        text(featured?.excerpt) ||
        'Simplify database management with AWS RDS. We deliver secure, scalable, and cost-efficient relational database solutions with automated backups, performance optimization, and AI-powered insights.',
      href: featured ? `/case-studies/${text(featured.slug)}` : '/case-studies',
      imageUrl: featured
        ? resolveCaseStudyCoverUrl(featured) || '/legacy/images/figma-home/impact-card-main.jpg'
        : '/legacy/images/figma-home/impact-card-main.jpg',
    },
    blogCard: {
      tag: 'Blog',
      title: text(blog?.title) || 'Data Platform Modernization Delays: 5 Risks for Modern Enterprises',
      excerpt:
        text(blog?.excerpt) ||
        'Legacy data platforms slow AI adoption, increase costs and limit scalability. Explore key risks of delaying modernization and how lakehouse architectures solve them.',
      href: blog ? `/blogs/${text(blog.slug)}` : '/blogs',
      imageUrl: blog
        ? resolveBlogPostImageUrl(blog) || '/legacy/images/figma-home/impact-card-top.jpg'
        : '/legacy/images/figma-home/impact-card-top.jpg',
    },
    useCaseCard: {
      tag: 'Use case',
      title: text(useCase?.title) || 'Corporate Travel Meets Convenience',
      excerpt:
        text(useCase?.outcome) ||
        text(useCase?.excerpt) ||
        'One-click, policy-compliant flight booking with 70% faster turnaround',
      href: useCase ? `/case-studies/${text(useCase.slug)}` : '/case-studies',
      imageUrl: useCase
        ? resolveCaseStudyCoverUrl(useCase) || '/legacy/images/figma-home/impact-card-small-1.jpg'
        : '/legacy/images/figma-home/impact-card-small-1.jpg',
    },
    whitepaperCard: {
      tag: 'Whitepaper',
      title: text(whitepaper?.title) || 'AI Intelligence Advancing Better Health',
      excerpt:
        text(whitepaper?.excerpt) || 'AI transforms healthcare with data, automation, and smart analytics.',
      href: whitepaper ? `/whitepapers/${text(whitepaper.slug)}` : '/whitepapers',
      imageUrl: whitepaper
        ? resolveWhitepaperCoverUrl(whitepaper) || '/legacy/images/figma-home/impact-card-small-2.jpg'
        : '/legacy/images/figma-home/impact-card-small-2.jpg',
    },
  }
}

function buildInsightsData(posts: AnyDoc[], whitepaper?: AnyDoc) {
  const featuredPaper = whitepaper
  const sidePosts = posts.slice(0, 2)

  return {
    featured: {
      badge: 'Whitepaper',
      title: text(featuredPaper?.title) || 'Scalable Cloud Data Lake',
      excerpt:
        text(featuredPaper?.excerpt) ||
        'How we helped Ford migrate to multi-cloud infrastructure, reducing costs by 35% while improving agility and innovation speed.',
      href: featuredPaper ? `/whitepapers/${text(featuredPaper.slug)}` : '/whitepapers',
      imageUrl: featuredPaper
        ? resolveWhitepaperCoverUrl(featuredPaper) || '/legacy/images/figma-home/insights-featured.jpg'
        : '/legacy/images/figma-home/insights-featured.jpg',
      ctaLabel: 'Download Now',
    },
    sideCards: sidePosts.map((post) => ({
      badge: 'Blog',
      title: text(post.title) || 'Generative AI for Enterprise: A Strategic Guide',
      excerpt:
        text(post.excerpt) ||
        'Learn how leading enterprises are leveraging Gen AI to transform operations, improve customer experience, and drive innovation.',
      href: `/blogs/${text(post.slug)}`,
      ctaLabel: 'Keep Reading →',
    })),
  }
}

export function hydrateHomeStructuredBlock(
  block: AnyDoc,
  resources: HomeResources,
  posts: AnyDoc[],
): AnyDoc {
  if (!block || typeof block !== 'object') return block

  if (block.blockType === 'homeImpactResources' && block.contentSource !== 'manual') {
    return { ...block, ...buildImpactCards(resources) }
  }

  if (block.blockType === 'homeInsightsStrip' && block.contentSource !== 'manual') {
    return { ...block, ...buildInsightsData(posts, resources.whitepaper) }
  }

  if (block.blockType === 'homeUniqueIp') {
    const accelerators = Array.isArray(block.accelerators) ? block.accelerators : []
    if (accelerators.length) return block
  }

  return block
}

export function mergeGlobalUniqueIpIntoBlock(block: AnyDoc, home: AnyDoc): AnyDoc {
  if (block.blockType !== 'homeUniqueIp') return block
  const accelerators = Array.isArray(block.accelerators) ? block.accelerators : []
  if (accelerators.length) return block

  const fromGlobal = Array.isArray(home.uniqueIpAccelerators) ? home.uniqueIpAccelerators : []
  if (!fromGlobal.length) return block

  return {
    ...block,
    title: text(home.uniqueIpTitle) || block.title,
    lead: text(home.uniqueIpLead) || block.lead,
    accelerators: fromGlobal.map((item: AnyDoc) => ({
      key: item.key,
      label: item.label,
      description: item.description,
      externalHref: item.externalHref,
      mainImage: item.image,
    })),
  }
}

export type { HomeResources }

export function defaultFeaturedImageFallback(): string {
  return resolvePublicAssetUrl('/legacy/images/figma-home/insights-featured.jpg')
}
