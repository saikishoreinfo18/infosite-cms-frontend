/** Capability route slug (no `capability/` prefix) for case study seed data on inner/landing pages. */
const CASE_ROUTE_BY_SLUG: Record<string, string> = {
  services: 'ai-and-ml-services',
  databricks: 'data-engineering-analytics',
  'technology/aws': 'cloud-native',
  'technology/azure': 'cloud-native',
  'technology/gcp': 'cloud-native',
  'technology/snowflake': 'data-engineering-analytics',
  'technology/databricks': 'data-engineering-analytics',
  'technology/salesforce': 'salesforce',
  'technology/sap': 'cloud-native',
  'technology/servicenow': 'cloud-native',
  'in/chennai': 'cloud-native',
  'us/detroit': 'ai-and-ml-services',
  'us/detroit/ai-and-ml-services': 'ai-and-ml-services',
  'us/detroit/azure-services': 'cloud-native',
  'us/detroit/gcp-services': 'cloud-native',
  'us/detroit/databricks-services': 'data-engineering-analytics',
}

/** Service reference slug for approachV2 block builders on inner/landing pages. */
const SERVICE_BY_SLUG: Record<string, string> = {
  services: 'ai-machine-learning',
  databricks: 'data-engineering',
  'technology/aws': 'cloud-native-engineering',
  'technology/azure': 'cloud-native-engineering',
  'technology/gcp': 'cloud-native-engineering',
  'technology/snowflake': 'data-engineering',
  'technology/databricks': 'data-engineering',
  'technology/salesforce': 'salesforce-consulting',
  'technology/sap': 'cloud-native-engineering',
  'technology/servicenow': 'cloud-native-engineering',
  'in/chennai': 'cloud-native-engineering',
  'us/detroit': 'ai-machine-learning',
  'us/detroit/ai-and-ml-services': 'ai-machine-learning',
  'us/detroit/azure-services': 'cloud-native-engineering',
  'us/detroit/gcp-services': 'cloud-native-engineering',
  'us/detroit/databricks-services': 'data-engineering',
}

export function caseRouteSlugForInnerPage(pageSlug: string): string {
  const slug = String(pageSlug || '').replace(/^\/+|\/+$/g, '')
  if (CASE_ROUTE_BY_SLUG[slug]) return CASE_ROUTE_BY_SLUG[slug]
  if (slug.startsWith('aws/')) return 'cloud-native'
  if (slug.includes('databricks')) return 'data-engineering-analytics'
  if (slug.includes('ai-and-ml')) return 'ai-and-ml-services'
  if (slug.includes('salesforce')) return 'salesforce'
  return 'cloud-native'
}

export function serviceSlugForInnerPage(pageSlug: string): string {
  const slug = String(pageSlug || '').replace(/^\/+|\/+$/g, '')
  if (SERVICE_BY_SLUG[slug]) return SERVICE_BY_SLUG[slug]
  if (slug.startsWith('aws/')) return 'cloud-native-engineering'
  if (slug.includes('databricks')) return 'data-engineering'
  if (slug.includes('ai-and-ml')) return 'ai-machine-learning'
  if (slug.includes('salesforce')) return 'salesforce-consulting'
  return 'cloud-native-engineering'
}
