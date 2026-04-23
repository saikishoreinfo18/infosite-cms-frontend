import { getPayloadClient } from '@/lib/payload'
import {
  blogPostSeed,
  caseStudySeed,
  footerSeed,
  homePageSeed,
  marketingPagesSeed,
  navigationSeed,
  servicesSeed,
  whitepaperSeed,
} from '@/seed/legacy-content'

async function upsertBySlug(payload: any, collection: string, docs: any[]) {
  for (const doc of docs) {
    const result = await payload.find({
      collection,
      where: { slug: { equals: doc.slug } },
      limit: 1,
    })

    if (result.docs?.[0]) {
      await payload.update({
        collection,
        id: result.docs[0].id,
        data: doc,
      })
    } else {
      await payload.create({
        collection,
        data: doc,
      })
    }
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const secret = url.searchParams.get('secret')

  if (!process.env.PAYLOAD_SECRET || secret !== process.env.PAYLOAD_SECRET) {
    return new Response('Unauthorized', { status: 401 })
  }

  const payload = await getPayloadClient()

  await payload.updateGlobal({ slug: 'navigation', data: navigationSeed })
  await payload.updateGlobal({ slug: 'footer', data: footerSeed })
  await payload.updateGlobal({ slug: 'homePage', data: homePageSeed as any })

  await upsertBySlug(payload, 'blogPosts', blogPostSeed)
  await upsertBySlug(payload, 'caseStudies', caseStudySeed)
  await upsertBySlug(payload, 'whitepapers', whitepaperSeed)
  await upsertBySlug(payload, 'services', servicesSeed)
  await upsertBySlug(payload, 'pages', marketingPagesSeed)

  return Response.json({ ok: true })
}

