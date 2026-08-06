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
      tag: 'HI Tech',
      metric: 'Cost -40%',
      metricIcon: 'bi-graph-down-arrow',
      title: 'AI Agent for Interviews that Delivers 40% less workload & Faster Scheduling',
      excerpt:
        'Alex is an AI-driven Level 1 Interview Agent designed to automate the initial stages of the hiring process. It conducts standardized candidate screenings and coordinates interviews, easing the burden on HR teams.',
      href: 'https://www.infoservices.com/case-studies/ai-interview-agent-for-smarter-hiring',
      imageUrl: featured
        ? resolveCaseStudyCoverUrl(featured) || '/legacy/images/figma-home/impact-card-main.jpg'
        : '/legacy/images/figma-home/impact-card-main.jpg',
    },
    blogCard: {
      title: blog ? text(blog.title) : 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer',
      excerpt: 'In a transformative collaboration, Info Services partnered with the American multinational automobile manufacturer to orchestrate a seamless migration from on-premises and PCF-based applications to the Google Cloud Platform (GCP).',
      href: 'https://www.infoservices.com/case-studies/gcp',
      imageUrl: blog
        ? resolveBlogPostImageUrl(blog) || '/legacy/images/figma-home/impact-card-top.jpg'
        : '/legacy/images/figma-home/impact-card-top.jpg',
    },
    useCaseCard: {
      title: text(useCase?.title) || 'Scalable & Secure Software-defined Vehicle Infrastructure for an Auto Manufacturer by Info Services',
      excerpt: 'Info Services collaborated with a multinational automobile company to establish a robust and scalable cloud infrastructure on the Microsoft Azure platform for processing and overseeing data from software-defined vehicles.',
      href: 'https://www.infoservices.com/case-studies/Software-defined-Vehicle-Infrastructure-for-an-Auto-Manufacturer',
      imageUrl: useCase
        ? resolveCaseStudyCoverUrl(useCase) || '/legacy/images/figma-home/impact-card-small-1.jpg'
        : '/legacy/images/figma-home/impact-card-small-1.jpg',
    },
    whitepaperCard: {
      tag: '',
      title: text(whitepaper?.title) || 'Transforming Decision-Making and Workflow Automation Using Intelligent, Reasoning-Based Agents',
      excerpt: 'This case study highlights the migration of data engineering pipelines from a combination of AWS EMR and Snowflake architecture to a unified Databricks platform.',
      href: 'https://www.infoservices.com/case-studies/Transforming-Data-Engineering-with-Databricks-for-a-Leading-Media-and-Entertainment',
      imageUrl: whitepaper
        ? resolveWhitepaperCoverUrl(whitepaper) || '/legacy/images/figma-home/impact-card-small-2.jpg'
        : '/legacy/images/figma-home/impact-card-small-2.jpg',
    },
  }
}

function buildInsightsData(_posts: AnyDoc[]) {
  return {
    featured: {
      badge: 'Whitepaper',
      title: 'Scalable Cloud Data Lake',
      excerpt:
        'How we helped Ford migrate to multi-cloud infrastructure, reducing costs by 35% while improving agility and innovation speed.',
      href: 'https://infoservices-website-assets.s3.us-east-1.amazonaws.com/whitepapers/scalable-cloud-data-lake.pdf',
      imageUrl: '/legacy/images/figma-home/whitepaper-cover.png',
      ctaLabel: 'Download Now',
    },
    sideCards: [
      {
        badge: 'Blog',
        title: 'How to Cut AWS AI Costs After Implementation',
        excerpt:
          'AWS AI Cost Leaks Draining Your Budget After Implementation and the Structured Fixes for Each One',
        href: 'https://www.infoservices.com/blogs/how-to-stop-wasting-money-on-aws-ai-cost-optimisation',
        ctaLabel: 'Keep Reading →',
      },
      {
        badge: 'Blog',
        title: 'AWS Generative AI Implementation: What It Builds, What It Costs, and How Long It Takes',
        excerpt: 'Seven Use Cases, Three Cost Tiers, Three Deployment Phases',
        href: 'https://www.infoservices.com/blogs/aws-generative-ai-implementation-cost',
        ctaLabel: 'Keep Reading →',
      },
    ],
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
    return { ...block, ...buildInsightsData(posts) }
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
