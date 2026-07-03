/**
 * Compare key page section markers against https://www.infoservices.com/
 *
 * Usage:
 *   pnpm cms:compare-production
 *   pnpm cms:compare-production --base https://cms-uat.infoservices.com
 *   pnpm cms:compare-production --base http://localhost:3000
 */
const PROD = 'https://www.infoservices.com'
const baseArg = process.argv.find((a) => a.startsWith('--base='))?.slice('--base='.length)
const COMPARE = baseArg || process.env.COMPARE_BASE || 'https://cms-uat.infoservices.com'

type RouteSpec = {
  path: string
  label: string
  expect: string[]
}

const ROUTES: RouteSpec[] = [
  { path: '/', label: 'Home', expect: ['hero-banner-new', 'figma-search-strip', 'unique-ip'] },
  { path: '/capabilities', label: 'Capabilities hub', expect: ['sd-capabilities', 'sd-section-title'] },
  {
    path: '/capability/ai-and-ml-services',
    label: 'Capability detail',
    expect: [
      'inner-page-hero',
      'sd-metrics-bar',
      'sd-approach-v2',
      'sd-cases-section',
      'sd-industries-section',
      'sd-insights-section',
      'sd-faq-section',
      'accordion-button',
    ],
  },
  {
    path: '/technology/aws',
    label: 'Technology partner',
    expect: ['inner-page-hero', 'sd-metrics-bar', 'sd-faq-section'],
  },
  { path: '/industries', label: 'Industries', expect: ['industry-landing-card', 'sd-section-title', 'sd-eyebrow'] },
  { path: '/about-us', label: 'About', expect: ['about-mission-shell', 'v5-glass-card'] },
  { path: '/contact', label: 'Contact', expect: ['contact-page-form', 'contact-locations-band'] },
  { path: '/blogs', label: 'Blogs archive', expect: ['blogGrid', 'insights-main-section'] },
  { path: '/case-studies', label: 'Case studies', expect: ['caseStudyGrid'] },
]

function markers(body: string, keys: string[]): Record<string, boolean> {
  const out: Record<string, boolean> = {}
  for (const key of keys) out[key] = body.includes(key)
  return out
}

async function fetchBody(url: string): Promise<{ status: number; body: string; error?: string }> {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(45000) })
    const body = await res.text()
    return { status: res.status, body }
  } catch (error) {
    return { status: -1, body: '', error: (error as Error).message }
  }
}

async function main() {
  console.log(`Production reference: ${PROD}`)
  console.log(`Compare target:     ${COMPARE}\n`)

  let pass = 0
  let warn = 0
  let fail = 0

  for (const route of ROUTES) {
    const prodUrl = `${PROD}${route.path}`
    const cmpUrl = `${COMPARE}${route.path}`
    const [prod, cmp] = await Promise.all([fetchBody(prodUrl), fetchBody(cmpUrl)])

    console.log(`── ${route.label} (${route.path})`)

    if (prod.error || prod.status !== 200) {
      console.log(`  PROD  FAIL status=${prod.status} ${prod.error || ''}`)
      fail += 1
      continue
    }
    if (cmp.error || cmp.status !== 200) {
      console.log(`  CMP   FAIL status=${cmp.status} ${cmp.error || ''}`)
      fail += 1
      continue
    }

    const prodM = markers(prod.body, route.expect)
    const cmpM = markers(cmp.body, route.expect)
    let routeOk = true

    for (const key of route.expect) {
      const p = prodM[key]
      const c = cmpM[key]
      if (p && c) {
        console.log(`  OK    ${key}`)
      } else if (p && !c) {
        console.log(`  MISS  ${key} (on prod, missing on compare)`)
        routeOk = false
      } else if (!p && c) {
        console.log(`  EXTRA ${key} (on compare, not on prod)`)
      } else {
        console.log(`  SKIP  ${key} (not on either)`)
      }
    }

    const badGrid =
      route.path.includes('/capability/') &&
      cmp.body.includes('theme-v2-card-grid') &&
      cmp.body.includes('Frequently Asked Questions') &&
      !cmp.body.includes('sd-faq-section')
    if (badGrid) {
      console.log('  WARN  FAQ renders as card grid instead of sd-faq-section accordion')
      routeOk = false
    }

    if (routeOk) pass += 1
    else warn += 1
    console.log('')
  }

  console.log(`Summary: ${pass} routes match prod markers, ${warn} with gaps, ${fail} failed to load`)
  process.exit(warn + fail > 0 ? 1 : 0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
