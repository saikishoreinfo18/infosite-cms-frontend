/** Production-aligned office locations (infoservices.com/contact). */
export type ContactOffice = {
  city: string
  region: 'US' | 'IN'
  href: string
  address: string
  phone: string
  email: string
}

export const HQ_ADDRESS = '17177 North Laurel Park Drive, Suite 335, Livonia, MI - 48152'
export const HQ_PHONE = '+1 (734) 259-2361'
export const HQ_EMAIL = 'contactus@infoservices.com'

export const CONTACT_OFFICES: ContactOffice[] = [
  {
    city: 'Detroit',
    region: 'US',
    href: '/us/detroit',
    address: HQ_ADDRESS,
    phone: HQ_PHONE,
    email: HQ_EMAIL,
  },
  {
    city: 'New Jersey',
    region: 'US',
    href: '/contact',
    address: 'Princeton Business Corridor, New Jersey, NJ - 08540',
    phone: HQ_PHONE,
    email: HQ_EMAIL,
  },
  {
    city: 'Austin',
    region: 'US',
    href: '/contact',
    address: 'Domain Northside, Austin, TX - 78758',
    phone: HQ_PHONE,
    email: HQ_EMAIL,
  },
  {
    city: 'Atlanta',
    region: 'US',
    href: '/contact',
    address: 'Midtown Exchange, Atlanta, GA - 30309',
    phone: HQ_PHONE,
    email: HQ_EMAIL,
  },
  {
    city: 'San Jose',
    region: 'US',
    href: '/contact',
    address: 'North First Street, San Jose, CA - 95134',
    phone: HQ_PHONE,
    email: HQ_EMAIL,
  },
  {
    city: 'Hyderabad',
    region: 'IN',
    href: '/in/hyderabad',
    address: 'HITEC City, Hyderabad, Telangana - 500081',
    phone: '+91 40 4000 0000',
    email: HQ_EMAIL,
  },
  {
    city: 'Chennai',
    region: 'IN',
    href: '/in/chennai',
    address: 'OMR Tech Corridor, Chennai, Tamil Nadu - 600096',
    phone: '+91 44 4000 0000',
    email: HQ_EMAIL,
  },
]

export const GLOBAL_HUB_LABELS = [
  'Detroit (HQ)',
  'New Jersey',
  'Austin',
  'Atlanta',
  'San Jose',
  'Hyderabad',
  'Chennai',
]

export const GLOBAL_LOCATIONS_LINE = GLOBAL_HUB_LABELS.join(' • ')

export const FOOTER_HQ_ADDRESS_LINE = `Detroit (HQ) ${HQ_ADDRESS}`

export function defaultGlobalHubEntries(): Array<{ label: string; href: string }> {
  return GLOBAL_HUB_LABELS.map((label) => {
    const key = label.toLowerCase()
    let href = ''
    if (key.includes('detroit')) href = '/us/detroit'
    else if (key === 'chennai') href = '/in/chennai'
    else if (key === 'hyderabad') href = '/in/hyderabad'
    return { label, href }
  })
}

/** Legacy short slug → canonical CMS case study slug */
export const CASE_STUDY_SLUG_ALIASES: Record<string, string> = {
  'streaming-data': 'test-automation-framework-for-streaming-data',
  hbo: 'Looker-Powered-Analytics-Solution',
  kcf: 'The-KCF-Machine-Health-Platform',
  gm: 'Software-defined-Vehicle-Infrastructure-for-an-Auto-Manufacturer',
  salesforce: 'Salesforce-Managed-Services-for-Premier-Flooring-Retailer',
  'Automotive-Infotainment': 'Salesforce-Managed-Services-for-Automotive-Infotainment',
  'Unlocking-Convenience': 'Salesforce-Managed-SFRA-Solution',
  fleetup: 'Optimizing-Performance-for-Global-Leader-in-Visibility-an-Safety-Technologies',
  'kcf-case': 'The-KCF-Machine-Health-Platform',
  'salesforce-management-system': 'Streamlining-Lead-to-Order-Process-with-Salesforce-Managed-Services',
  'Empowering-Retail-Excellence': 'Salesforce-Managed-Commerce-Cloud-Solutions',
}

export function resolveCaseStudySlug(slug: string): string {
  const trimmed = slug.trim()
  const lower = trimmed.toLowerCase()
  for (const [alias, canonical] of Object.entries(CASE_STUDY_SLUG_ALIASES)) {
    if (alias.toLowerCase() === lower) return canonical
  }
  return trimmed
}
