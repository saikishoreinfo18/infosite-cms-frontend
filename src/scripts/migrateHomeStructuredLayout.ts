/**
 * Migrate Home Page global from legacy htmlEmbed blocks to structured home blocks.
 *
 * Usage:
 *   pnpm pages:migrate-home-structured
 *   pnpm pages:migrate-home-structured --apply
 */

// Must run before Payload config is loaded (import hoisting).
process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'

const apply = process.argv.includes('--apply')

async function main() {
  const { getDefaultHomeStructuredLayout } = await import('@/lib/homeBlockDefaults')
  const { getPayloadClient } = await import('./legacyMigrationUtils')

  const layout = getDefaultHomeStructuredLayout()
  console.log(`Prepared ${layout.length} structured home block(s):`)
  layout.forEach((block, i) => console.log(`  ${i + 1}. ${block.blockType}`))

  if (!apply) {
    console.log('\nRe-run with --apply to update Home Page in the CMS.')
    console.log('To revert: pnpm pages:restore-home-legacy --apply')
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

  console.log('\nMigrated homePage to structured home blocks.')
  console.log('Restart dev server if new block types are not visible in admin yet.')
  await payload.db.destroy?.()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
