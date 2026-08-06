import { getPayload } from 'payload'
import configPromise from '../src/payload.config'

async function syncPage(slug: string) {
  const payload = await getPayload({ config: configPromise })

  console.log(`Fetching ${slug} from UAT...`)
  const res = await fetch(`https://cms-uat.infoservices.com/api/pages?where[slug][equals]=${slug}`)
  const data = await res.json()

  if (!data.docs || data.docs.length === 0) {
    console.error(`Page ${slug} not found on UAT.`)
    return
  }

  const pageData = data.docs[0]
  
  // Clean up data for insert
  delete pageData.id
  delete pageData.createdAt
  delete pageData.updatedAt
  
  // Remove block relations if they don't exist locally (media etc) to avoid relation errors
  if (pageData.layout) {
      pageData.layout = pageData.layout.map((block: any) => {
          if (block.id) delete block.id;
          if (block.blockType === 'hero') {
              if (block.backgroundImage) delete block.backgroundImage;
              if (block.backgroundVideoFile) delete block.backgroundVideoFile;
          }
          return block;
      })
  }

  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (existing.docs.length > 0) {
    console.log(`Updating existing local page ${slug}...`)
    await payload.update({
      collection: 'pages',
      id: existing.docs[0].id,
      data: pageData,
    })
  } else {
    console.log(`Creating new local page ${slug}...`)
    await payload.create({
      collection: 'pages',
      data: pageData,
    })
  }
  
  console.log(`Successfully synced ${slug}!`)
}

async function main() {
  await syncPage('capability/cybersecurity')
  await syncPage('capability/ai-and-ml-services')
  process.exit(0)
}

main().catch(console.error)
