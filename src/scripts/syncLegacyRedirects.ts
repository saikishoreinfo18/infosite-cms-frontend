import fs from 'node:fs'
import path from 'node:path'

import { CASE_STUDY_SLUG_ALIASES } from '../lib/contactLocations'
import { getPayloadClient } from './legacyMigrationUtils'

type RedirectEntry = { source: string; destination: string; legacyCanonicalPath?: string }

function normalizeSource(source: string) {
  const trimmed = source.replace(/\/+$/, '') || '/'
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

async function run() {
  const payload = await getPayloadClient()
  const redirectMap = new Map<string, RedirectEntry>()

  const posts = await payload.find({
    collection: 'blogPosts',
    limit: 2000,
    depth: 0,
  })

  for (const post of posts.docs as Array<{ slug?: string; legacyCanonicalPath?: string }>) {
    const slug = String(post.slug || '')
    const legacy = String(post.legacyCanonicalPath || '')
    if (!slug || !legacy) continue
    const destination = `/blogs/${slug}`
    if (legacy === destination) continue
    const source = normalizeSource(legacy)
    redirectMap.set(source, { source, destination, legacyCanonicalPath: legacy })
    if (!source.endsWith('/')) {
      redirectMap.set(`${source}/`, { source: `${source}/`, destination, legacyCanonicalPath: legacy })
    }
  }

  for (const [alias, canonical] of Object.entries(CASE_STUDY_SLUG_ALIASES)) {
    const destination = `/case-studies/${canonical}`
    for (const source of [`/case-studies/${alias}`, `/case-study/${alias}`]) {
      redirectMap.set(source, { source, destination })
      redirectMap.set(`${source}/`, { source: `${source}/`, destination })
    }
  }

  const ghostPath = path.resolve(process.cwd(), 'src/seed/generated/ghost-redirects.json')
  let existing: RedirectEntry[] = []
  if (fs.existsSync(ghostPath)) {
    existing = JSON.parse(fs.readFileSync(ghostPath, 'utf8')) as RedirectEntry[]
  }

  const merged = new Map<string, RedirectEntry>()
  for (const entry of existing) {
    if (entry?.source && entry?.destination) merged.set(normalizeSource(entry.source), entry)
  }
  for (const entry of redirectMap.values()) merged.set(entry.source, entry)

  const out = Array.from(merged.values()).sort((a, b) => a.source.localeCompare(b.source))
  fs.mkdirSync(path.dirname(ghostPath), { recursive: true })
  fs.writeFileSync(ghostPath, `${JSON.stringify(out, null, 2)}\n`, 'utf8')
  console.log(`[sync:redirects] wrote ${out.length} redirects to ${ghostPath}`)
  process.exit(0)
}

void run().catch((error) => {
  console.error('[sync:redirects] failed', error)
  process.exit(1)
})
