/** Per-page dynamic section toggles derived from website issues-v2.xlsx (0 = disable on CMS). */
export type DynamicSectionConfig = {
  clientImpactEnabled?: boolean
  industryFocusEnabled?: boolean
  knowledgeHubEnabled?: boolean
  knowledgeHubFilterBy?: 'none' | 'category' | 'tagSlug' | 'title'
  knowledgeHubFilterValue?: string
  caseStudyFilterBy?: 'none' | 'industry' | 'outcome' | 'title'
  caseStudyFilterValue?: string
}

/** Map page slug → dynamicSections overrides (layout HTML unchanged; injected bands only). */
export const EXCEL_AUDIT_PAGE_SECTIONS: Record<string, DynamicSectionConfig> = {
  'about-us': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
    knowledgeHubEnabled: false,
  },
  'capability/ai-and-ml-services': { clientImpactEnabled: false },
  'capability/data-engineering-analytics': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
  },
  'capability/cloud-migration-services': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
    knowledgeHubEnabled: false,
  },
  'capability/managed-service-providers': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
  },
  'capability/cybersecurity': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
  },
  'capability/salesforce': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
  },
  'capability/xops': { industryFocusEnabled: false },
  'technology/servicenow': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
  },
  'technology/gcp': { clientImpactEnabled: false, industryFocusEnabled: false },
  'technology/sap': { clientImpactEnabled: false, industryFocusEnabled: false },
  'technology/aws': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
    knowledgeHubEnabled: true,
    knowledgeHubFilterBy: 'category',
    knowledgeHubFilterValue: 'AWS',
  },
  'technology/azure': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
    knowledgeHubEnabled: true,
    knowledgeHubFilterBy: 'category',
    knowledgeHubFilterValue: 'Azure',
  },
  'technology/databricks': {
    clientImpactEnabled: false,
    industryFocusEnabled: false,
    knowledgeHubEnabled: true,
    knowledgeHubFilterBy: 'category',
    knowledgeHubFilterValue: 'Databricks',
  },
}

/** Pages hidden from search / nav (content remains; no layout delete). */
export const EXCEL_HIDDEN_PAGE_SLUGS = ['industries'] as const

export const CLAIR_AI_EXTERNAL_URL = 'https://clairai.infoservices.com/'

export const CONTACT_HERO_CTA_LABEL = 'Talk to our Experts'

/** UAT-only blog slugs not present on production — unpublish to match prod. */
export const UAT_ONLY_BLOG_SLUGS = [
  'azure-vector-search-guide',
  'open-agentic-web-microsoft-collaborative-ai',
  'smart-factory-azure-ai-robotics-future',
  'automating-a2a-with-azure-ai-foundry-and-copilot',
  'azure-generative-ai-real-time-metaverse',
  'microsoft365-copilot-wave2-features-developer-workflows',
  'compare-azure-ai-foundry-and-open-source',
  'harnessing-the-future-azure-ai-foundry-meets-llama-4',
]

/** Production blog slugs missing from CMS UAT — import targets. */
export const MISSING_PRODUCTION_BLOGS: Array<{
  slug: string
  legacyPath: string
  category: string
}> = [
  {
    slug: 'salesforce-is-redefining-intelligent-logistics',
    legacyPath: '/blogs/salesforce/salesforce-is-redefining-intelligent-logistics',
    category: 'Salesforce',
  },
  {
    slug: 'slow-queries-and-data-growth',
    legacyPath: '/blogs/google-cloud/slow-queries-and-data-growth',
    category: 'Google Cloud',
  },
  {
    slug: 'bigquery-how-it-works-when-it-actually-makes-sense',
    legacyPath: '/blogs/google-cloud/bigquery-how-it-works-when-it-actually-makes-sense',
    category: 'Google Cloud',
  },
  {
    slug: 'google-bigquery-data-warehouse-guide-2026',
    legacyPath: '/blogs/google-cloud/google-bigquery-data-warehouse-guide-2026',
    category: 'Google Cloud',
  },
]
