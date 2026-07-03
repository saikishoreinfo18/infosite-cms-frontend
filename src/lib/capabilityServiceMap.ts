/** Maps `pages` slug suffix (after capability/) → service reference slug for seed builders. */
export const CAPABILITY_TO_SERVICE: Record<string, string> = {
  'ai-and-ml-services': 'ai-machine-learning',
  'ai-and-ml-services-v2': 'ai-machine-learning',
  'business-intelligence': 'business-intelligence',
  'cloud-migration-services': 'cloud-native-engineering',
  'cloud-native': 'cloud-native-engineering',
  'cognitive-ai': 'ai-machine-learning',
  cybersecurity: 'cyber-security',
  'data-engineering-analytics': 'data-engineering',
  'embedded-system': 'mobility-services',
  gcc: 'gcc',
  'generative-ai': 'ai-machine-learning',
  'managed-service-providers': 'cloud-native-engineering',
  'mobility-services': 'mobility-services',
  'quality-engineering': 'quality-engineering',
  salesforce: 'salesforce-consulting',
  'technical-writing': 'quality-engineering',
  xops: 'cloud-native-engineering',
}

export function serviceSlugForCapabilityPage(pageSlug: string): string | null {
  if (!pageSlug.startsWith('capability/')) return null
  const routeSlug = pageSlug.slice('capability/'.length)
  return CAPABILITY_TO_SERVICE[routeSlug] ?? null
}

export function capabilityRouteSlug(pageSlug: string): string | null {
  if (!pageSlug.startsWith('capability/')) return null
  return pageSlug.slice('capability/'.length)
}
