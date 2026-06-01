import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

type HtmlEmbedBlock = {
  blockType: 'htmlEmbed'
  blockName?: string
  label: string
  html: string
  fullBleed: boolean
}

function loadSnippet(name: string): string {
  return fs.readFileSync(path.join(__dirname, 'snippets', name), 'utf8')
}

const LEADERSHIP_IMAGES = '/figma-images/leadership-images'

type WhoWeAreLeader = { name: string; title: string; file: string; linkedin: string }

/** Leadership roster aligned with legacy /about-us leadership grid (local assets under public/). */
const WHO_WE_ARE_TEAM: WhoWeAreLeader[] = [
  {
    name: 'Madhava Kota',
    title: 'President & CEO',
    file: 'madhav.webp',
    linkedin: 'https://www.linkedin.com/in/madhava-kota-05957644/',
  },
  {
    name: 'Steve Balaj',
    title: 'Chief Business Officer',
    file: 'steve.webp',
    linkedin: 'https://www.linkedin.com/in/stevebalaj/',
  },
  {
    name: 'Jotsna Lekkala',
    title: 'Director - Solution Architecture',
    file: 'jysotna.webp',
    linkedin: 'https://www.linkedin.com/in/jotsna-lekkala/',
  },
  {
    name: 'John Lubig',
    title: 'VP - Head of Digital Strategy',
    file: 'john.webp',
    linkedin: 'https://www.linkedin.com/in/johnlubig',
  },
  {
    name: 'Raghavan Madabusi',
    title: 'VP - Architecture',
    file: 'raghavanambassador.png',
    linkedin: 'https://www.linkedin.com/in/rmadabusi/',
  },
  {
    name: 'Tasneem Kagal',
    title: 'VP - Sales & Marketing',
    file: 'tasneem.webp',
    linkedin: 'https://www.linkedin.com/in/tasneem-kagal-a3b62b3b/',
  },
  {
    name: 'Mohan Kuradi',
    title: 'VP - Business Solutions',
    file: 'mohan.webp',
    linkedin: 'https://www.linkedin.com/in/mohan-kuradi-40a6a61',
  },
  {
    name: 'Jaya Kiran Pagadala',
    title: 'Corporate Strategy',
    file: 'jp.webp',
    linkedin: 'https://www.linkedin.com/in/jayakiran/',
  },
  {
    name: 'Kimberly (Pardo) Arnoldi',
    title: 'Director - Business Development',
    file: 'kimberly.webp',
    linkedin: 'https://www.linkedin.com/in/kimberly-pardo-arnoldi-66715022/',
  },
  {
    name: 'Nivi Lekkala',
    title: 'VP - Finance',
    file: 'nivi.webp',
    linkedin: 'https://www.linkedin.com/in/nivi-lekkala-73826389/',
  },
  {
    name: 'Linga Reddy Nathala',
    title: 'VP - Business Development',
    file: 'lingareddy.webp',
    linkedin: 'https://www.linkedin.com/in/linga-reddy-nathala-36786819/',
  },
  {
    name: 'Srinivas Konduru',
    title: 'VP - Head of Digital & Cloud Technologies',
    file: 'srinivasa.webp',
    linkedin: 'https://www.linkedin.com/in/konduru/',
  },
  {
    name: 'Mohanraj Naidu',
    title: 'VP - SaaS Products & Platforms',
    file: 'mohanrajnaidu.webp',
    linkedin: 'https://www.linkedin.com/in/mohanrajnaidu/',
  },
  {
    name: 'Sekar Satagopan',
    title: 'Sr. Director - Business Development',
    file: 'sekarsatagopan.webp',
    linkedin: 'https://www.linkedin.com/in/sekarsatagopan/',
  },
  {
    name: 'Venugopal Devarapalli',
    title: 'Director - Technology',
    file: 'venugopal.webp',
    linkedin: 'https://www.linkedin.com/in/dvgopal/',
  },
  {
    name: 'Amit Chaudhary',
    title: 'SFDC MVP & Chief Architect',
    file: 'amitchaudhary.webp',
    linkedin: 'https://www.linkedin.com/in/amitchaudhary21/',
  },
  {
    name: 'Shanthala Baleger',
    title: 'Director - Engineering',
    file: 'shantala.webp',
    linkedin: 'https://www.linkedin.com/in/shanthala-baleger-487b8985',
  },
  {
    name: 'Sukesh Nandella',
    title: 'Head - Salesforce Competency',
    file: 'sukesh.webp',
    linkedin: 'https://www.linkedin.com/in/sukeshnandella/',
  },
  {
    name: 'Prasanna Balaji',
    title: 'Director - Technology',
    file: 'prasannabalaji.webp',
    linkedin: 'https://www.linkedin.com/in/prasanna-balaji-766110122/',
  },
  {
    name: 'Ramya Kuradi',
    title: 'Director - Finance',
    file: 'ramya.webp',
    linkedin: 'https://www.linkedin.com/in/ramya-kalkura-kuradi-a4725b22a/',
  },
  {
    name: 'Sterlyn Reynolds',
    title: 'Sr. Program Manager',
    file: 'sterlyn.webp',
    linkedin: 'https://www.linkedin.com/in/sterlyn-reynolds-mba-pmp-pmi-acp-csp-sa-sdp-705718b',
  },
  {
    name: 'Chandrashekar Reddy',
    title: 'Director - Operations',
    file: 'chandrashekar.webp',
    linkedin: 'https://www.linkedin.com/in/chandrashekarmudiam/',
  },
  {
    name: 'Neha Zaveri',
    title: 'Director - Big Data & AI Technologies',
    file: 'neha.webp',
    linkedin: 'https://www.linkedin.com/in/neha-zaveri-39552093/',
  },
  {
    name: 'Alvin Paul',
    title: 'Head - Digital Talent Acquisition',
    file: 'alvin.webp',
    linkedin: 'https://www.linkedin.com/in/alvinpaul247/',
  },
  {
    name: 'Vamsidhar Vavilikolanu',
    title: 'Head - Human Resources',
    file: 'vamshi.webp',
    linkedin: 'https://www.linkedin.com/in/vamsidhar-vavilikolanu-2792602/',
  },
  {
    name: 'Kiran Kumar Ramadurgam',
    title: 'Head - Digital Marketing',
    file: 'kiran.webp',
    linkedin: 'https://www.linkedin.com/in/kirankumarramadurgam/',
  },
]

function attrEscape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

const PARTNER_LOGOS = '/figma-images/partner-logos'

/** Full-color logos served from `public/` (no remote hotlinking). */
const ECOSYSTEM_PARTNERS: { name: string; logo: string }[] = [
  { name: 'AWS', logo: `${PARTNER_LOGOS}/aws.png` },
  { name: 'Microsoft Azure', logo: `${PARTNER_LOGOS}/azure.png` },
  { name: 'Google Cloud', logo: `${PARTNER_LOGOS}/gcp.png` },
  { name: 'Salesforce', logo: `${PARTNER_LOGOS}/Salesforce.png` },
  { name: 'Databricks', logo: `${PARTNER_LOGOS}/databricks.png` },
  { name: 'ServiceNow', logo: `${PARTNER_LOGOS}/ServiceNow_logo.png` },
  { name: 'Snowflake', logo: `${PARTNER_LOGOS}/snowflake.svg` },
  { name: 'SAP', logo: `${PARTNER_LOGOS}/SAP.png` },
]

function buildLeadershipAndEcosystemHtml(): string {
  const cards = WHO_WE_ARE_TEAM.map(
    (m) => {
      const imgSrc = `${LEADERSHIP_IMAGES}/${m.file}`
      const alt = attrEscape(m.name)
      return `
                <div class="col-lg-4 col-md-6">
                    <div class="v5-glass-card theme-v2-card p-4 d-flex align-items-center gap-4 h-100 leader-profile-card">
                        <div class="flex-shrink-0 leader-profile-card__media" style="width: 88px; height: 108px; border-radius: 14px; overflow: hidden; background: #222; border: 1px solid rgba(255,255,255,0.12);">
                            <img src="${imgSrc}" alt="${alt}" width="140" height="140" loading="lazy" decoding="async" class="w-100 h-100 object-fit-cover shadow-sm">
                        </div>
                        <div class="leader-info flex-grow-1 min-w-0">
                            <h5 class="text-white fw-bold mb-1 fs-5">${m.name}</h5>
                            <p class="sd-eyebrow leader-role-eyebrow mb-0">${m.title}</p>
                            <a href="${m.linkedin}" target="_blank" rel="noopener noreferrer" class="d-block mt-2 text-white text-decoration-none" aria-label="LinkedIn profile">
                              <i class="bi bi-linkedin fs-5" aria-hidden="true"></i>
                            </a>
                        </div>
                    </div>
                </div>`
    },
  ).join('')

  const logos = ECOSYSTEM_PARTNERS.map(
    (p) => `
                <div class="col-lg-3 col-md-4 col-6">
                    <div class="v5-glass-card theme-v2-card p-4 text-center h-100 d-flex align-items-center justify-content-center" style="min-height: 120px;">
                        <img src="${p.logo}" alt="${attrEscape(p.name)}" class="ecosystem-logo" loading="lazy" decoding="async">
                    </div>
                </div>`,
  ).join('')

  return `
<!-- SECTION 4: LEADERSHIP TEAM GRID (V5 Unified) -->
<section class="py-5" style="background: var(--bg-dark);">
    <div class="container py-5">
        <div class="text-center mb-5">
            <span class="sd-eyebrow justify-content-center mb-3">Our Leadership</span>
            <h2 class="display-4 fw-bold text-white">Our <span class="v5-gradient-text">Leadership</span></h2>
            <p class="v5-lead mx-auto">A group of visionaries, innovators, and seasoned experts who drive our mission to empower businesses to thrive in a digital-first world.</p>
        </div>
        <div class="row g-4">
${cards}
        </div>
    </div>
</section>

<!-- SECTION 5: STRATEGIC ECOSYSTEM (V5 Style - Brand Logos) -->
<section class="py-5" style="background: var(--bg-dark);">
    <div class="container py-5">
        <div class="text-center mb-5">
            <span class="sd-eyebrow justify-content-center mb-3">Strategic Ecosystem</span>
            <h2 class="display-5 fw-bold text-white">Our Strategic <span class="v5-gradient-text">Ecosystem</span></h2>
            <p class="v5-lead mx-auto">Collaborating with the world's leading technology platforms to drive mission-critical transformation.</p>
        </div>
        <div class="row g-3 justify-content-center">
${logos}
        </div>
    </div>
</section>
`
}

function embed(label: string, html: string): HtmlEmbedBlock {
  return { blockType: 'htmlEmbed', label, html, fullBleed: true }
}

export function getWhoWeAreHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Who We Are' }],
    eyebrow: 'WHO WE ARE',
    title: 'Engineering Intelligent Products, Solutions & Business Outcomes with AI, Cloud & Enterprise Platforms',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'A global digital transformation firm engineering intelligent outcomes through AI, Cloud, and innovation-driven collaboration.',
    backgroundType: 'video',
    backgroundVideo: '/legacy/images/media/Banner1-1.mp4',
    ctas: [
      { label: 'Our Capabilities', href: '/capabilities', variant: 'v5-primary' },
      { label: 'Our Mission', href: '#mission', variant: 'v5-outline' },
    ],
  }
}

export function buildWhoWeAreHtmlBlocks(): HtmlEmbedBlock[] {
  const top = loadSnippet('who-we-are-part-a.html')
  const mid = buildLeadershipAndEcosystemHtml()
  const end = loadSnippet('who-we-are-part-b-end.html')
  return [embed('Who we are — mission through digital enterprise', `${top}\n${mid}\n${end}`)]
}

export function getCareersHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Careers' }],
    eyebrow: 'JOIN THE TEAM',
    title: 'Engineered for Growth. <br class="d-none d-sm-block">Defined by <span class="text-primary">Impact.</span>',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'We are looking for bold thinkers, specialized engineers, and visionary strategists to help us build the next generation of autonomous enterprise intelligence.',
    backgroundType: 'image',
    backgroundImageUrl: '/generic-banner.jpg',
    ctas: [{ label: 'View Open Roles', href: '#open-roles', variant: 'v5-primary' }],
  }
}

export function buildCareersHtmlBlocks(): HtmlEmbedBlock[] {
  return [embed('Careers — why join & openings', loadSnippet('careers-body.html'))]
}

export function getIpClairAiHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'IP & Accelerators', href: '/ip-accelerators' },
      { label: 'Clair-AI' },
    ],
    eyebrow: 'LIVE OBSERVABILITY',
    title: 'The Next Era of Enterprise Observability',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'Stop flying blind. Clair-AI illuminates your entire data ecosystem, detecting anomalies and healing pipelines before impact.',
    backgroundType: 'video',
    backgroundVideo: '/legacy/images/media/Banner1.mp4',
    ctas: [
      { label: 'Why Clair-AI', href: '#why-clair', variant: 'v5-primary' },
      { label: 'How it works', href: '#how-it-works', variant: 'v5-outline' },
    ],
  }
}

/** Placeholders replaced at render time by `withDynamicInnerSections` when labels match. */
function ipInnerDynamicStubs(): HtmlEmbedBlock[] {
  const empty = (cls: string) =>
    `<section class="${cls}"><div class="container py-2" aria-hidden="true"></div></section>`
  return [
    embed('Case studies', empty('sd-cases-section')),
    embed('Industry Focus', empty('sd-industries-section')),
    embed('Insights', empty('sd-insights-section')),
  ]
}

/** IP accelerators: industry tabs (sd-industries-section) immediately after static body; then case studies and knowledge hub. */
function ipAcceleratorsDynamicStubs(): HtmlEmbedBlock[] {
  const empty = (cls: string) =>
    `<section class="${cls}"><div class="container py-2" aria-hidden="true"></div></section>`
  return [
    embed('Industry Focus', empty('sd-industries-section')),
    embed('Case studies', empty('sd-cases-section')),
    embed('Insights', empty('sd-insights-section')),
  ]
}

export function buildIpClairAiHtmlBlocks(): HtmlEmbedBlock[] {
  return [embed('Clair-AI — product sections', loadSnippet('ip-clair-ai-body.html')), ...ipInnerDynamicStubs()]
}

export function getIpAcceleratorsHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'IP & Accelerators' }],
    eyebrow: 'AI-Powered Innovation',
    title: 'Intelligent Outcomes with IP & Accelerators',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'Pre-built AI platforms and digital accelerators that transform enterprise operations. Deploy in weeks, not years.',
    backgroundType: 'video',
    backgroundVideo: '/legacy/images/media/Banner1.mp4',
    ctas: [
      { label: 'Explore solutions', href: '#accelerators-products', variant: 'v5-primary' },
      { label: 'Meet AI agents', href: '#meet-ai-agents', variant: 'v5-outline' },
    ],
  }
}

export function buildIpAcceleratorsHtmlBlocks(): HtmlEmbedBlock[] {
  return [
    embed('IP & Accelerators — overview', loadSnippet('ip-accelerators-body.html')),
    ...ipAcceleratorsDynamicStubs(),
  ]
}

function insightsToolbarHtml(
  label: string,
  filters: string[],
  showSearch: boolean,
  searchPlaceholder?: string,
): string {
  const chips = filters
    .map(
      (f, i) =>
        `<button type="button" class="v5-btn-outline v5-btn-sm text-decoration-none${i === 0 ? ' active' : ''}">${f}</button>`,
    )
    .join('')
  const search = showSearch
    ? `<div class="search-box-premium">
                        <input type="search" class="form-control bg-transparent text-white border-0 insights-toolbar-search" placeholder="${searchPlaceholder || 'Search...'}" aria-label="Search">
                        <i class="bi bi-search text-primary" aria-hidden="true"></i>
                    </div>`
    : ''
  return `
        <div class="row mb-5">
            <div class="col-lg-12">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-4 p-4 rounded-4 insights-toolbar-panel">
                    <div class="d-flex align-items-center gap-3">
                        <span class="text-white-50 small text-uppercase fw-bold letter-spacing-1">${label}</span>
                        <div class="btn-group" role="group" aria-label="Filters">
                            ${chips}
                        </div>
                    </div>
                    ${search}
                </div>
            </div>
        </div>`
}

type BlogCard = {
  title: string
  slug?: string
  category?: string
  excerpt?: string
  author?: string
  legacyImageUrl?: string
}

export function buildBlogsLandingHtmlBlocks(posts: BlogCard[]): HtmlEmbedBlock[] {
  const [featured, ...rest] = posts
  if (!featured) return [embed('Blogs grid', '<p class="text-white-50">No posts yet.</p>')]
  const img = featured.legacyImageUrl || ''
  const secondary = rest.slice(0, 3)
  const grid = secondary
    .map(
      (p) => `
            <div class="col-lg-4 col-md-6">
                <div class="glass-blog-card h-100 p-4">
                    <span class="badge bg-primary bg-opacity-20 text-primary mb-3">${p.category || 'Insight'}</span>
                    <h4 class="text-white fw-bold mb-3">${p.title}</h4>
                    <p class="text-white-50 small mb-4">${p.excerpt || ''}</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center">
                        <span class="text-white-50 small">Read</span>
                        <a href="/blogs/${p.slug}" class="text-primary text-decoration-none fw-bold">Read More <i class="bi bi-arrow-right"></i></a>
                    </div>
                </div>
            </div>`,
    )
    .join('')

  const html = `
<section class="py-5 insights-main-section">
    <div class="container py-5">
        ${insightsToolbarHtml('Filter by:', ['All', 'Cloud', 'AI & Data', 'Strategy'], true, 'Search insights...')}
        <div class="row g-4" id="blogGrid">
            <div class="col-lg-12 mb-4">
                <div class="glass-blog-card-featured p-4 p-lg-5">
                    <div class="row align-items-center">
                        <div class="col-lg-6">
                            <div class="rounded-4 overflow-hidden mb-4 mb-lg-0 shadow-lg">
                                <img src="${img}" class="img-fluid" alt="">
                            </div>
                        </div>
                        <div class="col-lg-6 ps-lg-5 text-white">
                            <span class="text-primary fw-bold mb-3 d-block">${featured.category || 'Featured'}</span>
                            <h2 class="display-6 fw-bold mb-4">${featured.title}</h2>
                            <p class="text-white-50 mb-5">${featured.excerpt || ''}</p>
                            <div class="d-flex align-items-center gap-3 mb-5">
                                <div class="author-img"><i class="bi bi-person-circle fs-3 text-primary"></i></div>
                                <div>
                                    <p class="mb-0 fw-bold">${featured.author || 'Info Services'}</p>
                                    <p class="mb-0 text-white-50 small">Author</p>
                                </div>
                            </div>
                            <a href="/blogs/${featured.slug}" class="v5-btn-primary text-decoration-none">Read Full Insight</a>
                        </div>
                    </div>
                </div>
            </div>
            ${grid}
        </div>
        <div class="text-center mt-5 py-4">
            <button type="button" class="v5-btn-outline text-decoration-none">Load More Insights</button>
        </div>
    </div>
</section>`
  return [embed('Blogs — insights archive', html)]
}

type WpCard = { title: string; slug?: string; topic?: string; excerpt?: string; legacyImageUrl?: string }

export function buildWhitepapersLandingHtmlBlocks(papers: WpCard[]): HtmlEmbedBlock[] {
  const [featured, ...rest] = papers
  if (!featured) return [embed('Whitepapers grid', '<p class="text-white-50">No whitepapers yet.</p>')]
  const img = featured.legacyImageUrl || ''
  const grid = rest
    .slice(0, 3)
    .map(
      (p) => `
            <div class="col-lg-4 col-md-6">
                <div class="glass-blog-card h-100 p-4">
                    <span class="badge bg-primary bg-opacity-20 text-primary mb-3">${p.topic || 'Resource'}</span>
                    <h4 class="text-white fw-bold mb-3">${p.title}</h4>
                    <p class="text-white-50 small mb-4">${p.excerpt || ''}</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center pt-3 border-top border-white-10">
                        <span class="text-white-50 small">Download</span>
                        <a href="/whitepapers/${p.slug}" class="text-primary text-decoration-none fw-bold small">Download <i class="bi bi-download ms-1"></i></a>
                    </div>
                </div>
            </div>`,
    )
    .join('')

  const html = `
<section class="py-5 insights-main-section">
    <div class="container py-5">
        ${insightsToolbarHtml('Topic:', ['All', 'AI Strategy', 'Cloud Modernization', 'Cybersecurity'], false)}
        <div class="row g-4" id="whitepaperGrid">
            <div class="col-lg-12 mb-4">
                <div class="glass-blog-card-featured p-4 p-lg-5">
                    <div class="row align-items-center">
                        <div class="col-lg-5">
                            <div class="rounded-4 overflow-hidden mb-4 mb-lg-0 shadow-lg position-relative border border-white-10">
                                <img src="${img}" class="img-fluid" alt="">
                            </div>
                        </div>
                        <div class="col-lg-7 ps-lg-5 text-white">
                            <span class="text-primary fw-bold mb-3 d-block">FEATURED</span>
                            <h2 class="display-6 fw-bold mb-4">${featured.title}</h2>
                            <p class="text-white-50 mb-5">${featured.excerpt || ''}</p>
                            <div class="d-flex flex-wrap gap-4 mb-5">
                                <div class="d-flex align-items-center gap-2">
                                    <i class="bi bi-file-earmark-pdf text-primary fs-4"></i>
                                    <span class="text-white-50 small">PDF</span>
                                </div>
                            </div>
                            <a href="/whitepapers/${featured.slug}" class="v5-btn-primary text-decoration-none">Download Full Guide</a>
                        </div>
                    </div>
                </div>
            </div>
            ${grid}
        </div>
        <div class="text-center mt-5 py-4">
            <button type="button" class="v5-btn-outline text-decoration-none">Explore All Resources</button>
        </div>
    </div>
</section>`
  return [embed('Whitepapers — archive', html)]
}

type CsCard = {
  title: string
  slug?: string
  industry?: string
  outcome?: string
  excerpt?: string
  legacyImageUrl?: string
}

export function buildCaseStudiesLandingHtmlBlocks(cases: CsCard[]): HtmlEmbedBlock[] {
  const [featured, ...rest] = cases
  if (!featured) return [embed('Case studies grid', '<p class="text-white-50">No case studies yet.</p>')]
  const img = featured.legacyImageUrl?.startsWith('http')
    ? featured.legacyImageUrl
    : `/legacy/${(featured.legacyImageUrl || '').replace(/^\//, '')}`
  const grid = rest
    .slice(0, 3)
    .map(
      (p) => `
            <div class="col-lg-4 col-md-6">
                <div class="glass-blog-card h-100 p-4">
                    <span class="badge bg-primary bg-opacity-20 text-primary mb-3">${p.industry || 'Industry'}</span>
                    <h4 class="text-white fw-bold mb-3">${p.title}</h4>
                    <p class="text-white-50 small mb-4">${p.excerpt || ''}</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center pt-3 border-top border-white-10">
                        <span class="text-white-50 small">${p.outcome || 'Impact'}</span>
                        <a href="/case-studies/${p.slug}" class="text-primary text-decoration-none fw-bold">View Detail <i class="bi bi-arrow-right"></i></a>
                    </div>
                </div>
            </div>`,
    )
    .join('')

  const html = `
<section class="py-5 insights-main-section">
    <div class="container py-5">
        ${insightsToolbarHtml('Industry:', ['All', 'Banking', 'Healthcare', 'Retail'], false)}
        <div class="row g-4" id="caseStudyGrid">
            <div class="col-lg-12 mb-4">
                <div class="glass-blog-card-featured p-4 p-lg-5">
                    <div class="row align-items-center">
                        <div class="col-lg-6">
                            <div class="rounded-4 overflow-hidden mb-4 mb-lg-0 shadow-lg position-relative">
                                <img src="${img}" class="img-fluid" alt="">
                                <span class="position-absolute top-0 start-0 m-3 badge bg-primary">${featured.industry || 'CASE STUDY'}</span>
                            </div>
                        </div>
                        <div class="col-lg-6 ps-lg-5 text-white">
                            <div class="mb-3 d-flex align-items-center gap-2">
                                <i class="bi bi-graph-up-arrow text-primary"></i>
                                <span class="text-primary fw-bold small">${featured.outcome || 'Outcome'}</span>
                            </div>
                            <h2 class="display-6 fw-bold mb-4">${featured.title}</h2>
                            <p class="text-white-50 mb-4">${featured.excerpt || ''}</p>
                            <a href="/case-studies/${featured.slug}" class="v5-btn-primary text-decoration-none">View Full Case Study</a>
                        </div>
                    </div>
                </div>
            </div>
            ${grid}
        </div>
        <div class="text-center mt-5 py-4">
            <button type="button" class="v5-btn-outline text-decoration-none">Load More Stories</button>
        </div>
    </div>
</section>`
  return [embed('Case studies — archive', html)]
}

export function getBlogsHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Insights' }],
    eyebrow: 'NEWSROOM & PERSPECTIVES',
    title: 'Intelligence <span class="text-primary">Defined</span> by Impact.',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'Stay ahead with the latest industry insights, strategic technology trends, and real-world success stories from the front lines of digital transformation.',
    backgroundType: 'video',
    backgroundVideo: '/legacy/images/media/Banner1.mp4',
  }
}

export function getWhitepapersHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Whitepapers' }],
    eyebrow: 'KNOWLEDGE BASE',
    title: 'Strategic <span class="text-primary">Intelligence.</span> Published.',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'Deep-dive research, architectural blueprints, and executive guidance on the technologies shaping the future of global enterprise.',
    backgroundType: 'video',
    backgroundVideo: '/legacy/images/media/Banner1.mp4',
  }
}

export function getCaseStudiesHeroBlock(): Record<string, unknown> {
  return {
    blockType: 'hero',
    overlay: 'v5',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Case Studies' }],
    eyebrow: 'SUCCESS STORIES',
    title: 'Real Intelligence. <span class="text-primary">Real</span> Impact.',
    titleIsHtml: true,
    heroTitleClass: 'inner-hero-title',
    subtitle:
      'Explore how we partner with global enterprises to solve complex challenges through AI-driven engineering and cloud-scale modernization.',
    backgroundType: 'video',
    backgroundVideo: '/legacy/images/media/Banner1.mp4',
  }
}
