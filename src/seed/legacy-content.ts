import {
  FOOTER_HQ_ADDRESS_LINE,
  GLOBAL_LOCATIONS_LINE,
  defaultGlobalHubEntries,
} from '@/lib/contactLocations'

export const siteSettingsSeed = {
  siteName: 'Info Services',
  logoAlt: 'Info Services',
  aiSearchEnabled: false,
  contact: {
    email: 'contactus@infoservices.com',
    phone: '+1 (734) 259-2361',
    address: '17177 North Laurel Park Drive, Suite 335, Livonia, MI - 48152',
  },
  theme: {
    primary: '#0d6efd',
    navbarBackground: '#05070d',
    navbarLink: '#ffffff',
    pageBackground: '#05070d',
    bodyText: '#e2e8f0',
  },
}

export const navigationSeed = {
  items: [
    { label: 'Capabilities', href: '/capabilities' },
    { label: 'Technology', href: '/technology' },
    { label: 'IP & Accelerators', href: '/ip-accelerators' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'Blogs', href: '/blogs' },
    { label: 'Whitepapers', href: '/whitepapers' },
    { label: 'Who We Are', href: '/about-us' },
    { label: 'Careers', href: '/careers' },
  ],
  headerCTA: { label: 'Contact Us', href: '/contact' },
  megaMenu: {
    capabilitiesTitle: 'Capabilities',
    acceleratorsTitle: 'AI Accelerators',
    partnersTitle: 'Partnered With',
    capabilityColumns: [
      {
        groups: [
          {
            title: 'AI, Data & Intelligence',
            links: [
              { label: 'AI & ML Engineering', href: '/capability/ai-and-ml-services' },
              { label: 'Data & Analytics Engineering', href: '/capability/data-engineering-analytics' },
              { label: 'Intelligent Operations', href: '/capability/xops' },
            ],
          },
          {
            title: 'Enterprise Business Systems',
            links: [
              { label: 'SAP', href: '/technology/sap' },
              { label: 'ServiceNow', href: '/technology/servicenow' },
              { label: 'Salesforce', href: '/capability/salesforce' },
            ],
          },
          {
            title: 'Strategy & Transformation',
            links: [{ label: 'IT Strategy & Advisory', href: '/capabilities' }],
          },
        ],
      },
      {
        groups: [
          {
            title: 'Cloud & Engineering Platforms',
            links: [
              { label: 'Cloud Native Engineering', href: '/capability/cloud-native' },
              { label: 'Application Modernization', href: '/capability/cloud-migration-services' },
            ],
          },
          {
            title: 'Run, Secure & Scale',
            links: [
              { label: 'Managed Services', href: '/capability/managed-service-providers' },
              { label: 'Cyber Security', href: '/capability/cybersecurity' },
              { label: 'Global Capability Centers', href: '/capability/gcc' },
            ],
          },
        ],
      },
    ],
    accelerators: [
      { label: 'Clair AI', href: 'https://clairai.infoservices.com/', imagePath: '/figma-images/menu-logos/clair.png' },
      { label: 'AdContext IQ', href: '/ip-accelerators', imagePath: '/figma-images/menu-logos/adcontext.png' },
    ],
    partners: [
      { title: 'AWS Partner', href: '/technology/aws', imagePath: '/figma-images/menu-logos/aws.png' },
      { title: 'Azure Partner', href: '/technology/azure', imagePath: '/figma-images/menu-logos/azure.png' },
      { title: 'Google Cloud Partner', href: '/technology/gcp', imagePath: '/figma-images/menu-logos/gcp.png' },
      { title: 'Databricks Partner', href: '/technology/databricks', imagePath: '/figma-images/menu-logos/databricks.png' },
      { title: 'SAP', href: '/technology/sap', imagePath: '/figma-images/menu-logos/SAP.png' },
      { title: 'ServiceNow', href: '/technology/servicenow', imagePath: '/figma-images/menu-logos/ServiceNow.png' },
      { title: 'Salesforce', href: '/capability/salesforce', imagePath: '/figma-images/menu-logos/Salesforce.png' },
    ],
  },
}

export const footerSeed = {
  contactSection: {
    eyebrow: 'GET IN TOUCH',
    title: 'Start a Conversation',
    titleSubline: 'that Drive',
    highlight: 'Impact',
    highlightColor: '#3B96FF',
    description:
      'Ready to accelerate your digital transformation? Our experts are here to help you navigate the future',
    hubsTitle: 'Global Hubs',
    hubs: defaultGlobalHubEntries(),
    contactColumnAddress: FOOTER_HQ_ADDRESS_LINE,
    details: [
      {
        label: 'HQ Address',
        value: 'Detroit (HQ) 17177 North Laurel Park Drive, Suite 335, Livonia, MI - 48152',
        icon: 'bi bi-geo-alt-fill',
      },
      { label: 'Phone', value: '+1 (734) 259-2361', icon: 'bi bi-telephone-fill' },
      { label: 'Email', value: 'contactus@infoservices.com', icon: 'bi bi-envelope-fill' },
    ],
    form: {
      enabled: true,
      submitLabel: 'Send Message',
    },
  },
  brand: {
    description:
      "A Women-Owned Minority Business Enterprise enabling clients' transition to a Digital Enterprise by leveraging Cloud, Analytics, Digital, Infrastructure & Security paradigms",
    locationsTitle: 'Global Locations',
    locations: GLOBAL_LOCATIONS_LINE,
  },
  appearance: {
    background: '#02040a',
    borderTop: 'rgba(255,255,255,0.08)',
    headingColor: '#ffffff',
    linkColor: '#e2e8f0',
  },
  columns: [
    {
      title: 'Offerings',
      links: [
        { label: 'AI & ML Engineering', href: '/capability/ai-and-ml-services' },
        { label: 'Data & Analytics Engineering', href: '/capability/data-engineering-analytics' },
        { label: 'Cloud Native Engineering', href: '/capability/cloud-native' },
        { label: 'Managed Services', href: '/capability/managed-service-providers' },
      ],
    },
    {
      title: 'Products',
      links: [
        { label: 'Clair-AI', href: 'https://clairai.infoservices.com/' },
        { label: 'LMS & UpSkilly', href: '/ip-accelerators' },
        { label: 'Payment Gateway', href: '/ip-accelerators' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Who We Are', href: '/about-us' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    },
  ],
  socialLinks: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/infoservicesllc/', icon: 'bi bi-linkedin' },
    { label: 'Instagram', href: 'https://www.instagram.com/infoservices__official/', icon: 'bi bi-instagram' },
    { label: 'YouTube', href: 'https://www.youtube.com/@info_services', icon: 'bi bi-youtube' },
  ],
  legalLinks: [{ label: 'Privacy Policy', href: '/privacy-policy' }],
  copyright: '© 2026 Info Services. All rights reserved',
}

export const homePageSeed = {
  layout: [
    {
      blockType: 'hero',
      eyebrow: 'Intelligence. Impact.',
      title: 'Engineering Intelligent Products, Solutions & Business Outcomes with',
      highlight: 'AI, Cloud & Enterprise Platforms',
      subtitle:
        'Manage every homepage section from the admin: hero, blocks, and the Main page body tab for long-form content.',
      ctas: [{ label: 'Explore Capabilities', href: '/capabilities' }],
    },
    {
      blockType: 'cardGrid',
      eyebrow: 'Migration',
      title: 'Homepage sections to model next',
      cards: [
        { title: 'Partner logos', description: 'Trusted-by and partner rows — add a card grid or custom blocks.' },
        { title: 'IP showcase', description: 'Tabbed product/IP accelerator section using blocks.' },
        { title: 'Insights and testimonials', description: 'Cards, quotes, and CTA strips as reusable blocks.' },
      ],
    },
  ],
}

export const blogPostSeed = [
  {
    title: 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer',
    slug: 'global-bank-cut-operations-cost-40',
    category: 'Cost reduction',
    author: 'Jane Smith',
    publishedAt: '2025-03-12T00:00:00.000Z',
    excerpt:
      'From manual reconciliation to automated exception handling—how one bank reduced FTEs and errors while improving audit readiness.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200',
  },
  {
    title: 'Scalable & Secure Software-defined Vehicle Infrastructure for an Auto Manufacturer by Info Services',
    slug: 'retailer-boosts-nps-25-points',
    category: 'Customer experience',
    author: 'John Doe',
    publishedAt: '2025-03-10T00:00:00.000Z',
    excerpt:
      'One brand’s journey from siloed channels to a single view of the customer—and the impact on loyalty and repeat revenue.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200',
  },
  {
    title: 'Manufacturer Cuts Order-to-Cash Cycle by 50%',
    slug: 'manufacturer-cuts-order-to-cash-cycle-50',
    category: 'Operations',
    author: 'Sarah Williams',
    publishedAt: '2025-03-08T00:00:00.000Z',
    excerpt:
      'How digitizing quote-to-cash and integrating ERP with billing reduced cycle time and improved cash flow visibility.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200',
  },
]

export const caseStudySeed = [
  {
    title: 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer',
    slug: 'global-bank-intelligent-automation',
    industry: 'Financial Services',
    outcome: 'Cost reduction',
    client: 'Global bank (confidential)',
    publishedAt: '2025-03-01T00:00:00.000Z',
    excerpt:
      'From manual reconciliation to automated exception handling—reduced FTEs and errors while improving audit readiness.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200',
    background:
      'The bank’s operations team spent thousands of hours each month on manual reconciliation and exception handling across multiple systems.',
    challenge:
      'The bank’s operations team spent thousands of hours each month on manual reconciliation and exception handling across multiple systems. Errors led to rework and audit findings.',
    solutionOverview:
      'We implemented an intelligent automation platform that integrated with core banking and general ledger systems.',
    results: [
      { result: '40% reduction in operations cost within 18 months' },
      { result: '60% fewer exceptions requiring manual review' },
      { result: 'Faster month-end close and improved audit readiness' },
    ],
  },
  {
    title: 'Scalable & Secure Software-defined Vehicle Infrastructure for an Auto Manufacturer by Info Services',
    slug: 'retailer-unified-customer-data',
    industry: 'Retail',
    outcome: 'Customer experience',
    client: 'National retailer (confidential)',
    publishedAt: '2025-03-01T00:00:00.000Z',
    excerpt:
      'One brand’s journey from siloed channels to a single view of the customer—impact on loyalty and repeat revenue.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200',
    challenge:
      'Customer data lived in separate systems for web, store, and contact center. Marketing and service teams could not get a single view.',
    solutionOverview:
      'We built a unified customer data platform that ingested data from all touchpoints, resolved identity, and exposed a single profile to CRM and marketing tools.',
    results: [
      { result: 'NPS increased by 25 points in 12 months' },
      { result: 'Higher repeat purchase rate and loyalty program engagement' },
      { result: 'Faster, more personalized support and offers' },
    ],
  },
  {
    title: 'Disney Metadata Platform Modernization',
    slug: 'disney-metadata-platform-modernization',
    industry: 'Media & Entertainment',
    outcome: 'High-Scale Automation',
    client: 'Disney (Universal City Content Rights)',
    publishedAt: '2025-04-01T00:00:00.000Z',
    excerpt:
      'Modernizing legacy CRM architectures to handle massive metadata scale with AWS serverless and OpenSearch.',
    legacyImageUrl:
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1600&q=80',
    heroImage: null,
    background:
      'Disney’s Content Rights Management team needed a future-ready platform to ensure accurate and high-speed metadata delivery across global distribution channels.',
    challenge:
      'The legacy metadata platform was manual, inefficient, and struggled to scale with Disney’s growing content library.',
    strategy:
      'Adopted a cloud-native modernization strategy leveraging AWS serverless technologies.',
    solutionOverview:
      'Engineered a serverless AWS CMS architecture featuring AWS Lambda, Step Functions, and OpenSearch.',
    resiliency:
      'Implemented a robust multi-region deployment strategy with OpenSearch capacity scaling to ensure 99.99% availability.',
    results: [
      { result: '~70% reduction in metadata processing time' },
      { result: 'Automated 90% of manual validation workflows' },
      { result: 'Reduced operational costs by 45% through serverless optimization' },
    ],
    awsServices: [
      { name: 'Amazon OpenSearch' },
      { name: 'AWS Lambda' },
      { name: 'AWS Step Functions' },
      { name: 'AWS Glue' },
      { name: 'Amazon S3' },
      { name: 'Amazon CloudFront' },
    ],
  },
]

export const whitepaperSeed = [
  {
    title: 'Generative AI for Master Data Management: A Practical Guide',
    slug: 'generative-ai-master-data-management-guide',
    topic: 'AI & Automation',
    author: 'Info Services',
    publishedAt: '2025-03-01T00:00:00.000Z',
    excerpt:
      'How to leverage Gen AI for data quality, matching, and governance without compromising security or control.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200',
  },
  {
    title: "The 7 R's of Application Modernization",
    slug: 'the-7-rs-of-application-modernization',
    topic: 'Cloud Strategy',
    author: 'Info Services',
    publishedAt: '2025-02-01T00:00:00.000Z',
    excerpt:
      'Rehost, replatform, refactor—a decision framework for moving legacy workloads to the cloud with minimal risk.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200',
  },
  {
    title: 'Intelligent Email Automation with Gen AI',
    slug: 'intelligent-email-automation-with-gen-ai',
    topic: 'Data & Analytics',
    author: 'Info Services',
    publishedAt: '2025-01-01T00:00:00.000Z',
    excerpt:
      'Using ML and Gen AI for smarter categorization, routing, and response—reducing manual effort by up to 60%.',
    legacyImageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200',
  },
]

export const servicesSeed = [
  {
    title: 'AI & Machine Learning',
    slug: 'ai-machine-learning',
    tag: 'INTELLIGENT AUTOMATION',
    excerpt:
      'Transform your business with AI-driven insights and automated decision pathways. We turn historical data into future-proof savings.',
    stats: [
      { label: 'Operational Savings', value: '45%' },
      { label: 'ROI Timeline', value: '< 1 Year' },
    ],
    subServices: [
      { title: 'Generative AI', description: 'LLM fine-tuning and RAG implementations.', icon: 'bi-magic', stat: '80% Faster Content' },
      { title: 'Predictive Analytics', description: 'Forecasting demand and operational risks.', icon: 'bi-graph-up-arrow', stat: '30% Waste Saved' },
      { title: 'Computer Vision', description: 'Visual inspection and automated processing.', icon: 'bi-eye', stat: '95% Less Error' },
      { title: 'NLP & Text Mining', description: 'Sentiment analysis and document classification.', icon: 'bi-chat-left-text', stat: '60% Rapid Sort' },
    ],
  },
  {
    title: 'Cloud Native Engineering',
    slug: 'cloud-native-engineering',
    tag: 'MODERN INFRASTRUCTURE',
    excerpt:
      'Accelerate your digital journey with scalable, resilient applications that slash infrastructure overhead.',
    stats: [
      { label: 'OPEX Reduction', value: '$2.4M' },
      { label: 'Deployment', value: '6x Faster' },
    ],
    subServices: [
      { title: 'Microservices Architecture', description: 'Decomposing monoliths into agile ecosystems.', icon: 'bi-border-all', stat: 'Zero Downtime' },
      { title: 'Container Platforms', description: 'Expert management of Kubernetes and Docker.', icon: 'bi-box-seam', stat: '40% Less Compute' },
      { title: 'Serverless Computing', description: 'Reducing overhead with event-driven architectures.', icon: 'bi-lightning-charge', stat: 'No Idle Pay' },
      { title: 'Cloud Migration', description: 'Seamless transition to AWS, Azure, or GCP.', icon: 'bi-arrow-right-circle', stat: 'TCO Dec. 50%' },
    ],
  },
  {
    title: 'Business Intelligence',
    slug: 'business-intelligence',
    tag: 'DATA VISUALIZATION',
    excerpt:
      'Turn raw data into actionable intelligence with dashboards that eliminate manual reporting hours.',
    stats: [
      { label: 'Manual Work Saved', value: '70%' },
      { label: 'Decision Speed', value: 'Real-time' },
    ],
    subServices: [
      { title: 'Visualization Dashboards', description: 'Custom PowerBI and Tableau reports.', icon: 'bi-grid-3x3-gap', stat: '100% Automated' },
      { title: 'Predictive Data Models', description: 'Aligning BI metrics with long-term ROI.', icon: 'bi-bullseye', stat: 'Forecast Opt.' },
      { title: 'Self-Service Analytics', description: 'Empowering teams without technical assistance.', icon: 'bi-person-check', stat: 'Fast Adoption' },
      { title: 'ETL Processes', description: 'Automated data extraction and pipelines.', icon: 'bi-filter-square', stat: 'Audit Ready' },
    ],
  },
  {
    title: 'Data Engineering',
    slug: 'data-engineering',
    tag: 'DATA FOUNDATIONS',
    excerpt:
      'Architect robust data lakes that provide a unified source of truth while cutting engineering man-hours.',
    stats: [
      { label: 'Data Prep Saved', value: '55%' },
      { label: 'Pipeline ROI', value: '3.5x' },
    ],
    subServices: [
      { title: 'Data Lake Construction', description: 'High-performance storage for PB scale.', icon: 'bi-droplet-fill', stat: 'Scalable ROI' },
      { title: 'Modern Data Warehousing', description: 'Snowflake and Databricks implementations.', icon: 'bi-layers', stat: '45% Cost Cut' },
      { title: 'Real-time Data Streams', description: 'Processing live events with Kafka.', icon: 'bi-reception-4', stat: 'Zero-Latency' },
      { title: 'Data Governance', description: 'Lineage and compliance frameworks.', icon: 'bi-key-fill', stat: 'Risk Reduced' },
    ],
  },
  {
    title: 'Salesforce Consulting',
    slug: 'salesforce-consulting',
    tag: 'CRM TRANSFORMATION',
    excerpt:
      'Maximize your ROI on Salesforce with strategic automations that free up your sales team.',
    stats: [
      { label: 'Sales Productivity', value: '+30%' },
      { label: 'Admin Costs', value: '-40%' },
    ],
    subServices: [
      { title: 'Implementation & Setup', description: 'End-to-end deployment of Clouds.', icon: 'bi-check-all', stat: 'Fast ROI' },
      { title: 'Custom Development', description: 'Building complex logic with Apex.', icon: 'bi-terminal', stat: 'Future Proof' },
      { title: 'AppExchange Solutions', description: 'Developing and certifying custom apps.', icon: 'bi-puzzle', stat: 'Go-To-Market' },
      { title: 'Admin & Support', description: 'Daily platform maintenance.', icon: 'bi-people-fill', stat: 'Reliable Ops' },
    ],
  },
  {
    title: 'Quality Engineering',
    slug: 'quality-engineering',
    tag: 'SOFTWARE ASSURANCE',
    excerpt:
      'Ensure flawness performance with automation-first testing that slashes manual QA spending.',
    stats: [
      { label: 'Testing Time', value: '90% Saved' },
      { label: 'Bug Leakage', value: '-65%' },
    ],
    subServices: [
      { title: 'Test Automation', description: 'Selenium, Cypress, and Playwright.', icon: 'bi-robot', stat: 'Shift-Left' },
      { title: 'Performance Engineering', description: 'JMeter and Locust load testing.', icon: 'bi-speedometer', stat: 'Cloud Opt.' },
      { title: 'Security Testing', description: 'Vulnerability scanning for web apps.', icon: 'bi-lock-fill', stat: 'Risk Save' },
      { title: 'API Testing', description: 'Ensuring integration reliability.', icon: 'bi-braces-asterisk', stat: 'Stable Code' },
    ],
  },
  {
    title: 'Mobility Services',
    slug: 'mobility-services',
    tag: 'MOBILE-FIRST EXPERIENCES',
    excerpt:
      'Connect everywhere with high-performance apps that drive user retention and cross-platform savings.',
    stats: [
      { label: 'Dev Cycle Saved', value: '40%' },
      { label: 'User Growth', value: '4.5x' },
    ],
    subServices: [
      { title: 'iOS & Android Native', description: 'Premium Swift and Kotlin apps.', icon: 'bi-apple', stat: 'Max Perform' },
      { title: 'Flutter & React Native', description: 'Cross-platform development.', icon: 'bi-phone-flip', stat: 'One codebase' },
      { title: 'Mobile UI/UX Design', description: 'Intuitive interfaces.', icon: 'bi-palette', stat: 'Top Rating' },
      { title: 'Mobile Backend', description: 'Scalable APIs and BAAS.', icon: 'bi-cloud-check', stat: 'Secure Sync' },
    ],
  },
  {
    title: 'Cyber Security',
    slug: 'cyber-security',
    tag: 'ENTERPRISE PROTECTION',
    excerpt:
      'Safeguard your digital assets with architectures that prevent multi-million dollar data breaches.',
    stats: [
      { label: 'Mitigation Saved', value: '85%' },
      { label: 'Incident Cost', value: '-90%' },
    ],
    subServices: [
      { title: 'Security Audits', description: 'Comprehensive evaluation of risk.', icon: 'bi-search', stat: '100% Comply' },
      { title: 'Endpoint Protection', description: 'Defending remote workforces.', icon: 'bi-laptop', stat: 'Full Protect' },
      { title: 'Cloud Security', description: 'Securing AWS and Azure environments.', icon: 'bi-cloud-slash-fill', stat: 'Guardian Tech' },
      { title: 'Incident Response', description: 'Rapid recovery protocols.', icon: 'bi-exclamation-triangle-fill', stat: 'Instant Fix' },
    ],
  },
]

export const marketingPagesSeed = [
  {
    title: 'Databricks',
    slug: 'databricks',
    pageType: 'partner',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'LAKEHOUSE & AI',
        title: 'Uniting Your Data, Analytics, and AI',
        highlight: 'Databricks',
        subtitle: 'Improve your data ecosystem through a unified robust, and agile data platform with our Databricks solutions.',
        ctas: [{ label: 'Talk to Our Expert', href: '/#contact' }],
      },
      {
        blockType: 'tabbedServices',
        title: 'Comprehensive Databricks Services Tailored for You',
        tabs: [
          { label: '1. Generative AI', title: 'Generative AI', body: 'Leverage Databricks generative capabilities through Mosaic AI model fine-tuning.' },
          { label: '2. Machine Learning & MLOps', title: 'Machine Learning & MLOps', body: 'Deploy robust MLOps pipelines using MLflow.' },
        ],
      },
    ],
  },
  {
    title: 'Who We Are',
    slug: 'about-us',
    pageType: 'about',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'WHO WE ARE',
        title: 'Engineering Intelligent Products, Solutions & Business Outcomes with',
        highlight: 'AI, Cloud & Enterprise Platforms',
        subtitle: 'A global digital transformation firm engineering intelligent outcomes through AI, Cloud, and innovation-driven collaboration.',
      },
    ],
  },
  {
    title: 'Careers',
    slug: 'careers',
    pageType: 'careers',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'CAREERS',
        title: 'Build the future with us',
        highlight: 'Join Info Services',
        subtitle: 'Edit this page in the CMS: add roles, culture, and benefits in Main page body and Sections.',
        ctas: [{ label: 'View openings', href: '/#contact' }],
      },
    ],
  },
  {
    title: 'IP Clair AI',
    slug: 'ip-clair-ai',
    pageType: 'ip',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'INTELLECTUAL PROPERTY',
        title: 'Clair AI',
        highlight: 'Accelerate decisions',
        subtitle: 'Shape this product story, proof points, and demos entirely from the admin.',
        ctas: [{ label: 'Request a demo', href: '/#contact' }],
      },
    ],
  },
  {
    title: 'IP Accelerators',
    slug: 'ip-accelerators',
    pageType: 'ip',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'ACCELERATORS',
        title: 'Reusable IP that shortens time to value',
        highlight: 'Frameworks & kits',
        subtitle: 'Use blocks and the rich text editor to document each accelerator and link to assets.',
        ctas: [{ label: 'Talk to our team', href: '/#contact' }],
      },
    ],
  },
  {
    title: 'Blogs',
    slug: 'blogs',
    pageType: 'marketing',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'INSIGHTS',
        title: 'Latest thinking from our experts',
        highlight: 'Blogs',
        subtitle: 'Add grids, featured posts, or custom HTML sections below. Individual posts live under Blog Posts.',
        ctas: [{ label: 'Subscribe', href: '/#contact' }],
      },
    ],
  },
  {
    title: 'Services',
    slug: 'services',
    pageType: 'marketing',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'CAPABILITIES',
        title: 'End-to-end services for the intelligent enterprise',
        highlight: 'What we deliver',
        subtitle: 'Edit this landing page in the CMS. Service detail pages are managed under Services.',
        ctas: [{ label: 'Contact us', href: '/#contact' }],
      },
    ],
  },
  {
    title: 'Case Studies',
    slug: 'case-studies',
    pageType: 'marketing',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'SUCCESS STORIES',
        title: 'Outcomes that stand up to scrutiny',
        highlight: 'Case studies',
        subtitle: 'Build this archive layout from blocks; each story is a Case Study entry.',
        ctas: [{ label: 'Start a project', href: '/#contact' }],
      },
    ],
  },
  {
    title: 'Whitepapers',
    slug: 'whitepapers',
    pageType: 'marketing',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'RESOURCES',
        title: 'Deep dives you can share with stakeholders',
        highlight: 'Whitepapers',
        subtitle: 'Curate downloadable resources and summaries here. Individual PDFs use the Whitepapers collection.',
        ctas: [{ label: 'Get notified', href: '/#contact' }],
      },
    ],
  },
]
