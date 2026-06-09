export type NavItem = { label?: string | null; href?: string | null }

export type NavLinkSlot = { label: string; href: string }

export type ResolvedNavigationLinks = {
  whoWeAre: NavLinkSlot | null
  whatWeDo: NavLinkSlot | null
  industries: NavLinkSlot | null
  careers: NavLinkSlot | null
  insights: NavLinkSlot | null
  insightsSubmenu: NavLinkSlot[]
}

const SLOT_LABELS = {
  whoWeAre: 'Who we are',
  whatWeDo: 'What we do',
  industries: 'Industries',
  careers: 'Careers',
  insights: 'Insights',
} as const

function normalize(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase()
}

function findSlot(
  items: NavItem[],
  matchers: string[],
  defaultLabel: string,
): NavLinkSlot | null {
  for (const matcher of matchers) {
    const needle = matcher.toLowerCase()
    const match = items.find((item) => {
      const label = normalize(item.label)
      const href = normalize(item.href)
      return label.includes(needle) || href.includes(needle)
    })
    const href = String(match?.href || '').trim()
    if (!href) continue
    const label = String(match?.label || '').trim() || defaultLabel
    return { label, href }
  }
  return null
}

function findSubmenuSlot(items: NavItem[], matchers: string[], defaultLabel: string): NavLinkSlot | null {
  return findSlot(items, matchers, defaultLabel)
}

/**
 * Map Navigation global `items` to header slots.
 * If an item is removed from CMS, its nav link is hidden (no hardcoded fallback).
 */
export function resolveNavigationLinks(items: NavItem[] | null | undefined): ResolvedNavigationLinks {
  const list = Array.isArray(items) ? items : []

  const whoWeAre = findSlot(list, ['who we are', 'about us', 'about'], SLOT_LABELS.whoWeAre)
  const whatWeDo = findSlot(list, ['what we do', 'capabilities', 'services'], SLOT_LABELS.whatWeDo)
  const industries = findSlot(list, ['industries', 'industry'], SLOT_LABELS.industries)
  const careers = findSlot(list, ['careers', 'career'], SLOT_LABELS.careers)

  const insightsSubmenu = [
    findSubmenuSlot(list, ['blog'], 'Blogs'),
    findSubmenuSlot(list, ['whitepaper'], 'Whitepapers'),
    findSubmenuSlot(list, ['case stud', 'case-stud'], 'Case Studies'),
  ].filter((entry): entry is NavLinkSlot => entry !== null)

  const insightsParent = findSlot(list, ['insights'], SLOT_LABELS.insights)
  const insightsFromBlogs = findSlot(list, ['blog'], 'Blogs')
  const insights =
    insightsParent ||
    (insightsSubmenu.length > 0
      ? {
          label: SLOT_LABELS.insights,
          href: insightsFromBlogs?.href || insightsSubmenu[0].href,
        }
      : null)

  return {
    whoWeAre,
    whatWeDo,
    industries,
    careers,
    insights,
    insightsSubmenu,
  }
}
