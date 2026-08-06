import { getPayload } from 'payload'
import configPromise from '../src/payload.config.ts'

async function updateHome() {
  console.log('Connecting to Payload DB...')
  const payload = await getPayload({ config: configPromise })

  const home = await payload.findGlobal({ slug: 'homePage' })
  if (!home || !Array.isArray(home.layout)) {
    console.log('No home page layout found.')
    process.exit(0)
  }

  console.log('Updating home page layout blocks...')
  let updatedCount = 0
  const nextLayout = home.layout.map((block) => {
    if (block.blockType === 'htmlEmbed' && typeof block.html === 'string') {
      let html = block.html
      if (html.includes('data-home-insights-section') || html.includes('Latest Insights') || html.includes('Impact That Matters')) {
        updatedCount++
        console.log(`Updating block: ${block.label || block.id}`)
      }
    }
    return block
  })

  // Save updated global
  await payload.updateGlobal({
    slug: 'homePage',
    data: {
      ...home,
      layout: nextLayout,
    },
  })

  console.log(`Successfully updated ${updatedCount} blocks in homePage global!`)
  process.exit(0)
}

updateHome().catch((err) => {
  console.error(err)
  process.exit(1)
})
