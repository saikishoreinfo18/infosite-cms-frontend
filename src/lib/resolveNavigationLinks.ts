export type NavItem = { label?: string | null; href?: string | null }

export type ResolvedNavigationLinks = {
  whoWeAre: string
  whatWeDo: string
  industries: string
  careers: string
  insights: string
  insightsSubmenu: Array<{ label: string; href: string }>
}

const DEFAULTS: ResolvedNavigationLinks = {
  whoWeAre: '/about-us',
  whatWeDo: '/capabilities',
  industries: '/industries',
  careers: '/careers',
  insights: '/blogs',
  insightsSubmenu: [
    { label: 'Blogs', href: '/blogs' },
    { label: 'Whitepapers', href: '/whitepapers' },
    { label: 'Case Studies', href: '/case-studies' },
  ],
}

function normalize(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase()
}

function findHref(items: NavItem[], matchers: string[], fallback: string): string {
  for (const matcher of matchers) {
    const needle = matcher.toLowerCase()
    const match = items.find((item) => {
      const label = normalize(item.label)
      const href = normalize(item.href)
      return label.includes(needle) || href.includes(needle)
    })
    const href = String(match?.href || '').trim()
    if (href) return href
  }
  return fallback
}

function findLabeledHref(
  items: NavItem[],
  matchers: string[],
  fallback: { label: string; href: string },
): { label: string; href: string } {
  for (const matcher of matchers) {
    const needle = matcher.toLowerCase()
    const match = items.find((item) => {
      const label = normalize(item.label)
      const href = normalize(item.href)
      return label.includes(needle) || href.includes(needle)
    })
    const href = String(match?.href || '').trim()
    if (href) {
      return {
        label: String(match?.label || fallback.label).trim() || fallback.label,
        href,
      }
    }
  }
  return fallback
}

/** Map Navigation global `items` to header slots and Insights submenu links. */
export function resolveNavigationLinks(items: NavItem[] | null | undefined): ResolvedNavigationLinks {
  const list = Array.isArray(items) ? items : []

  return {
    whoWeAre: findHref(list, ['who we are', 'about us', 'about'], DEFAULTS.whoWeAre),
    whatWeDo: findHref(list, ['what we do', 'capabilities', 'services'], DEFAULTS.whatWeDo),
    industries: findHref(list, ['industries', 'industry'], DEFAULTS.industries),
    careers: findHref(list, ['careers', 'career'], DEFAULTS.careers),
    insights: findHref(list, ['insights', 'blogs'], DEFAULTS.insights),
    insightsSubmenu: [
      findLabeledHref(list, ['blog'], DEFAULTS.insightsSubmenu[0]),
      findLabeledHref(list, ['whitepaper'], DEFAULTS.insightsSubmenu[1]),
      findLabeledHref(list, ['case stud', 'case-stud'], DEFAULTS.insightsSubmenu[2]),
    ],
  }
}
