/** Per-page dynamic section toggles derived from website issues.xlsx (False = disable on CMS UAT). */
export type DynamicSectionConfig = {
  clientImpactEnabled?: boolean
  industryFocusEnabled?: boolean
  knowledgeHubEnabled?: boolean
}

/** Map page slug → dynamicSections overrides to align with infoservices.com. */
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
  'capability/managed-service-providers': { knowledgeHubEnabled: false },
  'capability/cybersecurity': { clientImpactEnabled: false },
  'technology/servicenow': { knowledgeHubEnabled: false },
  'technology/gcp': { clientImpactEnabled: false },
  'technology/sap': { clientImpactEnabled: false },
}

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
