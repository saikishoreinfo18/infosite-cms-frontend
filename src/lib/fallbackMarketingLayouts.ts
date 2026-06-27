import { defaultCapabilitiesLayoutBlocks } from '@/lib/withDynamicCapabilitiesPortfolio'

type LayoutBlock = Record<string, unknown>

function heroBlock({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  ctas,
}: {
  eyebrow: string
  title: string
  subtitle: string
  breadcrumbs: Array<{ label: string; href?: string }>
  ctas?: Array<{ label: string; href: string; variant: string }>
}): LayoutBlock {
  return {
    blockType: 'hero',
    overlay: 'v5',
    eyebrow,
    title,
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle,
    backgroundType: 'image',
    backgroundImageUrl: '/generic-banner.jpg',
    breadcrumbs,
    ctas,
  }
}

function htmlEmbed(label: string, html: string): LayoutBlock {
  return {
    blockType: 'htmlEmbed',
    label,
    blockName: label,
    fullBleed: true,
    html,
  }
}

const industriesHtml = `
<section class="theme-v2-section home-v2-dark-band home-v2-section--grid py-5">
  <div class="container py-4">
    <span class="sd-eyebrow" data-gsap="fadeIn">Industry Blueprints</span>
    <h2 class="sd-section-title mb-4" data-gsap="textReveal">Solutions shaped around sector-specific outcomes</h2>
    <div class="row g-4">
      <div class="col-lg-4 col-md-6"><article class="theme-v2-card v5-glass-card industry-landing-card h-100 p-4 d-flex flex-column"><div class="d-flex gap-3 align-items-start industry-card-head"><div class="sd-industry-icon-box industry-card-icon flex-shrink-0"><i class="bi bi-play-btn-fill" aria-hidden="true"></i></div><div class="min-w-0 flex-grow-1 industry-card-copy"><h3 class="h5 text-white fw-bold industry-card-title mb-0 lh-sm">Media & Entertainment</h3><div class="industry-impact-block"><p class="industry-impact-kicker mb-0"><span class="industry-impact-kicker__value">22–35%</span><span class="industry-impact-kicker__mid"> · Typical portfolio impact</span></p><p class="industry-impact-kicker__hint mb-0">run-rate cost savings in year one</p></div></div></div><p class="text-white-50 small industry-card-body mb-3">AI content ops, personalization, and platform scale.</p><div class="row g-2 mt-auto industry-metric-grid"><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>31%</strong><em>ad ops cost savings</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>2.4x</strong><em>content throughput</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>38%</strong><em>faster release cycles</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>26%</strong><em>higher retention</em></div></div></div></article></div>
      <div class="col-lg-4 col-md-6"><article class="theme-v2-card v5-glass-card industry-landing-card h-100 p-4 d-flex flex-column"><div class="d-flex gap-3 align-items-start industry-card-head"><div class="sd-industry-icon-box industry-card-icon flex-shrink-0"><i class="bi bi-gear-fill" aria-hidden="true"></i></div><div class="min-w-0 flex-grow-1 industry-card-copy"><h3 class="h5 text-white fw-bold industry-card-title mb-0 lh-sm">Manufacturing</h3><div class="industry-impact-block"><p class="industry-impact-kicker mb-0"><span class="industry-impact-kicker__value">18–27%</span><span class="industry-impact-kicker__mid"> · Plant & asset programs</span></p><p class="industry-impact-kicker__hint mb-0">OPEX reduction vs baseline</p></div></div></div><p class="text-white-50 small industry-card-body mb-3">Connected operations and modernization programs.</p><div class="row g-2 mt-auto industry-metric-grid"><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>27%</strong><em>downtime reduction</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>18%</strong><em>OEE uplift</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>22%</strong><em>maintenance savings</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>34%</strong><em>faster defect detection</em></div></div></div></article></div>
      <div class="col-lg-4 col-md-6"><article class="theme-v2-card v5-glass-card industry-landing-card h-100 p-4 d-flex flex-column"><div class="d-flex gap-3 align-items-start industry-card-head"><div class="sd-industry-icon-box industry-card-icon flex-shrink-0"><i class="bi bi-heart-pulse" aria-hidden="true"></i></div><div class="min-w-0 flex-grow-1 industry-card-copy"><h3 class="h5 text-white fw-bold industry-card-title mb-0 lh-sm">Healthcare</h3><div class="industry-impact-block"><p class="industry-impact-kicker mb-0"><span class="industry-impact-kicker__value">15–22%</span><span class="industry-impact-kicker__mid"> · Care delivery economics</span></p><p class="industry-impact-kicker__hint mb-0">admin + workflow cost takeout</p></div></div></div><p class="text-white-50 small industry-card-body mb-3">Secure platforms, compliance, and workflow automation.</p><div class="row g-2 mt-auto industry-metric-grid"><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>19%</strong><em>care delivery savings</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>32%</strong><em>faster case resolution</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>99.95%</strong><em>availability</em></div></div><div class="col-6"><div class="contact-metric-chip industry-metric-chip d-flex flex-column align-items-start w-100 h-100"><strong>28%</strong><em>lower admin effort</em></div></div></div></article></div>
    </div>
  </div>
</section>
`

const technologyHtml = `
<section class="theme-v2-section home-v2-blue-band home-v2-section--grid py-5">
  <div class="container py-4">
    <span class="sd-eyebrow" data-gsap="fadeIn">Technology Platforms</span>
    <h2 class="sd-section-title mb-4" data-gsap="textReveal">Platform expertise for enterprise scale</h2>
    <div class="row g-4">
      <div class="col-lg-4 col-md-6"><article class="theme-v2-card v5-glass-card h-100 p-4"><h3 class="h5 text-white mb-2">AWS</h3><p class="text-white-50 mb-3">Cloud migration and modernization delivery.</p><a href="/technology/aws" class="v5-btn-outline v5-btn-sm text-decoration-none">Open Platform</a></article></div>
      <div class="col-lg-4 col-md-6"><article class="theme-v2-card v5-glass-card h-100 p-4"><h3 class="h5 text-white mb-2">Azure</h3><p class="text-white-50 mb-3">Enterprise integration, analytics, and AI foundations.</p><a href="/technology/azure" class="v5-btn-outline v5-btn-sm text-decoration-none">Open Platform</a></article></div>
      <div class="col-lg-4 col-md-6"><article class="theme-v2-card v5-glass-card h-100 p-4"><h3 class="h5 text-white mb-2">Google Cloud</h3><p class="text-white-50 mb-3">Data and AI transformation at scale.</p><a href="/technology/gcp" class="v5-btn-outline v5-btn-sm text-decoration-none">Open Platform</a></article></div>
    </div>
  </div>
</section>
`

const productHtml = `
<section class="theme-v2-section home-v2-purple-band home-v2-section--grid py-5">
  <div class="container py-4">
    <span class="sd-eyebrow" data-gsap="fadeIn">Products</span>
    <h2 class="sd-section-title mb-4" data-gsap="textReveal">Reusable products and accelerators</h2>
    <div class="row g-4">
      <div class="col-lg-6"><article class="theme-v2-card v5-glass-card h-100 p-4"><h3 class="h4 text-white mb-2">Observability Accelerator</h3><p class="text-white-50 mb-3">Ready-to-use observability patterns for multi-cloud operations.</p><a href="/product/observability-accelerator" class="v5-btn-primary text-decoration-none">View Product</a></article></div>
      <div class="col-lg-6"><article class="theme-v2-card v5-glass-card h-100 p-4"><h3 class="h4 text-white mb-2">IP & Accelerators</h3><p class="text-white-50 mb-3">Pre-built platforms and reusable solution accelerators.</p><a href="/ip-accelerators" class="v5-btn-outline text-decoration-none">Explore Accelerators</a></article></div>
    </div>
  </div>
</section>
`

export function applyFallbackMarketingLayout(page: Record<string, unknown>, slug: string): Record<string, unknown> {
  const currentLayout = Array.isArray(page.layout) ? (page.layout as unknown[]) : []
  if (currentLayout.length > 0) return page

  if (slug === 'industries') {
    return {
      ...page,
      title: page.title || 'Industries',
      layout: [
        heroBlock({
          eyebrow: 'INDUSTRIES',
          title: 'Industry-Focused Digital Transformation',
          subtitle: 'AI, cloud, data, and platform engineering programs shaped around sector needs.',
          breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Industries' }],
          ctas: [{ label: 'Explore Capabilities', href: '/capabilities', variant: 'v5-primary' }],
        }),
        htmlEmbed('Industry fallback content', industriesHtml),
      ],
    }
  }

  if (slug === 'technology') {
    return {
      ...page,
      title: page.title || 'Technology',
      layout: [
        heroBlock({
          eyebrow: 'TECHNOLOGY',
          title: 'Platform Expertise for Enterprise Scale',
          subtitle: 'Cloud, data, AI, and platform engineering practices focused on outcomes.',
          breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Technology' }],
          ctas: [{ label: 'Explore Platforms', href: '/technology/aws', variant: 'v5-primary' }],
        }),
        htmlEmbed('Technology fallback content', technologyHtml),
      ],
    }
  }

  if (slug === 'product') {
    return {
      ...page,
      title: page.title || 'Products',
      layout: [
        heroBlock({
          eyebrow: 'PRODUCTS',
          title: 'Reusable Products and Accelerators',
          subtitle: 'Purpose-built accelerators designed to shorten delivery cycles.',
          breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Products' }],
          ctas: [{ label: 'Explore Accelerators', href: '/ip-accelerators', variant: 'v5-primary' }],
        }),
        htmlEmbed('Product fallback content', productHtml),
      ],
    }
  }

  if (slug === 'capabilities') {
    return {
      ...page,
      title: page.title || 'Capabilities',
      pageType: page.pageType || 'marketing',
      layout: defaultCapabilitiesLayoutBlocks(),
    }
  }

  return page
}

