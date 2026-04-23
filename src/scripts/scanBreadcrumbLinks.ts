import { getPayloadClient } from './legacyMigrationUtils'

type RouteRow = { url: string }

const BASE = 'http://localhost:3000'

function makeUrl(path: string): string {
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`
}

async function buildRoutes(payload: Awaited<ReturnType<typeof getPayloadClient>>): Promise<RouteRow[]> {
  const pages = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })
  const rows: RouteRow[] = []
  for (const doc of pages.docs as Array<{ slug?: string | null }>) {
    if (!doc.slug) continue
    rows.push({ url: makeUrl(`/${doc.slug}`) })
  }
  const unique = new Set(rows.map((r) => r.url))
  return Array.from(unique).map((u) => ({ url: u }))
}

function extractBreadcrumbLinks(html: string): string[] {
  const navMatch = html.match(/<nav class="dark-breadcrumb[\s\S]*?<\/nav>/i)
  if (!navMatch) return []
  const nav = navMatch[0]
  return Array.from(nav.matchAll(/href="([^"]+)"/g)).map((m) => m[1]).filter(Boolean)
}

async function run() {
  const payload = await getPayloadClient()
  const routes = await buildRoutes(payload)
  const checkedLink = new Map<string, number>()
  const issues: Array<{ page: string; link: string; status: number }> = []

  for (const row of routes) {
    let pageHtml = ''
    try {
      const res = await fetch(row.url, { signal: AbortSignal.timeout(25000) })
      if (!res.ok) continue
      pageHtml = await res.text()
    } catch {
      continue
    }

    const links = extractBreadcrumbLinks(pageHtml)
    for (const link of links) {
      if (!link.startsWith('/')) continue
      const absolute = makeUrl(link)
      let status = checkedLink.get(absolute)
      if (status == null) {
        try {
          const res = await fetch(absolute, { redirect: 'manual', signal: AbortSignal.timeout(25000) })
          status = res.status
        } catch {
          status = -1
        }
        checkedLink.set(absolute, status)
      }
      if (status !== 200 && status !== 307 && status !== 308) {
        issues.push({ page: row.url, link, status })
      }
    }
  }

  console.log(`[crumb-scan] pages checked=${routes.length}`)
  console.log(`[crumb-scan] unique breadcrumb links checked=${checkedLink.size}`)
  console.log(`[crumb-scan] issues=${issues.length}`)
  for (const issue of issues.slice(0, 120)) {
    console.log(`[crumb-scan] ${issue.page} -> ${issue.link} (${issue.status})`)
  }
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[crumb-scan] failed', error)
    process.exit(1)
  })
