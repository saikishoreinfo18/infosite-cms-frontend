import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { getPayloadClient } from './legacyMigrationUtils'

function loadUniqueIpSection(): string {
  const snippetPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '../seed/snippets/home-from-index.html')
  const html = fs.readFileSync(snippetPath, 'utf8')
  const start = html.indexOf('<section id="unique-ip"')
  const end = html.indexOf('</section>', start)
  if (start < 0 || end < 0) throw new Error('unique-ip section not found in home-from-index.html')
  return html.slice(start, end + '</section>'.length).trim()
}

async function run() {
  const payload = await getPayloadClient()
  const sectionHtml = loadUniqueIpSection()
  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const layout = Array.isArray((home as { layout?: unknown }).layout)
    ? ([...(home as { layout: unknown[] }).layout] as Record<string, unknown>[])
    : []

  let updated = false
  const nextLayout = layout.map((block) => {
    if (block.blockType !== 'htmlEmbed' || typeof block.html !== 'string') return block
    if (!block.html.includes('id="unique-ip"')) return block
    updated = true
    return { ...block, html: sectionHtml }
  })

  if (!updated) {
    console.warn('[refresh:home-unique-ip] no home layout block contained unique-ip')
    process.exit(1)
  }

  await payload.updateGlobal({
    slug: 'homePage',
    data: { layout: nextLayout } as never,
    overrideAccess: true,
  })
  console.log('[refresh:home-unique-ip] updated homePage unique-ip section.')
  process.exit(0)
}

void run().catch((error) => {
  console.error('[refresh:home-unique-ip] failed', error)
  process.exit(1)
})
