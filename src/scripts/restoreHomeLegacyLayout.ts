/**
 * Restore Home Page global to the original four htmlEmbed blocks (legacy homepage HTML).
 *
 * Usage:
 *   pnpm pages:restore-home-legacy
 *   pnpm pages:restore-home-legacy --apply
 */
import { buildHomeLegacyLayoutFromSnippet } from '@/lib/migrate/splitHomeLegacyBlocks'

import { getPayloadClient } from './legacyMigrationUtils'

const apply = process.argv.includes('--apply')

async function main() {
  const layout = buildHomeLegacyLayoutFromSnippet()
  console.log(`Prepared ${layout.length} legacy htmlEmbed block(s):`)
  layout.forEach((block, i) => console.log(`  ${i + 1}. ${block.label}`))

  if (!apply) {
    console.log('\nRe-run with --apply to restore Home Page in the CMS.')
    return
  }

  const payload = await getPayloadClient()
  const current = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const keep = current as Record<string, unknown>

  await payload.updateGlobal({
    slug: 'homePage',
    data: {
      title: keep.title || 'Home',
      uniqueIpTitle: keep.uniqueIpTitle,
      uniqueIpLead: keep.uniqueIpLead,
      uniqueIpAccelerators: keep.uniqueIpAccelerators,
      layout,
    } as never,
    overrideAccess: true,
    context: { disableHooks: true },
  })

  console.log('\nRestored homePage to legacy htmlEmbed layout.')
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
