/**
 * One-shot repair of UTF-8 mojibake stored in CMS text/HTML fields.
 *
 * Usage:
 *   pnpm cms:fix-mojibake
 *   pnpm cms:fix-mojibake --apply
 *
 * Dry-run by default. Run locally first, then on the UAT runner against the
 * conservative migrated DB.
 */
import { fixMojibakeHtml, fixMojibakeText } from '@/lib/fixMojibake'
import { loadDotEnv } from '@/scripts/s3MigrationUtils'

// Must run before Payload config is imported (it reads PAYLOAD_DATABASE at module load).
loadDotEnv()

const apply = process.argv.includes('--apply')
const dryRun = !apply

type Block = Record<string, unknown>

function hasMojibake(value: string): boolean {
  return /â€|Â©|Â®|Â·|Â€|Â |Â­|â€¢|â€¦/.test(value)
}

function patchLayout(layout: unknown): { layout: Block[] | undefined; changed: boolean; hits: number } {
  if (!Array.isArray(layout)) return { layout: undefined, changed: false, hits: 0 }
  let hits = 0
  let changed = false
  const next = layout.map((block) => {
    if (!block || typeof block !== 'object') return block as Block
    const b = { ...(block as Block) }
    if (typeof b.html === 'string' && hasMojibake(b.html)) {
      const patched = fixMojibakeHtml(b.html)
      if (patched !== b.html) {
        b.html = patched
        changed = true
        hits += 1
      }
    }
    if (typeof b.mainContent === 'string' && hasMojibake(b.mainContent)) {
      const patched = fixMojibakeHtml(b.mainContent)
      if (patched !== b.mainContent) {
        b.mainContent = patched
        changed = true
        hits += 1
      }
    }
    return b
  })
  return { layout: next, changed, hits }
}

function walkLexical(node: unknown): { node: unknown; changed: boolean } {
  if (node == null) return { node, changed: false }
  if (typeof node === 'string') {
    if (!hasMojibake(node)) return { node, changed: false }
    const next = fixMojibakeText(node)
    return { node: next, changed: next !== node }
  }
  if (Array.isArray(node)) {
    let changed = false
    const next = node.map((item) => {
      const walked = walkLexical(item)
      if (walked.changed) changed = true
      return walked.node
    })
    return { node: next, changed }
  }
  if (typeof node === 'object') {
    let changed = false
    const out: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (key === 'html' && typeof value === 'string' && hasMojibake(value)) {
        const patched = fixMojibakeHtml(value)
        out[key] = patched
        if (patched !== value) changed = true
        continue
      }
      const walked = walkLexical(value)
      out[key] = walked.node
      if (walked.changed) changed = true
    }
    return { node: out, changed }
  }
  return { node, changed: false }
}

async function main() {
  const { getPayloadClient } = await import('@/lib/payload')
  const payload = await getPayloadClient()
  let pageHits = 0
  let blogHits = 0
  let footerHits = 0
  let settingsHits = 0
  let scanned = 0

  // Pages — layout htmlEmbeds + mainContent
  let page = 1
  let hasMore = true
  while (hasMore) {
    const result = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 40,
      page,
      pagination: true,
    })

    for (const doc of result.docs) {
      scanned += 1
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || doc.id)
      const data: Record<string, unknown> = {}
      let localHits = 0

      const { layout, changed: layoutChanged, hits } = patchLayout(row.layout)
      if (layoutChanged && layout) {
        data.layout = layout
        localHits += hits
      }

      if (typeof row.mainContent === 'string' && hasMojibake(row.mainContent)) {
        const patched = fixMojibakeHtml(row.mainContent)
        if (patched !== row.mainContent) {
          data.mainContent = patched
          localHits += 1
        }
      }

      if (typeof row.title === 'string' && hasMojibake(row.title)) {
        const patched = fixMojibakeText(row.title)
        if (patched !== row.title) {
          data.title = patched
          localHits += 1
        }
      }

      if (!localHits) continue
      pageHits += localHits
      console.log(`[pages] ${slug} — ${localHits} field(s)`)

      if (!dryRun) {
        await payload.update({
          collection: 'pages',
          id: doc.id,
          data: data as never,
          depth: 0,
          overrideAccess: true,
        })
      }
    }

    hasMore = result.hasNextPage
    page += 1
  }

  // Blog posts — Lexical content + titles/excerpts
  page = 1
  hasMore = true
  while (hasMore) {
    const result = await payload.find({
      collection: 'blogPosts',
      depth: 0,
      limit: 40,
      page,
      pagination: true,
    })

    for (const doc of result.docs) {
      scanned += 1
      const row = doc as Record<string, unknown>
      const slug = String(row.slug || doc.id)
      const data: Record<string, unknown> = {}
      let localHits = 0

      if (row.content) {
        const walked = walkLexical(row.content)
        if (walked.changed) {
          data.content = walked.node
          localHits += 1
        }
      }

      for (const field of ['title', 'excerpt'] as const) {
        const value = row[field]
        if (typeof value === 'string' && hasMojibake(value)) {
          const patched = fixMojibakeText(value)
          if (patched !== value) {
            data[field] = patched
            localHits += 1
          }
        }
      }

      if (!localHits) continue
      blogHits += localHits
      console.log(`[blogPosts] ${slug} — ${localHits} field(s)`)

      if (!dryRun) {
        await payload.update({
          collection: 'blogPosts',
          id: doc.id,
          data: data as never,
          depth: 0,
          overrideAccess: true,
        })
      }
    }

    hasMore = result.hasNextPage
    page += 1
  }

  // Footer copyright
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0 })
  if (footer && typeof (footer as { copyright?: string }).copyright === 'string') {
    const copyright = (footer as { copyright: string }).copyright
    if (hasMojibake(copyright)) {
      const patched = fixMojibakeText(copyright)
      if (patched !== copyright) {
        footerHits += 1
        console.log('[footer] copyright')
        if (!dryRun) {
          await payload.updateGlobal({
            slug: 'footer',
            data: { copyright: patched } as never,
            overrideAccess: true,
          })
        }
      }
    }
  }

  // Site settings free-text fields that may surface publicly
  const siteSettings = await payload.findGlobal({ slug: 'siteSettings', depth: 0 })
  if (siteSettings) {
    const ss = siteSettings as Record<string, unknown>
    const data: Record<string, unknown> = {}
    for (const field of ['siteName', 'logoAlt'] as const) {
      const value = ss[field]
      if (typeof value === 'string' && hasMojibake(value)) {
        const patched = fixMojibakeText(value)
        if (patched !== value) {
          data[field] = patched
          settingsHits += 1
        }
      }
    }
    if (settingsHits) {
      console.log(`[siteSettings] ${settingsHits} field(s)`)
      if (!dryRun) {
        await payload.updateGlobal({
          slug: 'siteSettings',
          data: data as never,
          overrideAccess: true,
        })
      }
    }
  }

  const total = pageHits + blogHits + footerHits + settingsHits
  console.log(
    dryRun
      ? `Dry run complete — scanned ${scanned} docs; would repair ${total} hit(s) (pages=${pageHits}, blogs=${blogHits}, footer=${footerHits}, settings=${settingsHits}). Re-run with --apply to save.`
      : `Applied repairs — scanned ${scanned} docs; updated ${total} hit(s) (pages=${pageHits}, blogs=${blogHits}, footer=${footerHits}, settings=${settingsHits}).`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
