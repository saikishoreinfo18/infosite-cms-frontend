import { getPayloadClient } from './legacyMigrationUtils'

const BASE = 'http://localhost:3000'

const STATIC_KNOWN = new Set([
  '/',
  '/services',
  '/blogs',
  '/case-studies',
  '/whitepapers',
  '/about-us',
  '/contact',
  '/careers',
  '/technology/aws',
  '/technology/azure',
  '/technology/gcp',
  '/technology/salesforce',
  '/technology/databricks',
  '/us/detroit',
  '/in/chennai',
  '/product/observability-accelerator',
])

const ALIAS_BY_PATH: Record<string, string | undefined> = {
  '/capability': '/services',
  '/technology': '/services',
  '/aws': '/technology/aws',
  '/aws/services': undefined,
  '/aws/sdp': undefined,
  '/us': undefined,
  '/in': undefined,
  '/product': undefined,
}

function makeUrl(path: string): string {
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`
}

function parentPaths(slug: string): string[] {
  const parts = slug.split('/').filter(Boolean)
  if (parts.length < 2) return []
  const out: string[] = []
  for (let i = 1; i < parts.length; i += 1) {
    out.push(`/${parts.slice(0, i).join('/')}`)
  }
  return out
}

type ParentRow = {
  path: string
  examples: string[]
}

async function run() {
  const payload = await getPayloadClient()
  const pages = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })
  const pageSlugs = new Set(
    (pages.docs as Array<{ slug?: string | null }>)
      .map((doc) => (typeof doc.slug === 'string' ? `/${doc.slug.replace(/^\/+|\/+$/g, '')}` : null))
      .filter(Boolean) as string[],
  )

  const parentMap = new Map<string, ParentRow>()
  for (const doc of pages.docs as Array<{ slug?: string | null }>) {
    if (!doc.slug) continue
    const normalized = doc.slug.replace(/^\/+|\/+$/g, '')
    for (const parent of parentPaths(normalized)) {
      const row = parentMap.get(parent) || { path: parent, examples: [] }
      if (row.examples.length < 5) row.examples.push(`/${normalized}`)
      parentMap.set(parent, row)
    }
  }

  const parents = Array.from(parentMap.values()).sort((a, b) => a.path.localeCompare(b.path))
  const missing: Array<ParentRow & { status: number }> = []
  const aliased: Array<ParentRow & { alias: string | undefined }> = []
  const existing: ParentRow[] = []

  const statusCache = new Map<string, number>()
  for (const row of parents) {
    const alias = ALIAS_BY_PATH[row.path]
    if (Object.prototype.hasOwnProperty.call(ALIAS_BY_PATH, row.path)) {
      aliased.push({ ...row, alias })
      continue
    }

    if (pageSlugs.has(row.path) || STATIC_KNOWN.has(row.path)) {
      existing.push(row)
      continue
    }

    let status = statusCache.get(row.path)
    if (status == null) {
      try {
        const res = await fetch(makeUrl(row.path), { redirect: 'manual', signal: AbortSignal.timeout(20000) })
        status = res.status
      } catch {
        status = -1
      }
      statusCache.set(row.path, status)
    }

    if (status === 200 || status === 307 || status === 308) {
      existing.push(row)
    } else {
      missing.push({ ...row, status })
    }
  }

  console.log(`[parent-scan] total pages=${pages.docs.length}`)
  console.log(`[parent-scan] unique parent paths=${parents.length}`)
  console.log(`[parent-scan] existing parents=${existing.length}`)
  console.log(`[parent-scan] aliased parents=${aliased.length}`)
  console.log(`[parent-scan] missing parents=${missing.length}`)

  if (aliased.length) {
    console.log('[parent-scan] aliased list:')
    for (const row of aliased) {
      const aliasLabel = row.alias ? row.alias : '(intentionally non-clickable)'
      console.log(`[parent-scan]   ${row.path} -> ${aliasLabel}`)
    }
  }

  if (missing.length) {
    console.log('[parent-scan] missing list:')
    for (const row of missing.slice(0, 120)) {
      console.log(
        `[parent-scan]   ${row.path} status=${row.status} examples=${row.examples.join(', ')}`,
      )
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[parent-scan] failed', error)
    process.exit(1)
  })
