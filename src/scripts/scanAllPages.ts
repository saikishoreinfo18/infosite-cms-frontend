import { getPayloadClient } from './legacyMigrationUtils'

type ScanRow = {
  url: string
  kind: string
}

type Issue = {
  url: string
  kind: string
  status: number
  notes: string[]
}

const BASE = 'http://localhost:3000'

function makeUrl(path: string): string {
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`
}

async function buildRouteList(payload: Awaited<ReturnType<typeof getPayloadClient>>): Promise<ScanRow[]> {
  const [pages, caseStudies, whitepapers, blogPosts] = await Promise.all([
    payload.find({ collection: 'pages', limit: 1000, depth: 0 }),
    payload.find({ collection: 'caseStudies', limit: 1000, depth: 0 }),
    payload.find({ collection: 'whitepapers', limit: 1000, depth: 0 }),
    payload.find({ collection: 'blogPosts', limit: 1000, depth: 0 }),
  ])

  const list: ScanRow[] = [
    { url: makeUrl('/'), kind: 'static' },
    { url: makeUrl('/capabilities'), kind: 'static' },
    { url: makeUrl('/blogs'), kind: 'static' },
    { url: makeUrl('/case-studies'), kind: 'static' },
    { url: makeUrl('/whitepapers'), kind: 'static' },
  ]

  for (const p of pages.docs as Array<{ slug?: string | null }>) {
    if (!p.slug) continue
    list.push({ url: makeUrl(`/${p.slug}`), kind: 'page' })
  }
  for (const c of caseStudies.docs as Array<{ slug?: string | null }>) {
    if (!c.slug) continue
    list.push({ url: makeUrl(`/case-studies/${c.slug}`), kind: 'caseStudy' })
  }
  for (const w of whitepapers.docs as Array<{ slug?: string | null }>) {
    if (!w.slug) continue
    list.push({ url: makeUrl(`/whitepapers/${w.slug}`), kind: 'whitepaper' })
  }
  for (const b of blogPosts.docs as Array<{ slug?: string | null; status?: string | null }>) {
    if (!b.slug || b.status === 'draft') continue
    list.push({ url: makeUrl(`/blogs/${b.slug}`), kind: 'blog' })
  }

  const dedup = new Map<string, ScanRow>()
  for (const row of list) dedup.set(row.url, row)
  return Array.from(dedup.values())
}

function needsServiceDetailMarkers(url: string): boolean {
  return (
    url.includes('/capability/') ||
    url.includes('/technology/') ||
    url.includes('/aws/services/') ||
    url.includes('/aws/sdp/') ||
    url.includes('/us/detroit') ||
    url.includes('/in/chennai')
  )
}

async function scanOne(row: ScanRow): Promise<Issue | null> {
  const res = await fetch(row.url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(45000),
  })
  const status = res.status
  if (status >= 300 && status < 400) return null
  const body = await res.text()
  const notes: string[] = []

  if (status !== 200) notes.push(`non-200 status (${status})`)
  if (body.includes('Legacy route:')) notes.push('contains legacy route debug text')

  if (needsServiceDetailMarkers(row.url)) {
    if (!body.includes('sd-cases-section')) notes.push('missing sd-cases-section')
    if (!body.includes('sd-industries-section')) notes.push('missing sd-industries-section')
    if (!body.includes('sd-insights-section')) notes.push('missing sd-insights-section')
    if (!body.includes('sd-section-header')) notes.push('missing sd-section-header')
    if (!body.includes('sd-faq-section')) notes.push('missing sd-faq-section')
    if (body.includes('sd-faq-section') && !body.includes('accordion-button')) {
      notes.push('faq missing accordion-button')
    }
    if (
      body.includes('Frequently Asked Questions') &&
      body.includes('theme-v2-card-grid') &&
      !body.includes('sd-faq-section')
    ) {
      notes.push('faq renders as card grid instead of accordion')
    }
  }

  if (!notes.length) return null
  return { url: row.url, kind: row.kind, status, notes }
}

async function run() {
  const payload = await getPayloadClient()
  const routes = await buildRouteList(payload)
  const issues: Issue[] = []

  const chunkSize = 2
  for (let i = 0; i < routes.length; i += chunkSize) {
    const chunk = routes.slice(i, i + chunkSize)
    const results = await Promise.all(
      chunk.map(async (row) => {
        try {
          return await scanOne(row)
        } catch (error) {
          return {
            url: row.url,
            kind: row.kind,
            status: -1,
            notes: [`request failed: ${(error as Error).message}`],
          } as Issue
        }
      }),
    )
    for (const result of results) {
      if (result) issues.push(result)
    }
    if ((i / chunkSize + 1) % 5 === 0) {
      console.log(`[scan] progress ${Math.min(i + chunkSize, routes.length)}/${routes.length}`)
    }
  }

  console.log(`[scan] total routes: ${routes.length}`)
  console.log(`[scan] issues: ${issues.length}`)
  for (const issue of issues.slice(0, 80)) {
    console.log(`[scan] ${issue.url} | ${issue.kind} | ${issue.status} | ${issue.notes.join('; ')}`)
  }
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[scan] failed', error)
    process.exit(1)
  })
