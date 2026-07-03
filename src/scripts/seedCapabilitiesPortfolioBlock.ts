/**
 * Seed /capabilities page with static capabilityPortfolio block (replaces dynamic HTML injection).
 *
 * Usage: pnpm pages:seed-capabilities-portfolio [--apply] [--force]
 */
import {
  buildCapabilityPortfolioBlockFromPages,
  layoutHasCapabilityPortfolioBlock,
  migrateLayoutToCapabilityPortfolioBlock,
} from '@/lib/capabilitiesPageLayout'
import { getPayloadClient } from '@/lib/payload'

const apply = process.argv.includes('--apply')
const force = process.argv.includes('--force')

async function main() {
  const payload = await getPayloadClient()
  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'capabilities' } },
    limit: 1,
    depth: 0,
  })

  const page = found.docs[0] as Record<string, unknown> | undefined
  if (!page?.id) {
    console.error('[seed:capabilities-portfolio] pages/capabilities not found')
    process.exit(1)
  }

  const layout = Array.isArray(page.layout) ? [...(page.layout as Record<string, unknown>[])] : []
  const portfolioBlock = await buildCapabilityPortfolioBlockFromPages(payload)
  const cards = Array.isArray(portfolioBlock.cards) ? portfolioBlock.cards : []

  if (layoutHasCapabilityPortfolioBlock(layout) && !force) {
    console.log('[seed:capabilities-portfolio] capabilityPortfolio block already present (use --force to replace)')
    return
  }

  const nextLayout = migrateLayoutToCapabilityPortfolioBlock(layout, portfolioBlock)

  console.log(
    apply
      ? `[seed:capabilities-portfolio] applying ${cards.length} cards`
      : `[seed:capabilities-portfolio] dry run — would set ${cards.length} cards. Re-run with --apply`,
  )

  if (!apply) return

  await payload.update({
    collection: 'pages',
    id: page.id as never,
    data: { layout: nextLayout } as never,
    overrideAccess: true,
  })

  console.log('[seed:capabilities-portfolio] updated pages/capabilities layout')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
