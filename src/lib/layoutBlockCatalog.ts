import type { LayoutBlockMeta } from '@/lib/layoutRegistry'
import { LAYOUT_BLOCK_REGISTRY } from '@/lib/layoutRegistry'
import { getDefaultHomeStructuredLayout } from '@/lib/homeBlockDefaults'

export type LayoutBlockCatalogEntry = LayoutBlockMeta & {
  adminWhere: string
  fields: Array<{ name: string; type: string; description: string }>
  sampleBlock: Record<string, unknown>
}

const SAMPLE_METRICS = {
  blockType: 'metricsBar',
  items: [
    { value: '2.4M+', label: 'Annual OPEX Saved', description: 'Measured delivery impact' },
    { value: '85%', label: 'Manual Effort Reduced', description: 'Automated workflows' },
    { value: '3.5x', label: 'Delivery Speed', description: 'Faster release cycles' },
    { value: '90%', label: 'Risk Mitigation', description: 'Lower incident cost' },
  ],
}

const SAMPLE_CASE_STUDIES = {
  blockType: 'caseStudiesRow',
  eyebrow: 'Client Impact',
  title: 'Case Studies',
  ctaLabel: 'View All Case Studies',
  ctaHref: '/case-studies',
  cards: [
    {
      title: 'AI Agent for Interviews that Delivers 40% less workload & Faster Scheduling',
      tag: 'HR Tech',
      href: '/case-studies/ai-interview-agent-for-smarter-hiring',
      legacyImageUrl: '/legacy/images/figma-home/impact-card-main.jpg',
    },
    {
      title: 'Corporate Travel Meets Convenience',
      tag: 'Travel',
      href: '/case-studies',
      legacyImageUrl: '/legacy/images/figma-home/impact-card-small-1.jpg',
    },
    {
      title: 'Data Platform Modernization',
      tag: 'Data Engineering',
      href: '/case-studies',
      legacyImageUrl: '/legacy/images/figma-home/impact-card-small-2.jpg',
    },
  ],
}

const SAMPLE_INDUSTRY = {
  blockType: 'industryFocus',
  eyebrow: 'Industry Focus',
  title: 'Tailored Solutions',
  ctaLabel: 'Explore All Industries',
  ctaHref: '/industries',
  panelTag: 'Industry blueprint',
  panelTitle: 'Tailored solutions aligned to business outcomes',
  panelLead: 'Sector-specific focus areas and implementation themes.',
  tabs: [
    { tabKey: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill' },
    { tabKey: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill' },
    { tabKey: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse' },
  ],
  bullets: [{ text: 'Outcome-led roadmaps aligned to KPIs.' }, { text: 'Repeatable delivery accelerators.' }],
}

const SAMPLE_KNOWLEDGE = {
  blockType: 'knowledgeHub',
  eyebrow: 'Knowledge Hub',
  title: 'Latest blogs and expert perspectives',
  ctaLabel: 'All Articles',
  ctaHref: '/blogs',
  articles: [
    {
      title: 'Data Platform Modernization Delays',
      badge: 'Blog',
      href: '/blogs',
    },
    {
      title: 'Generative AI for Enterprise',
      badge: 'Blog',
      href: '/blogs',
    },
    {
      title: 'Scalable Cloud Data Lake',
      badge: 'Whitepaper',
      href: '/whitepapers',
    },
  ],
}

const HOME_DEFAULT_SAMPLES = Object.fromEntries(
  getDefaultHomeStructuredLayout().map((block) => [block.blockType, block]),
)

const SAMPLE_BLOCKS: Record<string, Record<string, unknown>> = {
  ...HOME_DEFAULT_SAMPLES,
  hero: {
    blockType: 'hero',
    overlay: 'v5',
    eyebrow: 'CAPABILITY',
    title: 'Sample Hero Title',
    subtitle: 'Subtitle copy for the hero section.',
    backgroundType: 'image',
    backgroundImageUrl: '/generic-banner.jpg',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Sample' }],
    ctas: [{ label: 'Get Started', href: '/contact', variant: 'v5-primary' }],
  },
  trustedByMarquee: {
    blockType: 'trustedByMarquee',
    eyebrow: 'Trusted by',
    logos: [{ label: 'Katalon' }, { label: 'ADP' }, { label: 'Cisco' }],
  },
  aiSearchStrip: {
    blockType: 'aiSearchStrip',
    heading: 'Have tech questions?\nOur AI answer engine can help',
    placeholder: 'Please ask a question or initiate a search',
  },
  metricsBar: SAMPLE_METRICS,
  approachV2: {
    blockType: 'approachV2',
    eyebrow: 'Our Approach',
    title: 'Service delivery blueprint',
    lead: 'Outcome-led engineering programs across AI, cloud, and platform modernization.',
    steps: [
      {
        icon: 'bi-cpu-fill',
        shortTitle: 'Generative AI',
        title: 'Generative AI',
        lead: 'Design and deploy GenAI solutions aligned to enterprise guardrails and measurable ROI.',
        quickLinks: [
          { label: 'Read Case Study: Global Retail Cloud Transformation', href: '/case-studies' },
          { label: 'Read Case Study: Healthcare Data Platform', href: '/case-studies' },
        ],
      },
      {
        icon: 'bi-robot',
        shortTitle: 'Agentic AI',
        title: 'Agentic AI',
        lead: 'Autonomous agents orchestrated with human-in-the-loop controls for high-stakes workflows.',
        quickLinks: [{ label: 'Explore Capabilities', href: '/capabilities' }],
      },
    ],
  },
  caseStudiesRow: SAMPLE_CASE_STUDIES,
  industryFocus: SAMPLE_INDUSTRY,
  knowledgeHub: SAMPLE_KNOWLEDGE,
  capabilityPortfolio: {
    blockType: 'capabilityPortfolio',
    eyebrow: 'What we do',
    title: 'Capability portfolio',
    cards: [
      {
        title: 'AI & ML Services',
        excerpt: 'Strategic AI consulting and delivery.',
        href: '/capability/ai-and-ml-services',
        legacyImageUrl: '/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg',
      },
      {
        title: 'Cloud Native',
        excerpt: 'Modern cloud engineering programs.',
        href: '/capability/cloud-native',
        legacyImageUrl: '/legacy/images/services-industries/services/Cloud-Native.jpg',
      },
    ],
  },
  cardGrid: {
    blockType: 'cardGrid',
    eyebrow: 'Industries',
    title: 'Industry-focused programs',
    cards: [
      { title: 'Manufacturing', description: 'IoT, analytics, and cloud for Industry 4.0.' },
      { title: 'Healthcare', description: 'Secure platforms and workflow automation.' },
    ],
  },
  faq: {
    blockType: 'faq',
    title: 'Frequently Asked Questions',
    items: [
      { question: 'What services do you offer?', answer: 'AI, cloud, data, and platform engineering.' },
      { question: 'How do we get started?', answer: 'Contact us for a discovery workshop.' },
    ],
  },
  testimonialRow: {
    blockType: 'testimonialRow',
    title: 'Hear it from our Clients',
    items: [
      { quote: 'They stayed through production cutover and the noisy first month.', name: 'Program Lead', role: 'Cloud' },
    ],
  },
  logoGrid: {
    blockType: 'logoGrid',
    title: 'Technology Partners',
    items: [
      { name: 'AWS', href: '/technology/aws' },
      { name: 'Azure', href: '/technology/azure' },
    ],
  },
  ctaSection: {
    blockType: 'ctaSection',
    eyebrow: 'Get in touch',
    title: 'Start a conversation',
    body: 'Reach out for AI, cloud, and modernization programs.',
    primaryCTA: { label: 'Contact Us', href: '/contact' },
  },
  tabbedServices: {
    blockType: 'tabbedServices',
    title: 'Service delivery blueprint',
    tabs: [
      { label: 'Discover', title: 'Assess & align', body: 'Outcome-led discovery workshops.' },
      { label: 'Build', title: 'Engineer & deliver', body: 'Iterative delivery with measurable KPIs.' },
    ],
  },
  richText: {
    blockType: 'richText',
    content: {
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Sample rich text paragraph — use Lexical in admin.', version: 1 }],
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
      },
    },
  },
}

const FIELD_DOCS: Record<string, LayoutBlockCatalogEntry['fields']> = {
  hero: [
    { name: 'eyebrow', type: 'text', description: 'Small label above title' },
    { name: 'title', type: 'text', description: 'Main heading (required)' },
    { name: 'subtitle', type: 'textarea', description: 'Supporting copy' },
    { name: 'backgroundType', type: 'select', description: 'video | image' },
    { name: 'ctas', type: 'array', description: 'Primary and outline buttons' },
  ],
  approachV2: [
    { name: 'title / lead', type: 'text', description: 'Section header above rail' },
    { name: 'steps', type: 'array', description: 'Rail steps: icon, shortTitle, title, lead, quickLinks' },
  ],
  metricsBar: [
    { name: 'items', type: 'array', description: 'KPI metrics: value, label, description' },
  ],
  caseStudiesRow: [
    { name: 'eyebrow / title', type: 'text', description: 'Section header' },
    { name: 'cards', type: 'array', description: 'Manual cards or link to caseStudies collection' },
  ],
  industryFocus: [
    { name: 'tabs', type: 'array', description: 'Industry tab buttons (tabKey, label, icon)' },
    { name: 'bullets', type: 'array', description: 'Panel bullet points (up to 4)' },
  ],
  knowledgeHub: [
    { name: 'articles', type: 'array', description: 'Manual cards or link to blogPosts collection' },
  ],
  capabilityPortfolio: [
    { name: 'cards', type: 'array', description: 'Capability cards with image, title, excerpt, href' },
  ],
  homeHero: [
    { name: 'title / titleAccent', type: 'text', description: 'Hero headline lines' },
    { name: 'backgroundVideoUrl', type: 'text', description: 'Looping MP4 path or upload' },
    { name: 'logos', type: 'array', description: 'Trusted-by marquee logos (image + alt)' },
  ],
  homeAiSearch: [
    { name: 'heading', type: 'textarea', description: 'White heading on gradient strip' },
    { name: 'placeholder', type: 'text', description: 'Search field placeholder' },
  ],
  homeUniqueIp: [
    { name: 'accelerators', type: 'array', description: 'Tab panels: key, label, media, challenges, capabilities' },
  ],
  homeImpactResources: [
    { name: 'contentSource', type: 'select', description: 'auto (CMS) or manual cards' },
    { name: 'featuredCard / blogCard / …', type: 'group', description: 'Four impact cards' },
  ],
  homePartnerShowcase: [
    { name: 'logos', type: 'array', description: 'Partner logo images' },
    { name: 'ctaHref', type: 'text', description: 'Explore partnerships link' },
  ],
  homeIndustriesShowcase: [
    { name: 'industries', type: 'array', description: 'Icon, name, description per row' },
  ],
  homeInsightsStrip: [
    { name: 'contentSource', type: 'select', description: 'auto fills from blogs + whitepapers' },
    { name: 'featured / sideCards', type: 'group+array', description: 'Featured whitepaper + 2 blog cards' },
  ],
  homeTestimonials: [
    { name: 'items', type: 'array', description: 'Quote cards with avatar' },
  ],
  homeJoinTeam: [
    { name: 'stats', type: 'array', description: 'Four stat cards with icons' },
  ],
  cardGrid: [
    { name: 'cards', type: 'array', description: 'Title, description, optional image and link' },
  ],
  faq: [
    { name: 'title', type: 'text', description: 'Section heading' },
    { name: 'items', type: 'array', description: 'Question and answer pairs' },
  ],
}

function adminWhereFor(scope: LayoutBlockMeta['scope']): string {
  if (scope === 'home') return 'Admin → Globals → Home Page → Sections (blocks)'
  if (scope === 'pages') return 'Admin → Collections → Pages → Sections (blocks)'
  return 'Admin → Pages or Globals → Home Page → Sections (blocks)'
}

export const LAYOUT_BLOCK_CATALOG: LayoutBlockCatalogEntry[] = LAYOUT_BLOCK_REGISTRY.filter(
  (b) => b.slug !== 'htmlEmbed' && b.status !== 'planned',
).map((meta) => ({
  ...meta,
  adminWhere: adminWhereFor(meta.scope),
  fields: FIELD_DOCS[meta.slug] || [{ name: '—', type: 'block', description: 'See Payload admin block fields.' }],
  sampleBlock: SAMPLE_BLOCKS[meta.slug] || { blockType: meta.slug },
}))

export const CONTENT_TYPE_SCOPE = {
  layoutBlocks: {
    label: 'Layout blocks (this catalog)',
    appliesTo: ['Pages collection', 'Home Page global'],
    adminPath: 'Pages → Sections (blocks) or Globals → Home Page → Sections',
  },
  blogPosts: {
    label: 'Blog posts',
    appliesTo: ['Blog Posts collection'],
    adminPath: 'Collections → Blog Posts → Main content (Lexical)',
    note: 'Not layout blocks. Use Lexical editor and FAQ block.',
  },
  caseStudies: {
    label: 'Case studies',
    appliesTo: ['Case Studies collection'],
    adminPath: 'Collections → Case Studies → fields + PDF upload',
    note: 'Case study cards on pages use the Case studies row layout block.',
  },
  whitepapers: {
    label: 'Whitepapers',
    appliesTo: ['Whitepapers collection'],
    adminPath: 'Collections → Whitepapers',
    note: 'Not layout blocks.',
  },
} as const
