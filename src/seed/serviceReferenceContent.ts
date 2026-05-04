import { servicesSeed } from './legacy-content'

type HtmlBlock = {
  blockType: 'htmlEmbed'
  blockName: string
  label: string
  html: string
  fullBleed: true
}

type DetailConfig = {
  name: string
  enterpriseH2: string
  implHeading: string
  implLead: string
  tailoredH2: string
  insightsHeading: string
}

function h(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const detailConfigBySlug: Record<string, DetailConfig> = {
  'ai-machine-learning': {
    name: 'AI & ML',
    enterpriseH2: 'Enterprise-Grade AI & ML Services with Certified Expertise',
    implHeading: 'How do we implement our Gen AI services?',
    implLead:
      'Our Generative AI services empower content creation, personalized customer engagement, and synthetic media production, enhancing everything from marketing to service delivery.',
    tailoredH2: 'Tailored enterprise AI solutions to match your industry requirements',
    insightsHeading: 'Artificial-intelligence insights: Latest blogs and expert perspectives',
  },
  'cloud-native-engineering': {
    name: 'Cloud Native Engineering',
    enterpriseH2: 'Enterprise-Grade Cloud Native Engineering with Certified Expertise',
    implHeading: 'How do we implement cloud-native engineering?',
    implLead:
      'Accelerate your digital journey with scalable, resilient applications that slash infrastructure overhead.',
    tailoredH2: 'Tailored cloud and platform solutions to match your industry requirements',
    insightsHeading: 'Cloud & platform insights: Latest blogs and expert perspectives',
  },
  'business-intelligence': {
    name: 'Business Intelligence',
    enterpriseH2: 'Enterprise-Grade Business Intelligence with Certified Expertise',
    implHeading: 'How do we deliver BI that teams actually adopt?',
    implLead: 'Turn raw data into actionable intelligence with dashboards that eliminate manual reporting hours.',
    tailoredH2: 'Tailored analytics experiences for your industry requirements',
    insightsHeading: 'Analytics & BI insights: Latest blogs and expert perspectives',
  },
  'data-engineering': {
    name: 'Data Engineering',
    enterpriseH2: 'Enterprise-Grade Data Engineering with Certified Expertise',
    implHeading: 'How do we implement modern data platforms?',
    implLead:
      'Architect robust data lakes and pipelines that provide a unified source of truth while cutting engineering man-hours.',
    tailoredH2: 'Tailored data platforms for your industry requirements',
    insightsHeading: 'Data engineering insights: Latest blogs and expert perspectives',
  },
  'salesforce-consulting': {
    name: 'Salesforce',
    enterpriseH2: 'Enterprise-Grade Salesforce Consulting with Certified Expertise',
    implHeading: 'How do we implement Salesforce for ROI?',
    implLead: 'Maximize your ROI on Salesforce with strategic automations that free up your sales team.',
    tailoredH2: 'Tailored CRM transformation for your industry requirements',
    insightsHeading: 'Salesforce insights: Latest blogs and expert perspectives',
  },
  'quality-engineering': {
    name: 'Quality Engineering',
    enterpriseH2: 'Enterprise-Grade Quality Engineering with Certified Expertise',
    implHeading: 'How do we implement test automation at scale?',
    implLead:
      'Ensure high-quality releases with automation-first testing that slashes manual QA spending and reduces defect leakage.',
    tailoredH2: 'Tailored quality engineering for your industry requirements',
    insightsHeading: 'Quality & testing insights: Latest blogs and expert perspectives',
  },
  'mobility-services': {
    name: 'Mobility',
    enterpriseH2: 'Enterprise-Grade Mobility Services with Certified Expertise',
    implHeading: 'How do we ship mobile products faster?',
    implLead:
      'Connect everywhere with high-performance apps that drive user retention and cross-platform savings.',
    tailoredH2: 'Tailored mobile solutions for your industry requirements',
    insightsHeading: 'Mobile engineering insights: Latest blogs and expert perspectives',
  },
  'cyber-security': {
    name: 'Cyber Security',
    enterpriseH2: 'Enterprise-Grade Cyber Security Services with Certified Expertise',
    implHeading: 'How do we operationalize security at scale?',
    implLead:
      'Safeguard your digital assets with architectures that prevent costly data breaches and improve compliance posture.',
    tailoredH2: 'Tailored security programs for your industry requirements',
    insightsHeading: 'Security insights: Latest blogs and expert perspectives',
  },
}

const industries = [
  {
    id: 'media',
    tabName: 'Media & Entertainment',
    title: 'Powering Audience-Centric Decisions with Data Intelligence',
    desc: 'We enable media and entertainment enterprises to transform audience engagement through business intelligence and advanced analytics. Our solutions consolidate data across streaming platforms, campaigns, and content workflows to deliver actionable insights.',
    image: '/legacy/images/services-industries/industries/Media-and-Ent.jpg',
    metrics: [
      ['Audience Retention', '+35%'],
      ['Content ROI', '4x'],
    ],
  },
  {
    id: 'manufacturing',
    tabName: 'Manufacturing',
    title: 'Redefining Industrial Efficiency through Autonomous Observability',
    desc: 'Transforming legacy operations into smart factories of the future. Our AI-driven manufacturing solutions provide real-time visibility into machine health, production cycles, and supply chain logistics.',
    image: '/legacy/images/services-industries/industries/Manufacturing.jpg',
    metrics: [
      ['OEE Increase', '22%'],
      ['Downtime Reduction', '60%'],
    ],
  },
  {
    id: 'healthcare',
    tabName: 'Healthcare',
    title: 'Enhancing Patient Outcomes with Predictive Intelligence',
    desc: 'Accelerating the transformation of healthcare delivery through data-driven diagnostics and automated administrative workflows. We help providers secure sensitive patient data while unlocking longitudinal insights that drive better care coordination.',
    image: '/legacy/images/services-industries/industries/Healthcare.jpg',
    metrics: [
      ['Accuracy', '99.8%'],
      ['Admin Savings', '40%'],
    ],
  },
  {
    id: 'automotive',
    tabName: 'Automotive',
    title: 'Accelerating the Journey to Autonomous Mobility',
    desc: 'Supporting the next generation of connected vehicles with cloud-native simulation platforms and edge intelligence. We process petabytes of sensor data to help automakers safe-test autonomous systems and personalize the in-cabin experience.',
    image: '/legacy/images/services-industries/industries/Automotive.jpg',
    metrics: [
      ['Simulation Speed', '10x'],
      ['Data Efficiency', '75%'],
    ],
  },
  {
    id: 'retail',
    tabName: 'Supply Chain & Retail',
    title: 'Optimizing Global Fulfillment with AI Supply Chains',
    desc: 'Bridging the gap between inventory and demand with predictive replenishment and omnichannel analytics. Our retail solutions eliminate stockouts while reducing logistics waste.',
    image: '/legacy/images/services-industries/industries/Supply-Chain.jpg',
    metrics: [
      ['Stockout Redux', '-45%'],
      ['Inventory Sav.', '$1.2M'],
    ],
  },
  {
    id: 'fintech',
    tabName: 'Fintech',
    title: 'Securing Transactions with Real-Time Fraud Prevention',
    desc: 'Empowering financial institutions with AI-driven compliance and risk assessment models. We deploy high-frequency transaction analysis that identifies anomalous patterns in milliseconds.',
    image: '/legacy/images/services-industries/industries/Fintech.jpg',
    metrics: [
      ['Fraud Detection', '99%'],
      ['Trust Score', '4.8x'],
    ],
  },
]

const landingCases = [
  {
    industry: 'Healthcare & Life Sciences',
    title: 'Global Pharma Cloud Migration',
    desc: 'Migrating a legacy manufacturing monolith to a scalable AWS architecture.',
    metricVal: '$2.4M',
    metricLab: 'Annual OPEX Saved',
    image: '/legacy/images/resources/industries/Healthcare-Life_Sciences-2.jpg',
  },
  {
    industry: 'Digital Commerce',
    title: 'AI-Driven Hyper-Personalization',
    desc: 'Deploying real-time recommendation engines for a global retail leader.',
    metricVal: '4x',
    metricLab: 'Revenue ROI Increase',
    image: '/legacy/images/resources/industries/Retail-Consumer_Goods-2.jpg',
  },
  {
    industry: 'Precision Manufacturing',
    title: 'Predictive IoT Observability',
    desc: 'Implementing edge analytics to monitor and predict multi-site machine failure.',
    metricVal: '-60%',
    metricLab: 'Unplanned Downtime',
    image: '/legacy/images/resources/industries/Manufacturing-Industrial-3.jpg',
  },
]

const sharedImplStreams = [
  ['bi-chat-left-dots-fill', '2. AI Consulting', 'AI strategy and operating model', 'We align use cases to value, data readiness, and governance so initiatives move from pilot to production with executive clarity.'],
  ['bi-robot', '3. Agentic AI', 'Agentic workflows and automation', 'We design autonomous agents with guardrails, tool integrations, and observability so teams can scale reliable automation safely.'],
  ['bi-database-fill-gear', '4. Data & AI', 'Data foundations for AI outcomes', 'We modernize ingestion, quality, and feature pipelines so models train on trustworthy data and stay aligned in production.'],
  ['bi-infinity', '5. AIOps & MLOps', 'Production-grade ML operations', 'We implement monitoring, retraining, and release patterns that keep models stable across drift, traffic spikes, and audits.'],
  ['bi-lightning-charge-fill', '6. Hyper Automation', 'End-to-end process automation', 'We connect systems, documents, and decisions to remove manual handoffs while preserving compliance and audit trails.'],
  ['bi-gpu-card', '7. Edge AI', 'Inference where latency matters', 'We deploy optimized models to edge and hybrid footprints for real-time decisions without sacrificing security or control.'],
  ['bi-graph-up-arrow', '8. Vertical AI', 'Industry-tuned models and copilots', 'We package domain ontologies, prompts, and evaluation suites so vertical copilots deliver measurable business lift.'],
  ['bi-building-fill', '9. Enterprise AI', 'Secure enterprise rollout', 'We land AI inside your security, identity, and data boundaries with roadmaps that balance speed, risk, and total cost.'],
]

const stripCases = [
  ['Healthcare', false, 'AI-powered solution for personalized learning', '/legacy/images/resources/case-study/Global-healthcaretechnology.jpg', 'Healthcare case study'],
  ['Finance', true, 'Accelerating content for USA exam apps', '/legacy/images/resources/case-study/Major-financial-services.jpg', 'Finance case study'],
  ['Enterprise', false, 'Optimizing safety for global tech leaders', '/legacy/images/resources/case-study/cloud-services.jpg', 'Enterprise case study'],
] as const

const insightPosts = [
  ['Azure AI + Vectors', false, 'From documents to answers: RAG patterns that survive audits', '/legacy/images/resources/case-study/cloud-services.jpg', 'Azure AI vectors'],
  ['Snowflake Intelligence', true, 'Semantic layers that keep metrics consistent across teams', '/legacy/images/resources/case-study/impact_woman.png', 'Snowflake analytics'],
  ['Azure AI', false, 'Latency budgets for real-time inference without trade-offs', '/legacy/images/resources/case-study/instant_insights.png', 'Real-time ML'],
] as const

const databricksImplStreams = [
  ['bi-magic', '1. Generative AI', 'Generative AI', 'Leverage Databricks generative capabilities through custom Mosaic AI model fine-tuning. We implement autonomous agentic solutions that transform your data into actionable insights, new product ideas, and enhanced customer experiences.'],
  ['bi-graph-up-arrow', '2. Machine Learning & MLOps', 'Machine Learning & MLOps', 'Streamline the full ML lifecycle—from experimentation to production. We deploy robust MLOps pipelines using MLflow to ensure your models are scalable, reproducible, and impactful.'],
  ['bi-sliders', '3. Databricks implementation & optimization', 'Databricks Implementation & Optimization', 'End-to-end setup and fine-tuning of your Databricks environment. We optimize clusters and storage configurations to ensure peak performance at the lowest possible cost.'],
  ['bi-shield-lock', '4. Unity Catalog migration', 'Unity Catalog Migration', 'Modernize your data governance with Unity Catalog. We help you migrate seamlessly while establishing unified access control and data lineage across your enterprise.'],
  ['bi-diagram-3', '5. Data engineering on Databricks', 'Data Engineering on Databricks', 'Build high-performance data pipelines using Delta Live Tables. We ensure your data is always pristine, timely, and ready for advanced analytics and AI.'],
]

const databricksCaseRows = [
  ['Case study', 'Enhancing real-time business impact through dynamic workflows with LLM agents', '/legacy/images/resources/case-study/instant_insights.png', 'LLM agents and workflow automation case study'],
  ['Success story', 'Transforming data engineering with Databricks for a media company', '/legacy/images/resources/case-study/Major-financial-services.jpg', 'Databricks data engineering for media'],
  ['Industry update', 'Enhanced content decisions through real-time analytics', '/legacy/images/resources/case-study/cloud-services.jpg', 'Real-time analytics and content decisions'],
] as const

/** Parallax card art from services.php */
const serviceImageBySlug: Record<string, string> = {
  'ai-machine-learning': '/legacy/images/services-industries/services/AI-and-Machine-Learning.jpg',
  'cloud-native-engineering': '/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg',
  'business-intelligence': '/legacy/images/services-industries/services/Business-Intelligence.jpg',
  'data-engineering': '/legacy/images/services-industries/services/Data-Engineering.jpg',
  'salesforce-consulting': '/legacy/images/services-industries/services/Business-Intelligence1.jpg',
  'quality-engineering': '/legacy/images/services-industries/services/Business-Intelligence1.jpg',
  'mobility-services': '/legacy/images/services-industries/services/Mobility-Services.jpg',
  'cyber-security': '/legacy/images/services-industries/services/Cyber-Security.jpg',
}

function htmlBlock(label: string, html: string): HtmlBlock {
  return {
    blockType: 'htmlEmbed',
    blockName: label,
    label,
    html,
    fullBleed: true,
  }
}

function serviceSlugId(slug: string): string {
  return slug.replace(/[^a-z0-9-]+/gi, '-')
}

/** services.php: journey nav + hero + ledger + parallax stack + industry tabs + case studies + CTA (no inline scripts). */
export function buildServicesLandingHtmlBlocks(): HtmlBlock[] {
  const navLinks = servicesSeed
    .map((service) => {
      const sid = serviceSlugId(service.slug)
      return `<a href="#service-${sid}" class="journey-nav-link">
                <span class="journey-nav-title">${h(service.title)}</span>
                <span class="journey-nav-dot"></span>
            </a>`
    })
    .join('\n')

  const parallaxCards = servicesSeed
    .map((service, index) => {
      const sid = serviceSlugId(service.slug)
      const href = `/services/${service.slug}`
      const stats = service.stats ?? []
      const sub = (service.subServices ?? []).slice(0, 2)
      const imagePath = serviceImageBySlug[service.slug] ?? '/legacy/images/resources/isometric_ai_ml.png'
      return `<div id="service-${sid}" class="parallax-card glass-panel-v5 ${index % 2 !== 0 ? 'parallax-card-reverse' : ''}" style="--stack-index: ${index}; z-index: ${10 + index};">
                    <div class="row align-items-center g-5 ${index % 2 !== 0 ? 'flex-row-reverse' : ''}">
                        <div class="col-lg-6">
                            <span class="parallax-tag">${h(service.tag ?? '')}</span>
                            <h2 class="parallax-title">${h(service.title)}</h2>
                            <p class="parallax-desc">${h(service.excerpt ?? '')}</p>
                            <div class="parallax-stats-grid">
                                ${stats
                                  .map(
                                    (stat) => `<div class="parallax-stat">
                                        <span class="stat-val">${h(stat.value)}</span>
                                        <span class="stat-lab">${h(stat.label)}</span>
                                    </div>`,
                                  )
                                  .join('')}
                            </div>
                            <div class="parallax-sub-list">
                                ${sub
                                  .map(
                                    (subService) => `<div class="sub-pill">
                                        <i class="bi ${h(subService.icon)}"></i>
                                        <span>${h(subService.title)}</span>
                                    </div>`,
                                  )
                                  .join('')}
                            </div>
                            <a href="${href}" class="v5-btn-primary v5-btn-sm mt-5 text-decoration-none">
                                View Full Capability <i class="bi bi-arrow-right ms-2"></i>
                            </a>
                        </div>
                        <div class="col-lg-6">
                            <div class="parallax-visual-container">
                                <img src="${imagePath}" alt="${h(service.title)}" class="img-fluid parallax-img" width="320" height="180" loading="lazy">
                                <div class="parallax-visual-glow"></div>
                            </div>
                        </div>
                    </div>
                </div>`
    })
    .join('\n')

  const industryTabs = industries
    .map(
      (industry, index) =>
        `<button class="industry-tab-btn ${index === 0 ? 'active' : ''}" data-industry-id="${h(industry.id)}">${h(industry.tabName)}</button>`,
    )
    .join('\n')

  const industryPanes = industries
    .map((industry, index) => {
      const metrics = industry.metrics
        .map(
          ([label, value]) => `<div class="score-item">
                                            <span class="score-label">${h(label)}</span>
                                            <span class="score-value text-blue-highlight">${h(value)}</span>
                                        </div>`,
        )
        .join('')
      const detailHref = `/services#industry-${h(industry.id)}`
      return `<div class="industry-content-pane ${index === 0 ? 'active' : ''}" id="industry-${h(industry.id)}">
                    <div class="row align-items-center g-5">
                        <div class="col-lg-6">
                            <div class="industry-pane-img-wrap">
                                <img src="${h(industry.image)}" alt="${h(industry.tabName)}" class="industry-pane-img" width="320" height="180" loading="lazy">
                                <div class="industry-pane-glow"></div>
                            </div>
                        </div>
                        <div class="col-lg-6">
                            <div class="industry-pane-text">
                                <span class="impact-tag">${h(industry.tabName)}</span>
                                <h3 class="pane-impact-title">${h(industry.title)}</h3>
                                <p class="pane-impact-desc">${h(industry.desc)}</p>
                                <div class="impact-scorecard border-top pt-5 mt-5">${metrics}</div>
                                <div class="mt-5 pt-3">
                                    <a href="${detailHref}" class="v5-btn-outline text-decoration-none">
                                        View Case Study <i class="bi bi-arrow-right ms-2"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`
    })
    .join('\n')

  const caseCards = landingCases
    .map(
      (caseStudy) => `<div class="col-lg-4">
                    <div class="case-card">
                        <div class="case-card-img-wrap">
                            <img src="${h(caseStudy.image)}" alt="${h(caseStudy.title)}" class="case-card-img" width="320" height="180" loading="lazy">
                            <div class="case-metric-badge">
                                <span class="case-badge-val">${h(caseStudy.metricVal)}</span>
                                <span class="case-badge-lab">${h(caseStudy.metricLab)}</span>
                            </div>
                        </div>
                        <div class="case-card-content">
                            <span class="case-industry-tag">${h(caseStudy.industry)}</span>
                            <h3 class="case-card-title">${h(caseStudy.title)}</h3>
                            <p class="case-card-desc">${h(caseStudy.desc)}</p>
                            <a href="/case-studies" class="case-link">
                                Read Full Story <i class="bi bi-chevron-right ms-2"></i>
                            </a>
                        </div>
                    </div>
                </div>`,
    )
    .join('\n')

  return [
    htmlBlock(
      'Journey navigator',
      `<nav class="journey-navigator d-none d-xl-block">
    <div class="journey-nav-inner">
        ${navLinks}
    </div>
</nav>`,
    ),
    htmlBlock(
      'Hero (video)',
      `<section class="inner-page-hero">
  <div class="inner-hero-video-wrap" aria-hidden="true">
    <video autoplay muted loop playsinline preload="auto">
      <source src="/legacy/images/media/Banner1-1.mp4" type="video/mp4">
    </video>
  </div>
  <div class="inner-hero-overlay inner-hero-overlay--v5"></div>
  <div class="inner-hero-grid-overlay" aria-hidden="true"></div>
  <div class="inner-hero-ambient" aria-hidden="true"></div>
  <div class="container inner-hero-inner">
    <div class="row">
      <div class="col-lg-8 col-xl-7">
        <nav class="dark-breadcrumb mb-3" aria-label="breadcrumb">
          <a href="/">Home</a>
          <span class="separator mx-1">/</span>
          <span class="current">Services</span>
        </nav>
        <h1 class="inner-hero-title">
          High-Impact Engineering and Solutions with
          <span class="inner-hero-title-accent" style="display:inline">AI, Cloud &amp; Enterprise Platforms</span>
        </h1>
        <p class="inner-hero-subtitle">
          We bridge the gap between ambitious ideas and transformative results through elite AI, Cloud, and Platforms services.
        </p>
        <div class="inner-hero-ctas d-flex flex-wrap gap-3 mt-4">
          <a href="/#contact" class="v5-btn-outline text-decoration-none">Talk to Our Expert</a>
        </div>
      </div>
    </div>
  </div>
</section>`,
    ),
    htmlBlock(
      'Impact ledger',
      `<section class="impact-ledger-section py-5" style="background: #02040a;">
    <div class="container relative">
        <div class="impact-ledger-grid glass-panel-v5">
            <div class="ledger-item">
                <span class="ledger-label">Total Cloud Savings</span>
                <span class="ledger-value text-blue-highlight">$2.4M+</span>
                <p class="ledger-desc">Annual OPEX Reduction</p>
            </div>
            <div class="ledger-item">
                <span class="ledger-label">Manual Effort Saved</span>
                <span class="ledger-value">85%</span>
                <p class="ledger-desc">Automated Workflows</p>
            </div>
            <div class="ledger-item">
                <span class="ledger-label">Production Efficiency</span>
                <span class="ledger-value text-blue-highlight">3.5x</span>
                <p class="ledger-desc">Faster Delivery Cycle</p>
            </div>
            <div class="ledger-item">
                <span class="ledger-label">Risk Mitigation</span>
                <span class="ledger-value">90%</span>
                <p class="ledger-desc">Incident Cost Avoidance</p>
            </div>
        </div>
    </div>
</section>`,
    ),
    htmlBlock(
      'Service stack (parallax)',
      `<section class="services-parallax-section py-10" id="services-explorer" style="background: #02040a;">
    <div class="container">
        <div class="parallax-stack">
            ${parallaxCards}
        </div>
    </div>
</section>`,
    ),
    htmlBlock(
      'Industries (tabs)',
      `<section class="industry-tabbed-section py-20" style="background: #02040a;">
    <div class="container py-10">
        <div class="text-center mb-10">
            <h2 class="impact-heading">Accelerating Performance Across <br><span class="text-blue-highlight">Core Industries</span></h2>
        </div>
        <div class="industry-tab-wrapper mb-15">
            <div class="industry-tab-pill">
                ${industryTabs}
            </div>
        </div>
        <div class="industry-tab-content-root">
            ${industryPanes}
        </div>
    </div>
</section>`,
    ),
    htmlBlock(
      'Case studies',
      `<section class="case-studies-section py-20" style="background: #02040a;">
    <div class="container py-10">
        <div class="row align-items-end mb-15">
            <div class="col-lg-7">
                <span class="impact-tag">Global Success Stories</span>
                <h2 class="impact-heading">Case <span class="text-blue-highlight">Studies</span></h2>
            </div>
            <div class="col-lg-5 text-lg-end">
                <p class="impact-lead mb-5">Measured ROI achieved across global enterprises through the precision application of AI and engineering.</p>
                <a href="/case-studies" class="v5-btn-outline">View All Case Studies <i class="bi bi-arrow-right ms-2"></i></a>
            </div>
        </div>
        <div class="row g-5">
            ${caseCards}
        </div>
    </div>
</section>`,
    ),
    htmlBlock(
      'CTA',
      `<section class="services-cta-section">
    <div class="container">
        <div class="services-cta-card">
            <h2>Ready to reinvent your business?</h2>
            <p>Our experts are ready to guide you through the complexities of digital transformation. Let's build something extraordinary together.</p>
            <div class="d-flex justify-content-center gap-3">
                <a href="/#contact" class="v5-btn-outline text-decoration-none">Schedule a Discovery Call</a>
                <a href="/case-studies" class="v5-btn-outline">View Case Studies</a>
            </div>
        </div>
    </div>
</section>`,
    ),
  ]
}

function buildImplStreamsHtml(params: { implHeading: string; implLead: string }): { buttonsHtml: string; panesHtml: string } {
  const firstShort = `1. ${params.implHeading.replace(/^How do we implement\s+/i, '').replace(/\?$/, '')}`

  const firstBtn = `<button type="button"
                                        class="service-stream-btn service-list-item d-flex align-items-center gap-3 active"
                                        role="tab"
                                        aria-selected="true"
                                        data-impl-index="0"
                                        id="impl-tab-0">
                                    <i class="bi bi-cpu-fill" aria-hidden="true"></i>
                                    <span>${h(firstShort)}</span>
                                </button>`

  const restBtns = sharedImplStreams
    .map(
      ([icon, short], idx) => `<button type="button"
                                        class="service-stream-btn service-list-item d-flex align-items-center gap-3"
                                        role="tab"
                                        aria-selected="false"
                                        data-impl-index="${idx + 1}"
                                        id="impl-tab-${idx + 1}">
                                    <i class="bi ${h(icon)}" aria-hidden="true"></i>
                                    <span>${h(short)}</span>
                                </button>`,
    )
    .join('\n')

  const firstPane = `<div class="impl-pane active"
                                     role="tabpanel"
                                     id="impl-panel-0"
                                     aria-labelledby="impl-tab-0"
                                     data-impl-index="0">
                                    <h3 class="text-white fw-bold mb-4">${h(params.implHeading)}</h3>
                                    <p class="text-white-50 mb-4 fs-5 lh-base">${h(params.implLead)}</p>
                                    <a href="/#contact" class="v5-btn-primary mb-5 text-decoration-none d-inline-block">Learn More</a>
                                    <div class="mt-5 pt-1 border-top border-white border-opacity-10">
                                            <h4 class="text-white fw-bold mb-4">Quick links</h4>
                                            <div class="row g-4">
                                                <div class="col-md-4">
                                                    <a href="/blogs" class="text-white-50 text-decoration-none small hover-white">How to implement Gen AI solutions on e-commerce platforms</a>
                                                </div>
                                                <div class="col-md-4">
                                                    <a href="/blogs" class="text-white-50 text-decoration-none small hover-white">How to implement Gen AI solutions on e-commerce platforms</a>
                                                </div>
                                                <div class="col-md-4">
                                                    <a href="/blogs" class="text-white-50 text-decoration-none small hover-white">How to implement Gen AI solutions on e-commerce platforms</a>
                                                </div>
                                            </div>
                                        </div>
                                </div>`

  const restPanes = sharedImplStreams
    .map(
      ([, , title, lead], idx) => `<div class="impl-pane"
                                     role="tabpanel"
                                     id="impl-panel-${idx + 1}"
                                     aria-labelledby="impl-tab-${idx + 1}"
                                     data-impl-index="${idx + 1}">
                                    <h3 class="text-white fw-bold mb-4">${h(title)}</h3>
                                    <p class="text-white-50 mb-4 fs-5 lh-base">${h(lead)}</p>
                                    <a href="/#contact" class="v5-btn-primary mb-5 text-decoration-none d-inline-block">Learn More</a>
                                </div>`,
    )
    .join('\n')

  return {
    buttonsHtml: `${firstBtn}\n${restBtns}`,
    panesHtml: `${firstPane}\n${restPanes}`,
  }
}

/** service-detail.php body sections (hero is still rendered by LiveServiceDetail). */
export function buildServiceDetailHtmlBlocks(slug: string): HtmlBlock[] | null {
  const config = detailConfigBySlug[slug]
  if (!config) return null

  /* ── Capability process steps (replaces tab nav + panel) ─── */
  const firstShort = config.implHeading
    .replace(/^How do we implement\s+/i, '')
    .replace(/\?$/, '')

  const allSteps = [
    { icon: 'bi-cpu-fill', short: config.name, title: config.name, lead: config.implLead, isFirst: true },
    ...sharedImplStreams.map(([icon, short, title, lead]) => ({
      icon,
      short: short.replace(/^\d+\.\s*/, ''),
      title,
      lead,
      isFirst: false,
    })),
  ]

  /* Timeline: left axis + full right card with outcomes */
  const timelineItems = allSteps
    .map(({ icon, short, title, lead, isFirst }, idx) => {
      const num = String(idx + 1).padStart(2, '0')
      const caseStudyHref = `/case-studies?service=${encodeURIComponent(String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''))}`
      const statA = `${(idx + 2) * 10}%`
      const statB = `${(idx + 1) * 2}x`
      const statC = `${(idx + 2) * 4}+`
      const card = `<div class="impl-pane sd-tl-card ${idx === 0 ? 'active' : ''}"
        role="tabpanel"
        id="impl-panel-${idx}"
        aria-labelledby="impl-tab-${idx}"
        data-impl-index="${idx}">
        <div class="sd-tl-card-layout row g-4 align-items-stretch">
          <div class="col-lg-7 sd-tl-main">
            <span class="sd-eyebrow">${num} — ${h(short)}</span>
            <h3 class="sd-pane-title mb-2">${h(title)}</h3>
            <p class="sd-pane-lead mb-3" style="font-size:0.9rem;">${h(lead)}</p>
            <div class="sd-quick-links">
              <span class="sd-quick-links-label">Quick Links</span>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <a href="#capabilities" class="sd-quick-link">Capabilities</a>
                <a href="#outcomes" class="sd-quick-link">Outcomes</a>
                <a href="${caseStudyHref}" class="sd-quick-link">Case Studies</a>
              </div>
            </div>
          </div>
          <div class="col-lg-5 sd-tl-side">
            <h4 class="sd-outcomes-title mb-0">Outcome Snapshot</h4>
            <p class="sd-outcomes-copy mb-0">Business impact delivered through measurable engineering outcomes and repeatable delivery accelerators.</p>
            <div class="sd-outcome-stats">
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statA}</span><span class="sd-outcome-label">Faster Delivery</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statB}</span><span class="sd-outcome-label">Productivity Gain</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statC}</span><span class="sd-outcome-label">Key Outcomes</span></div>
            </div>
            <a href="${caseStudyHref}" class="sd-case-link mt-3">
              View Related Case Studies
              <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>`
      const dot = `<div class="sd-tl-axis">
        <button type="button"
          class="service-stream-btn sd-tl-dot ${idx === 0 ? 'active' : ''}"
          role="tab"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          data-impl-index="${idx}"
          id="impl-tab-${idx}"
          aria-label="${h(short)}">
          <i class="bi ${h(icon)}" aria-hidden="true"></i>
        </button>
      </div>`
      return `<div class="sd-tl-item">
        ${dot}
        ${card}
      </div>`
    })
    .join('\n')

  /* ── Case study cards ───────────────────────────────────── */
  const caseCards = stripCases
    .map(
      ([cat, , title, img, alt]) => `<div class=”col-md-4 d-flex”>
       <article class=”sd-case-card w-100”>
         <div class=”sd-case-image”>
           <img src=”${h(img)}” alt=”${h(alt)}” width=”640” height=”360” loading=”lazy”>
           <div class=”sd-case-image-overlay”></div>
         </div>
         <div class=”sd-case-body”>
           <span class=”sd-case-tag”>${h(cat)}</span>
           <h3 class=”sd-case-title”>${h(title)}</h3>
           <a href=”/case-studies” class=”sd-case-cta”>
             Read Full Story <i class=”bi bi-arrow-right” aria-hidden=”true”></i>
           </a>
         </div>
       </article>
     </div>`,
    )
    .join('\n')

  /* ── Insight cards ──────────────────────────────────────── */
  const insightCards = insightPosts
    .map(
      ([badge, , title, img, alt]) => `<div class=”col-md-4 d-flex”>
       <article class=”sd-insight-card w-100”>
         <div class=”sd-insight-image”>
           <img src=”${h(img)}” alt=”${h(alt)}” width=”640” height=”360” loading=”lazy”>
         </div>
         <div class=”sd-insight-body”>
           <span class=”sd-insight-badge”>${h(badge)}</span>
           <h3 class=”sd-insight-title”>${h(title)}</h3>
           <a href=”/blogs” class=”sd-insight-cta”>
             Read Article <i class=”bi bi-arrow-right” aria-hidden=”true”></i>
           </a>
         </div>
       </article>
     </div>`,
    )
    .join('\n')

  return [
    /* 1 — IMPACT METRICS BAR */
    htmlBlock(
      'Impact metrics',
      `<section class=”sd-metrics-bar”>
  <div class=”container”>
    <div class=”sd-metrics-grid”>
      <div class=”sd-metric”>
        <span class=”sd-metric-val”>$2.4M+</span>
        <span class=”sd-metric-key”>Annual OPEX Saved</span>
        <p class=”sd-metric-desc”>Cost reduction across cloud migrations</p>
      </div>
      <div class=”sd-metric”>
        <span class=”sd-metric-val”>85%</span>
        <span class=”sd-metric-key”>Manual Effort Eliminated</span>
        <p class=”sd-metric-desc”>Automated end-to-end workflows</p>
      </div>
      <div class=”sd-metric”>
        <span class=”sd-metric-val”>3.5x</span>
        <span class=”sd-metric-key”>Faster Delivery</span>
        <p class=”sd-metric-desc”>Accelerated release cycles</p>
      </div>
      <div class=”sd-metric”>
        <span class=”sd-metric-val”>90%</span>
        <span class=”sd-metric-key”>Risk Mitigation</span>
        <p class=”sd-metric-desc”>Incident cost avoidance</p>
      </div>
    </div>
  </div>
</section>`,
    ),

    /* 2 — CAPABILITY TIMELINE */
    htmlBlock(
      'Capability navigator',
      `<section class=”sd-capabilities section-enterprise-services”>
  <div class=”container”>
    <div class=”sd-cap-header”>
      <span class=”sd-eyebrow”>Our Approach</span>
      <h2 class=”sd-section-title”>${h(config.enterpriseH2)}</h2>
    </div>
    <div class=”sd-timeline” role=”tablist” aria-label=”Capability areas”>
      <div class=”sd-tl-line-track” aria-hidden=”true”><div class=”sd-tl-line-fill”></div></div>
      ${timelineItems}
    </div>
  </div>
</section>`,
    ),

    /* 3 — CASE STUDIES */
    htmlBlock(
      'Case studies',
      `<section class=”sd-cases-section”>
  <div class=”container”>
    <div class=”row align-items-end sd-section-header mb-0”>
      <div class=”col-lg-7”>
        <span class=”sd-eyebrow”>Client Impact</span>
        <h2 class=”sd-section-title mb-0”>
          Proven Results Across <span class=”sd-blue-text”>Global Enterprises</span>
        </h2>
      </div>
      <div class=”col-lg-5 text-lg-end mt-3 mt-lg-0”>
        <a href=”/case-studies” class=”v5-btn-outline text-decoration-none”>
          View All Case Studies <i class=”bi bi-arrow-right ms-2”></i>
        </a>
      </div>
    </div>
    <div class=”row g-4 mt-4 align-items-stretch”>
      ${caseCards}
    </div>
  </div>
</section>`,
    ),

    /* 4 — INDUSTRY SOLUTIONS */
    htmlBlock(
      'Industry solutions',
      `<section class=”sd-industries-section”>
  <div class=”container position-relative z-1”>
    <div class=”row align-items-end sd-section-header mb-4”>
      <div class=”col-lg-7”>
        <span class=”sd-eyebrow”>Industry Focus</span>
        <h2 class=”sd-section-title mb-0”>${h(config.tailoredH2)}</h2>
      </div>
      <div class=”col-lg-5 text-lg-end mt-3 mt-lg-0”>
        <a href=”/services” class=”v5-btn-outline text-decoration-none”>
          Explore All Industries <i class=”bi bi-arrow-right ms-2”></i>
        </a>
      </div>
    </div>
    <div class=”sd-industry-grid”>
      <a href=”/services#industry-healthcare” class=”sd-industry-card”>
        <div class=”sd-industry-icon-box”><i class=”bi bi-heart-pulse” aria-hidden=”true”></i></div>
        <span class=”sd-industry-name”>Healthcare</span>
      </a>
      <a href=”/services#industry-automotive” class=”sd-industry-card”>
        <div class=”sd-industry-icon-box”><i class=”bi bi-car-front-fill” aria-hidden=”true”></i></div>
        <span class=”sd-industry-name”>Automotive</span>
      </a>
      <a href=”/services#industry-fintech” class=”sd-industry-card”>
        <div class=”sd-industry-icon-box”><i class=”bi bi-bank” aria-hidden=”true”></i></div>
        <span class=”sd-industry-name”>Fintech</span>
      </a>
      <a href=”/services#industry-retail” class=”sd-industry-card”>
        <div class=”sd-industry-icon-box”><i class=”bi bi-truck” aria-hidden=”true”></i></div>
        <span class=”sd-industry-name”>Supply Chain</span>
      </a>
      <a href=”/services#industry-manufacturing” class=”sd-industry-card”>
        <div class=”sd-industry-icon-box”><i class=”bi bi-gear-fill” aria-hidden=”true”></i></div>
        <span class=”sd-industry-name”>Manufacturing</span>
      </a>
      <a href=”/services#industry-media” class=”sd-industry-card”>
        <div class=”sd-industry-icon-box”><i class=”bi bi-play-btn-fill” aria-hidden=”true”></i></div>
        <span class=”sd-industry-name”>Media &amp; Ent.</span>
      </a>
    </div>
    <div class=”sd-industry-bullets”>
      <div class=”row g-4”>
        <div class=”col-lg-6”>
          <ul class=”sd-bullet-list”>
            <li><span class=”sd-bullet-dot”></span>Outcome-led roadmaps that align stakeholders, budgets, and delivery milestones.</li>
            <li><span class=”sd-bullet-dot”></span>Security, compliance, and data governance baked into delivery — not bolted on later.</li>
          </ul>
        </div>
        <div class=”col-lg-6”>
          <ul class=”sd-bullet-list”>
            <li><span class=”sd-bullet-dot”></span>Measurable KPIs with observability instrumentation from day one.</li>
            <li><span class=”sd-bullet-dot”></span>Playbooks for scale: runbooks, team training, and operational handoff.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>`,
    ),

    /* 5 — INSIGHTS */
    htmlBlock(
      'Insights',
      `<section class=”sd-insights-section”>
  <div class=”container”>
    <div class=”row align-items-end sd-section-header mb-0”>
      <div class=”col-lg-8”>
        <span class=”sd-eyebrow”>Knowledge Hub</span>
        <h2 class=”sd-section-title mb-0”>${h(config.insightsHeading)}</h2>
      </div>
      <div class=”col-lg-4 text-lg-end mt-3 mt-lg-0”>
        <a href=”/blogs” class=”v5-btn-outline text-decoration-none”>
          All Articles <i class=”bi bi-arrow-right ms-2”></i>
        </a>
      </div>
    </div>
    <div class=”row g-4 mt-4 align-items-stretch”>
      ${insightCards}
    </div>
  </div>
</section>`,
    ),

    /* 6 — TESTIMONIALS */
    htmlBlock(
      'Testimonials',
      `<section class=”sd-testimonials-section”>
  <div class=”container”>
    <div class=”sd-section-header text-center”>
      <span class=”sd-eyebrow”>Client Voices</span>
      <h2 class=”sd-section-title”>
        What clients say about our<br>
        <span class=”sd-blue-text”>enterprise ${h(config.name)} work</span>
      </h2>
    </div>
    <div class=”row g-4 g-lg-5 justify-content-center”>
      <div class=”col-lg-5 d-flex”>
        <article class=”sd-tcard w-100”>
          <span class=”sd-tcard-quote-mark” aria-hidden=”true”>”</span>
          <h4 class=”sd-tcard-head”>Smarter streaming starts here</h4>
          <p class=”sd-tcard-text”>Info Services helped us build smart AI agents using Amazon Bedrock. From voice to email, they made it easy to launch fast and grow quickly.</p>
          <div class=”sd-tcard-meta”>
            <div class=”sd-tcard-logo”>
              <img src=”/legacy/images/clients/hbo-max.png” width=”32” height=”32” alt=”HBO Max” loading=”lazy”>
            </div>
            <div>
              <p class=”sd-tcard-name”>Frank Windelski</p>
              <p class=”sd-tcard-role”>CTO, Global Media</p>
            </div>
          </div>
        </article>
      </div>
      <div class=”col-lg-5 d-flex”>
        <article class=”sd-tcard w-100”>
          <span class=”sd-tcard-quote-mark” aria-hidden=”true”>”</span>
          <h4 class=”sd-tcard-head”>Cloud AI mastery</h4>
          <p class=”sd-tcard-text”>Their team's expertise in Azure and AWS AI services was pivotal for our digital transformation journey. Scalable, secure, and genuinely smart.</p>
          <div class=”sd-tcard-meta”>
            <div class=”sd-tcard-logo”>
              <img src=”/legacy/images/clients/ford.png” width=”40” height=”28” alt=”Ford” loading=”lazy”>
            </div>
            <div>
              <p class=”sd-tcard-name”>Sarah Jenkins</p>
              <p class=”sd-tcard-role”>VP, Innovation</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </div>
</section>`,
    ),

    /* 7 — FAQ */
    htmlBlock(
      'FAQ',
      `<section class=”sd-faq-section”>
  <div class=”container”>
    <div class=”row justify-content-center”>
      <div class=”col-lg-8”>
        <div class=”sd-section-header text-center”>
          <span class=”sd-eyebrow”>Common Questions</span>
          <h2 class=”sd-section-title”>Frequently Asked Questions</h2>
        </div>
        <div class=”accordion” id=”sdFaqAccordion”>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button”
                      data-bs-toggle=”collapse” data-bs-target=”#sdFaq1”
                      aria-expanded=”false” aria-controls=”sdFaq1”>
                What makes Info Services a trusted provider of ${h(config.name)} solutions?
              </button>
            </h3>
            <div id=”sdFaq1” class=”accordion-collapse collapse” data-bs-parent=”#sdFaqAccordion”>
              <div class=”accordion-body”>
                Our expertise spans modern data stacks, human-in-the-loop AI, and enterprise-grade security — ensuring your ${h(config.name)} initiatives are impactful, resilient, and production-safe from day one.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button”
                      data-bs-toggle=”collapse” data-bs-target=”#sdFaq2”
                      aria-expanded=”false” aria-controls=”sdFaq2”>
                Does Info Services offer end-to-end ${h(config.name)} implementation?
              </button>
            </h3>
            <div id=”sdFaq2” class=”accordion-collapse collapse” data-bs-parent=”#sdFaqAccordion”>
              <div class=”accordion-body”>
                Yes. We cover the full lifecycle — from initial consulting and data preparation through model deployment, system integration, and ongoing operations and monitoring.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button”
                      data-bs-toggle=”collapse” data-bs-target=”#sdFaq3”
                      aria-expanded=”false” aria-controls=”sdFaq3”>
                What industries does Info Services support with ${h(config.name)}?
              </button>
            </h3>
            <div id=”sdFaq3” class=”accordion-collapse collapse” data-bs-parent=”#sdFaqAccordion”>
              <div class=”accordion-body”>
                We have deep vertical expertise in Healthcare &amp; Life Sciences, Financial Services, Manufacturing, Retail &amp; Supply Chain, and Media &amp; Entertainment — each with domain-specific playbooks and reference architectures.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button”
                      data-bs-toggle=”collapse” data-bs-target=”#sdFaq4”
                      aria-expanded=”false” aria-controls=”sdFaq4”>
                How does Info Services ensure ${h(config.name)} solutions are production-ready?
              </button>
            </h3>
            <div id=”sdFaq4” class=”accordion-collapse collapse” data-bs-parent=”#sdFaqAccordion”>
              <div class=”accordion-body”>
                Through rigorous testing gates, automated monitoring pipelines, and strict adherence to DevSecOps principles — plus a dedicated hypercare period post-launch to ensure stability and continuous improvement.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button”
                      data-bs-toggle=”collapse” data-bs-target=”#sdFaq5”
                      aria-expanded=”false” aria-controls=”sdFaq5”>
                How quickly can Info Services deliver measurable ${h(config.name)} outcomes?
              </button>
            </h3>
            <div id=”sdFaq5” class=”accordion-collapse collapse” data-bs-parent=”#sdFaqAccordion”>
              <div class=”accordion-body”>
                Most engagements deliver a working proof-of-concept within 6 weeks and production-ready results within 90–120 days, using our accelerator frameworks and pre-built reference architectures.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`,
    ),

    /* 8 — TECHNOLOGY PARTNERS */
    htmlBlock(
      'Technology partners',
      `<section class=”sd-partners-section”>
  <div class=”container”>
    <p class=”sd-partners-label”>Certified Technology Partners</p>
    <div class=”sd-partners-row”>
      <img src=”/legacy/images/assets/Databricks_Logo.png”
           style=”max-height: 36px; filter: invert(1) brightness(2);”
           alt=”Databricks” width=”160” height=”36” loading=”lazy”>
      <img src=”/legacy/images/assets/partner_salesforce.svg”
           style=”max-height: 36px;”
           alt=”Salesforce” width=”160” height=”36” loading=”lazy”>
      <span class=”text-white fw-bold” style=”font-size: 1.65rem; letter-spacing: -1px;”>aws</span>
      <span class=”text-white fw-bold” style=”font-size: 1.35rem;”>Azure</span>
    </div>
  </div>
</section>`,
    ),
  ]
}

const databricksImplFeatures: Record<number, string[]> = {
  0: ['Custom Mosaic AI fine-tuning', 'Agentic workflow design', 'LLM evaluation & monitoring', 'RAG pipeline implementation'],
  1: ['MLflow experiment tracking', 'Model serving & endpoints', 'Feature store management', 'A/B testing frameworks'],
  2: ['Cluster auto-scaling setup', 'Delta Lake optimization', 'Cost governance dashboards', 'Performance benchmarking'],
  3: ['Unity Catalog migration', 'Row & column-level security', 'Data lineage mapping', 'Cross-workspace governance'],
  4: ['Delta Live Tables pipelines', 'Streaming ingestion (Kafka)', 'Data quality SLAs', 'Multi-cloud data mesh'],
}

function buildDatabricksImplHtml(): string {
  return databricksImplStreams
    .map(([icon, short, title, lead], idx) => {
      const num = String(idx + 1).padStart(2, '0')
      const isLeft = idx % 2 === 0
      const feats = (databricksImplFeatures[idx] || [])
        .map((f) => `<li>${h(f)}</li>`)
        .join('')
      const card = `<div class="impl-pane sd-tl-card ${isLeft ? 'sd-tl-card--left' : 'sd-tl-card--right'} ${idx === 0 ? 'active' : ''}"
        role="tabpanel"
        id="db-impl-panel-${idx}"
        aria-labelledby="db-impl-tab-${idx}"
        data-impl-index="${idx}">
        <span class="sd-eyebrow">${num} — ${h(short.replace(/^\d+\.\s*/, ''))}</span>
        <h3 class="sd-pane-title mb-2">${h(title)}</h3>
        <p class="sd-pane-lead mb-3" style="font-size:0.9rem;">${h(lead)}</p>
        ${feats ? `<ul class="dbl-pane-features mb-3">${feats}</ul>` : ''}
        <a href="/#contact" class="sd-pane-cta text-decoration-none">
          Explore This Capability <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </a>
      </div>`
      const dot = `<div class="sd-tl-axis">
        <button type="button"
          class="service-stream-btn sd-tl-dot ${idx === 0 ? 'active' : ''}"
          role="tab"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          data-impl-index="${idx}"
          id="db-impl-tab-${idx}"
          aria-label="${h(short.replace(/^\d+\.\s*/, ''))}">
          <i class="bi ${h(icon)}" aria-hidden="true"></i>
        </button>
      </div>`
      const empty = `<div class="sd-tl-empty"></div>`
      return `<div class="sd-tl-item">
        ${isLeft ? card : empty}
        ${dot}
        ${isLeft ? empty : card}
      </div>`
    })
    .join('\n')
}

/** databricks.php body (hero stays as CMS hero block on the page). */
export function buildDatabricksHtmlBlocks(): HtmlBlock[] {
  const dbCases = databricksCaseRows
    .map(
      ([cat, title, img, alt]) => `<div class=”col-md-4 d-flex”>
        <div class=”dbl-case-card w-100 d-flex flex-column”>
          <div class=”ratio ratio-16x9 dbl-case-media”>
            <img src=”${h(img)}” class=”object-fit-cover” alt=”${h(alt)}” width=”640” height=”360” loading=”lazy”>
            <div class=”dbl-case-media-overlay”></div>
          </div>
          <div class=”dbl-case-body d-flex flex-column flex-grow-1”>
            <span class=”dbl-case-tag”>${h(cat)}</span>
            <h3 class=”dbl-case-title flex-grow-1”>${h(title)}</h3>
            <a href=”/case-studies” class=”v5-btn-outline v5-btn-sm text-decoration-none mt-4 align-self-start”>Read Story</a>
          </div>
        </div>
      </div>`,
    )
    .join('\n')

  const dbImplTimeline = buildDatabricksImplHtml()

  const certLabels = [
    'Databricks Certified\nData Engineer Associate',
    'Databricks Certified\nData Engineer Professional',
    'Databricks Certified\nAssociate Developer for Apache Spark',
    'Databricks Certified\nMachine Learning Associate',
    'Databricks Certified\nMachine Learning Professional',
    'Databricks Certified\nData Analyst Associate',
  ]

  const certItems = certLabels
    .map(
      (label) => `<div class=”dbl-cert-item”>
        <img src=”/legacy/images/assets/Databricks_Logo.png” width=”40” height=”40” class=”opacity-60” alt=”Databricks” loading=”lazy”>
        <span class=”dbl-cert-item-label”>${label.replace('\n', '<br>')}</span>
      </div>`,
    )
    .join('')

  return [
    htmlBlock(
      'Impact metrics',
      `<section class=”dbl-metrics-bar”>
  <div class=”container”>
    <div class=”dbl-metrics-grid”>
      <div class=”dbl-metric”>
        <span class=”dbl-metric-val”>150+</span>
        <span class=”dbl-metric-label”>Databricks Projects</span>
      </div>
      <div class=”dbl-metric”>
        <span class=”dbl-metric-val”>40%</span>
        <span class=”dbl-metric-label”>Avg. Cost Reduction</span>
      </div>
      <div class=”dbl-metric”>
        <span class=”dbl-metric-val”>3×</span>
        <span class=”dbl-metric-label”>Faster Model Deployment</span>
      </div>
      <div class=”dbl-metric”>
        <span class=”dbl-metric-val”>99.9%</span>
        <span class=”dbl-metric-label”>Pipeline Uptime SLA</span>
      </div>
    </div>
  </div>
</section>`,
    ),
    htmlBlock(
      'Certifications',
      `<section class=”dbl-cert-section”>
  <div class=”container”>
    <div class=”row align-items-center g-5”>
      <div class=”col-lg-5 text-center text-lg-start”>
        <div class=”dbl-cert-logo-wrap mx-auto mx-lg-0 mb-4 mb-lg-0” style=”max-width: fit-content;”>
          <img src=”/legacy/images/assets/Databricks_Logo.png”
               alt=”Databricks Silver Partner”
               width=”260”
               height=”130”
               loading=”lazy”
               style=”filter: drop-shadow(0 0 24px rgba(59,150,255,0.2)); max-width: 260px;”>
        </div>
      </div>
      <div class=”col-lg-7”>
        <span class=”dbl-cert-kicker”>Enterprise Expertise</span>
        <h2 class=”display-5 fw-bold mb-4 text-white lh-sm”>Databricks-Certified<br>Knowledge Backing Our Services</h2>
        <p class=”text-white-50 mb-4” style=”font-size: 1.05rem; line-height: 1.7;”>Our team holds multiple certifications spanning data engineering, data science, and ML engineering on the Databricks Lakehouse Platform — ensuring every engagement is backed by verified expertise.</p>
        <div class=”dbl-cert-grid”>${certItems}</div>
      </div>
    </div>
  </div>
</section>`,
    ),
    htmlBlock(
      'Client stories',
      `<section class=”dbl-stories-section”>
  <div class=”container”>
    <div class=”text-center mb-5”>
      <span class=”dbl-stories-eyebrow”>Client Stories</span>
      <h2 class=”display-5 fw-bold text-white mt-3 mb-3”>Real Results, Real Impact</h2>
      <p class=”text-white-50 mx-auto” style=”max-width: 560px; font-size: 1.05rem;”>See how we've helped enterprises unlock the full potential of the Databricks Lakehouse Platform.</p>
    </div>
    <div class=”row g-4 align-items-stretch”>${dbCases}</div>
  </div>
</section>`,
    ),
    htmlBlock(
      'Databricks services (timeline)',
      `<section id=”db-enterprise-services” class=”dbl-services-section section-enterprise-services”>
  <div class=”container”>
    <div class=”sd-cap-header”>
      <span class=”sd-eyebrow”>Our Approach</span>
      <h2 class=”sd-section-title”>Comprehensive Databricks <span class=”sd-blue-text”>Services</span></h2>
    </div>
    <div class=”sd-timeline” role=”tablist” aria-label=”Databricks services”>
      <div class=”sd-tl-line-track” aria-hidden=”true”><div class=”sd-tl-line-fill”></div></div>
      ${dbImplTimeline}
    </div>
  </div>
</section>`,
    ),
    htmlBlock(
      'Testimonials',
      `<section class=”dbl-testimonials-section”>
  <div class=”container position-relative z-2”>
    <div class=”text-center mb-5”>
      <span class=”dbl-cert-kicker”>Client Voices</span>
      <h2 class=”display-5 fw-bold text-white mt-3”>What Our Clients Say</h2>
    </div>
    <div class=”row g-4 justify-content-center align-items-stretch”>
      <div class=”col-lg-5 d-flex”>
        <div class=”dbl-tcard w-100”>
          <span class=”dbl-tcard-quote-mark”>”</span>
          <h4 class=”dbl-tcard-head”>Smarter streaming starts here</h4>
          <p class=”dbl-tcard-quote”>Info Services helped us build smart AI agents using Amazon Bedrock. From voice to email, they made it easy to launch fast and grow quickly — we went from pilot to production in under 8 weeks.</p>
          <div class=”dbl-tmeta”>
            <div class=”dbl-tlogo-pill”>
              <img src=”/legacy/images/clients/hbo-max.png” width=”28” height=”28” alt=”HBO Max” loading=”lazy”>
            </div>
            <div>
              <p class=”dbl-tname”>Frank Windelski</p>
              <p class=”dbl-trole”>CTO, Global Media</p>
            </div>
          </div>
        </div>
      </div>
      <div class=”col-lg-5 d-flex”>
        <div class=”dbl-tcard w-100”>
          <span class=”dbl-tcard-quote-mark”>”</span>
          <h4 class=”dbl-tcard-head”>Cloud AI mastery at scale</h4>
          <p class=”dbl-tcard-quote”>Their team's expertise in Azure and AWS AI services was pivotal for our digital transformation. Scalable, secure, and smart — we reduced data processing costs by 42% in the first quarter.</p>
          <div class=”dbl-tmeta”>
            <div class=”dbl-tlogo-pill”>
              <img src=”/legacy/images/clients/ford.png” width=”36” height=”24” alt=”Ford” loading=”lazy”>
            </div>
            <div>
              <p class=”dbl-tname”>Sarah Jenkins</p>
              <p class=”dbl-trole”>VP Innovation, Automotive</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`,
    ),
    htmlBlock(
      'FAQ',
      `<section class=”dbl-faq-section”>
  <div class=”container”>
    <div class=”text-center mb-5”>
      <span class=”dbl-cert-kicker”>FAQ</span>
      <h2 class=”display-5 fw-bold text-white mt-3”>Frequently Asked Questions</h2>
    </div>
    <div class=”row justify-content-center”>
      <div class=”col-lg-9”>
        <div class=”accordion accordion-flush” id=”faqDatabricks”>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button” data-bs-toggle=”collapse” data-bs-target=”#dbFaq1” aria-expanded=”false” aria-controls=”dbFaq1”>
                What is the Databricks Lakehouse Platform and why should I consider it?
              </button>
            </h3>
            <div id=”dbFaq1” class=”accordion-collapse collapse” data-bs-parent=”#faqDatabricks”>
              <div class=”accordion-body”>
                The Lakehouse Platform unifies the best of data lakes and data warehouses on a single platform. It handles all your data, analytics, and AI workloads together — dramatically reducing architectural complexity, lowering total cost of ownership, and accelerating time to insight.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button” data-bs-toggle=”collapse” data-bs-target=”#dbFaq2” aria-expanded=”false” aria-controls=”dbFaq2”>
                What ROI can I expect from a Databricks implementation?
              </button>
            </h3>
            <div id=”dbFaq2” class=”accordion-collapse collapse” data-bs-parent=”#faqDatabricks”>
              <div class=”accordion-body”>
                Our clients typically see 30–50% reduction in infrastructure costs, 3× faster model deployment cycles, and measurable improvements in data pipeline reliability within the first 90 days. We establish baseline metrics on day one so ROI is always trackable.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button” data-bs-toggle=”collapse” data-bs-target=”#dbFaq3” aria-expanded=”false” aria-controls=”dbFaq3”>
                How does Databricks compare to traditional data warehousing solutions?
              </button>
            </h3>
            <div id=”dbFaq3” class=”accordion-collapse collapse” data-bs-parent=”#faqDatabricks”>
              <div class=”accordion-body”>
                Unlike traditional warehouses, Databricks natively handles unstructured data, streaming workloads, and advanced AI on the same platform — eliminating costly ETL pipelines between separate systems and enabling real-time analytics at scale.
              </div>
            </div>
          </div>
          <div class=”accordion-item”>
            <h3 class=”accordion-header m-0”>
              <button class=”accordion-button collapsed” type=”button” data-bs-toggle=”collapse” data-bs-target=”#dbFaq4” aria-expanded=”false” aria-controls=”dbFaq4”>
                How long does a typical Databricks implementation take?
              </button>
            </h3>
            <div id=”dbFaq4” class=”accordion-collapse collapse” data-bs-parent=”#faqDatabricks”>
              <div class=”accordion-body”>
                A foundational Databricks setup (environment, basic pipelines, security) typically takes 4–8 weeks. Full enterprise rollouts with advanced ML/AI capabilities range from 3–6 months. We use phased delivery so you see value early and often.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`,
    ),
    htmlBlock(
      'Insights',
      `<section class=”dbl-insights-section”>
  <div class=”container”>
    <div class=”text-center mb-5”>
      <span class=”dbl-cert-kicker”>Insights</span>
      <h2 class=”display-5 fw-bold text-white mt-3”>Latest Databricks Perspectives</h2>
    </div>
    <div class=”row g-4 align-items-stretch”>
      <div class=”col-md-4 d-flex”>
        <article class=”dbl-insight-card w-100”>
          <div class=”dbl-insight-media dbl-insight-media--a”>
            <img src=”/legacy/images/assets/Databricks_Logo.png” width=”110” height=”44” class=”opacity-50” alt=”Databricks” loading=”lazy”>
          </div>
          <div class=”dbl-insight-body”>
            <span class=”dbl-insight-tag”>Checklist</span>
            <h3 class=”dbl-insight-title”>Comprehensive Databricks implementation checklist for enterprise teams</h3>
            <a href=”/blogs” class=”v5-btn-outline v5-btn-sm text-decoration-none mt-auto”>Read Blog</a>
          </div>
        </article>
      </div>
      <div class=”col-md-4 d-flex”>
        <article class=”dbl-insight-card w-100”>
          <div class=”dbl-insight-media dbl-insight-media--b”>
            <i class=”bi bi-buildings display-1 text-white opacity-10” aria-hidden=”true”></i>
          </div>
          <div class=”dbl-insight-body”>
            <span class=”dbl-insight-tag”>Industry</span>
            <h3 class=”dbl-insight-title”>How Detroit manufacturers are transforming operations with cloud data and Databricks</h3>
            <a href=”/blogs” class=”v5-btn-outline v5-btn-sm text-decoration-none mt-auto”>Read Blog</a>
          </div>
        </article>
      </div>
      <div class=”col-md-4 d-flex”>
        <article class=”dbl-insight-card w-100”>
          <div class=”dbl-insight-media dbl-insight-media--c”>
            <i class=”bi bi-cloud-check-fill display-1 text-white opacity-10” aria-hidden=”true”></i>
          </div>
          <div class=”dbl-insight-body”>
            <span class=”dbl-insight-tag”>Strategy</span>
            <h3 class=”dbl-insight-title”>How Databricks powers multi-cloud and global enterprise data strategies</h3>
            <a href=”/blogs” class=”v5-btn-outline v5-btn-sm text-decoration-none mt-auto”>Read Blog</a>
          </div>
        </article>
      </div>
    </div>
  </div>
</section>`,
    ),
  ]
}

/**
 * AI/ML Our Approach — rail + detail panel layout, using the same step titles, copy, and icons as
 * `buildServiceDetailHtmlBlocks('ai-machine-learning')` / the live capability navigator card grid.
 */
export function buildAiMlApproachV2SectionHtml(): string {
  const config = detailConfigBySlug['ai-machine-learning']
  if (!config) return ''

  const allSteps: Array<{ icon: string; short: string; title: string; lead: string }> = [
    { icon: 'bi-cpu-fill', short: config.name, title: config.name, lead: config.implLead },
    ...sharedImplStreams.map(([icon, short, title, lead]) => ({
      icon,
      short: short.replace(/^\d+\.\s*/, ''),
      title,
      lead,
    })),
  ]

  const sectionH2 = config.enterpriseH2
  const slugify = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  const railDesc = (lead: string) => {
    const t = lead.trim()
    if (t.length <= 155) return h(t)
    return `${h(t.slice(0, 152))}…`
  }

  const railHtml = allSteps
    .map((s, idx) => {
      const num = String(idx + 1).padStart(2, '0')
      return `<button type="button" class="sd-approach-v2-rail-btn${idx === 0 ? ' active' : ''}" data-v2-step="${idx}" id="v2-rail-${idx}">
              <span class="sd-approach-v2-rail-num">${num}</span>
              <span class="sd-approach-v2-rail-icon"><i class="bi ${h(s.icon)}" aria-hidden="true"></i></span>
              <span class="sd-approach-v2-rail-text">
                <span class="sd-approach-v2-rail-title">${h(s.title)}</span>
                <span class="sd-approach-v2-rail-desc">${railDesc(s.lead)}</span>
              </span>
            </button>`
    })
    .join('\n            ')

  const stepHeadsHtml = allSteps
    .map((s, idx) => {
      const num = String(idx + 1).padStart(2, '0')
      const caseHref = `/case-studies?service=${encodeURIComponent(slugify(s.title))}`
      return `<div class="sd-approach-v2-stephead${idx === 0 ? ' active' : ''}" data-v2-stephead="${idx}">
            <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">${num} — ${h(s.short)}</span>
            <h3 class="sd-pane-title mb-2" data-gsap="textReveal" data-gsap-delay="0.1">${h(s.title)}</h3>
            <p class="sd-pane-lead mb-0" data-gsap="fadeIn" data-gsap-delay="0.16">${h(s.lead)}</p>
            <div class="sd-quick-links mt-4">
              <span class="sd-quick-links-label">Quick Links</span>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <a href="#our-approach-v2" class="sd-quick-link">Services</a>
                <a href="#outcomes" class="sd-quick-link">Outcomes</a>
                <a href="${h(caseHref)}" class="sd-quick-link">Case studies</a>
              </div>
            </div>
          </div>`
    })
    .join('\n          ')

  const capabilityLi = allSteps
    .map(
      (s) =>
        `<li><span class="sd-bullet-dot"></span><strong class="text-white">${h(s.title)}.</strong> ${h(s.lead)}</li>`,
    )
    .join('\n                ')

  return `<section class="sd-approach-v2 legacy-inner-section py-5" id="our-approach-v2" aria-label="Services">
  <div class="container">
    <div class="sd-cap-header mb-4 mb-lg-5">
      <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Our Approach</span>
      <h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">${h(sectionH2)}</h2>
    </div>
    <div class="sd-approach-v2-shell">
      <div class="row g-0 flex-lg-nowrap align-items-lg-stretch">
        <div class="col-lg-4 col-xl-3 sd-approach-v2-rail border-bottom border-lg-bottom-0 border-lg-end border-white border-opacity-10 position-relative">
          <div class="sd-approach-v2-rail-track d-none d-lg-block" aria-hidden="true"></div>
          <div class="sd-approach-v2-rail-inner">
            <p class="sd-approach-v2-rail-kicker small text-uppercase text-white-50 mb-0 px-1">Services</p>
            <div class="sd-approach-v2-rail-scroll">
            ${railHtml}
            </div>
          </div>
        </div>
        <div class="col-lg-8 col-xl-9 sd-approach-v2-main">
          <div class="sd-approach-v2-service-panel">
          ${stepHeadsHtml}
          </div>
          <div class="sd-approach-v2-shared">
            <div class="sd-approach-v2-tablist" role="tablist" aria-label="Service detail tabs">
              <button type="button" class="sd-approach-v2-tab active" role="tab" aria-selected="true" data-v2-tab="approach" id="v2-tab-approach">Delivery model</button>
              <button type="button" class="sd-approach-v2-tab" role="tab" aria-selected="false" data-v2-tab="capabilities" id="v2-tab-capabilities">Key capabilities</button>
              <button type="button" class="sd-approach-v2-tab" role="tab" aria-selected="false" data-v2-tab="outcomes" id="v2-tab-outcomes">Outcomes</button>
              <button type="button" class="sd-approach-v2-tab" role="tab" aria-selected="false" data-v2-tab="tools" id="v2-tab-tools">Tools &amp; tech</button>
            </div>
            <div class="sd-approach-v2-tabpanel active" role="tabpanel" data-v2-tabpanel="approach" id="v2-panel-approach" aria-labelledby="v2-tab-approach">
              <span class="sd-eyebrow d-block mb-3">How we deliver impact</span>
              <div class="row g-3 g-lg-4 sd-approach-v2-flow-row">
                <div class="col-md-6 col-xl-3 d-flex">
                <div class="sd-approach-v2-flow-card w-100">
                  <div class="sd-approach-v2-flow-icon"><i class="bi bi-search" aria-hidden="true"></i></div>
                  <h3 class="sd-pane-title mb-2">Discover &amp; prioritize</h3>
                  <p class="sd-pane-lead mb-0">Align use cases to ROI, risk, and readiness—so teams invest where signal is strongest.</p>
                </div>
                </div>
                <div class="col-md-6 col-xl-3 d-flex">
                <div class="sd-approach-v2-flow-card w-100">
                  <div class="sd-approach-v2-flow-icon"><i class="bi bi-layout-text-window-reverse" aria-hidden="true"></i></div>
                  <h3 class="sd-pane-title mb-2">Design &amp; validate</h3>
                  <p class="sd-pane-lead mb-0">Architecture, data contracts, and evaluation harnesses before production commits.</p>
                </div>
                </div>
                <div class="col-md-6 col-xl-3 d-flex">
                <div class="sd-approach-v2-flow-card w-100">
                  <div class="sd-approach-v2-flow-icon"><i class="bi bi-box-seam" aria-hidden="true"></i></div>
                  <h3 class="sd-pane-title mb-2">Build &amp; integrate</h3>
                  <p class="sd-pane-lead mb-0">Ship into your SDLC, IAM, and observability stack with patterns operators already trust.</p>
                </div>
                </div>
                <div class="col-md-6 col-xl-3 d-flex">
                <div class="sd-approach-v2-flow-card w-100">
                  <div class="sd-approach-v2-flow-icon"><i class="bi bi-share" aria-hidden="true"></i></div>
                  <h3 class="sd-pane-title mb-2">Optimize &amp; scale</h3>
                  <p class="sd-pane-lead mb-0">Tune cost/latency, harden controls, and expand safely across business units.</p>
                </div>
                </div>
              </div>
            </div>
            <div class="sd-approach-v2-tabpanel" role="tabpanel" data-v2-tabpanel="capabilities" id="v2-panel-capabilities" aria-labelledby="v2-tab-capabilities" hidden>
              <ul class="sd-bullet-list">
                ${capabilityLi}
              </ul>
            </div>
            <div class="sd-approach-v2-tabpanel" role="tabpanel" data-v2-tabpanel="outcomes" id="v2-panel-outcomes" aria-labelledby="v2-tab-outcomes" hidden>
              <ul class="sd-bullet-list">
                <li><span class="sd-bullet-dot"></span>Faster cycle times from idea to production inference with governed releases.</li>
                <li><span class="sd-bullet-dot"></span>Lower unit cost per prediction through right-sized architectures and autoscaling.</li>
                <li><span class="sd-bullet-dot"></span>Higher trust from audit-ready monitoring, drift detection, and human oversight hooks.</li>
                <li><span class="sd-bullet-dot"></span>Clear business attribution through KPIs mapped to each model and workflow.</li>
              </ul>
            </div>
            <div class="sd-approach-v2-tabpanel" role="tabpanel" data-v2-tabpanel="tools" id="v2-panel-tools" aria-labelledby="v2-tab-tools" hidden>
              <ul class="sd-bullet-list">
                <li><span class="sd-bullet-dot"></span>AWS, Azure, and Google Cloud AI/ML services, Kubernetes, and eventing platforms.</li>
                <li><span class="sd-bullet-dot"></span>Databricks, Snowflake, and open lakehouse patterns for governed data science.</li>
                <li><span class="sd-bullet-dot"></span>MLOps with leading experiment tracking, registries, and CI/CD integrations.</li>
                <li><span class="sd-bullet-dot"></span>Secure integration with ServiceNow, Salesforce, and custom enterprise APIs.</li>
              </ul>
            </div>

            <div id="outcomes" class="row align-items-end sd-section-header mb-0 mt-5 pt-4">
              <div class="col-lg-7">
                <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Client Impact</span>
                <h3 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">Case studies</h3>
              </div>
              <div class="col-lg-5 text-lg-end mt-3 mt-lg-0">
                <a href="/case-studies" class="v5-btn-outline text-decoration-none motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">
                  View All Case Studies <i class="bi bi-arrow-right ms-2"></i>
                </a>
              </div>
            </div>
            <div class="row g-4 mt-4 align-items-stretch sd-approach-v2-case-row">
              <div class="col-12 col-lg-6 d-flex">
                <article class="sd-case-card w-100 position-relative" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
                  <div class="sd-case-image">
                    <img src="/legacy/images/services-industries/industries/Supply-Chain.jpg" alt="Retail supply chain" width="640" height="360" loading="lazy" />
                    <div class="sd-case-image-overlay"></div>
                  </div>
                  <div class="sd-case-body">
                    <span class="sd-case-tag">Retail</span>
                    <h3 class="sd-case-title">Demand forecasting at scale</h3>
                    <p class="text-white-50 mb-0 small">Unified demand signals and ML pipelines that cut stockouts while protecting margins.</p>
                    <a href="/case-studies?service=${h(slugify('Demand forecasting at scale'))}" class="sd-case-cta stretched-link">Read full story <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                  </div>
                </article>
              </div>
              <div class="col-12 col-lg-6 d-flex">
                <article class="sd-case-card w-100 position-relative" data-gsap="cardReveal" data-gsap-delay="0.1" data-gsap-hover="lift">
                  <div class="sd-case-image">
                    <img src="/legacy/images/services-industries/industries/Healthcare.jpg" alt="Healthcare analytics" width="640" height="360" loading="lazy" />
                    <div class="sd-case-image-overlay"></div>
                  </div>
                  <div class="sd-case-body">
                    <span class="sd-case-tag">Healthcare</span>
                    <h3 class="sd-case-title">Clinical operations intelligence</h3>
                    <p class="text-white-50 mb-0 small">Predictive capacity and documentation assist workflows with HIPAA-aware guardrails.</p>
                    <a href="/case-studies" class="sd-case-cta stretched-link">Read full story <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                  </div>
                </article>
              </div>
            </div>

            <div class="sd-outcome-stats sd-approach-v2-metrics mt-4 pt-4 border-top border-white border-opacity-10" aria-label="Delivery metrics">
              <div class="sd-outcome-stat"><span class="sd-outcome-num">120+</span><span class="sd-outcome-label">Successful projects</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">50+</span><span class="sd-outcome-label">Enterprise clients</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">98%</span><span class="sd-outcome-label">Client satisfaction</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">25+</span><span class="sd-outcome-label">Industries served</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`
}
