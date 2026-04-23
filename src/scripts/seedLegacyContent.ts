import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@/payload.config'
import { getPayload } from 'payload'

import {
  blogPostSeed,
  caseStudySeed,
  footerSeed,
  homePageSeed,
  marketingPagesSeed,
  navigationSeed,
  servicesSeed,
  siteSettingsSeed,
  whitepaperSeed,
} from '../seed/legacy-content'
import {
  buildBlogsLandingHtmlBlocks,
  buildCareersHtmlBlocks,
  buildCaseStudiesLandingHtmlBlocks,
  buildIpAcceleratorsHtmlBlocks,
  buildIpClairAiHtmlBlocks,
  buildWhoWeAreHtmlBlocks,
  buildWhitepapersLandingHtmlBlocks,
  getBlogsHeroBlock,
  getCareersHeroBlock,
  getCaseStudiesHeroBlock,
  getIpAcceleratorsHeroBlock,
  getIpClairAiHeroBlock,
  getWhitepapersHeroBlock,
  getWhoWeAreHeroBlock,
} from '../seed/marketingReferenceContent'
import {
  buildDatabricksHtmlBlocks,
  buildServiceDetailHtmlBlocks,
  buildServicesLandingHtmlBlocks,
} from '../seed/serviceReferenceContent'

const seedDir = path.dirname(fileURLToPath(import.meta.url))

function loadHomeIndexHtml(): string | null {
  const p = path.join(seedDir, '../seed/snippets/home-from-index.html')
  try {
    const s = fs.readFileSync(p, 'utf8')
    return s.trim() ? s : null
  } catch {
    return null
  }
}

function toSectionLabel(commentLines: string[], index: number): string {
  const raw =
    [...commentLines]
      .reverse()
      .map((line) => line.replace(/^<!--\s*|\s*-->$/g, '').trim())
      .find((line) => line && !line.toLowerCase().includes('custom styles')) || `Homepage section ${index + 1}`

  return raw.replace(/\s+/g, ' ').trim()
}

function splitHomeIntoBlocks(html: string) {
  const lines = html.split(/\r?\n/)
  const blocks: Array<{
    blockType: 'htmlEmbed'
    blockName: string
    label: string
    html: string
    fullBleed: true
  }> = []

  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()

    if (!line.startsWith('<section')) {
      i += 1
      continue
    }

    let start = i
    while (start > 0 && lines[start - 1].trim().startsWith('<!--')) {
      start -= 1
    }

    let depth = 0
    let end = i
    for (; end < lines.length; end += 1) {
      const current = lines[end]
      const opens = current.match(/<section\b/g)?.length ?? 0
      const closes = current.match(/<\/section>/g)?.length ?? 0
      depth += opens - closes
      if (depth === 0) break
    }

    const chunkLines = lines.slice(start, end + 1)
    const commentLines = lines.slice(start, i).filter((entry) => entry.trim().startsWith('<!--'))

    blocks.push({
      blockType: 'htmlEmbed',
      blockName: toSectionLabel(commentLines, blocks.length),
      label: toSectionLabel(commentLines, blocks.length),
      html: chunkLines.join('\n').trim(),
      fullBleed: true,
    })

    i = end + 1
  }

  return blocks
}

async function upsertBySlug(payload: Awaited<ReturnType<typeof getPayload>>, collection: string, docs: any[]) {
  for (const doc of docs) {
    const result = await payload.find({
      collection: collection as any,
      where: { slug: { equals: doc.slug } },
      limit: 1,
    })

    if (result.docs[0]) {
      await payload.update({
        collection: collection as any,
        id: result.docs[0].id,
        data: doc,
      })
    } else {
      await payload.create({
        collection: collection as any,
        data: doc,
      })
    }
  }
}

async function run() {
  const payload = await getPayload({ config })

  await payload.updateGlobal({ slug: 'siteSettings', data: siteSettingsSeed as any })
  await payload.updateGlobal({ slug: 'navigation', data: navigationSeed })
  await payload.updateGlobal({ slug: 'footer', data: footerSeed })
  const homeHtml = loadHomeIndexHtml()
  const homeBlocks = homeHtml ? splitHomeIntoBlocks(homeHtml) : null
  const homePageData = homeHtml
    ? {
        ...homePageSeed,
        /** Keep homepage editing in Sections: one htmlEmbed block per extracted top-level section. */
        layout: homeBlocks,
        mainContent: null,
      }
    : homePageSeed

  await payload.updateGlobal({ slug: 'homePage', data: homePageData as any })

  const servicesWithLayouts = servicesSeed.map((service) => {
    const layout = buildServiceDetailHtmlBlocks(service.slug)
    return layout ? { ...service, layout } : { ...service }
  })

  const pagesWithLayouts = marketingPagesSeed.map((page) => {
    if (page.slug === 'services') {
      return {
        ...page,
        mainContent: null,
        layout: buildServicesLandingHtmlBlocks() as any,
      }
    }
    if (page.slug === 'databricks') {
      const layout = page.layout as any[] | undefined
      const hero = Array.isArray(layout) ? layout.find((block: any) => block?.blockType === 'hero') : null
      return {
        ...page,
        mainContent: null,
        layout: hero ? [hero, ...(buildDatabricksHtmlBlocks() as any[])] : ([...(buildDatabricksHtmlBlocks() as any[])] as any),
      }
    }
    if (page.slug === 'about-us') {
      return {
        ...page,
        mainContent: null,
        layout: [getWhoWeAreHeroBlock(), ...buildWhoWeAreHtmlBlocks()] as any,
      }
    }
    if (page.slug === 'careers') {
      return {
        ...page,
        mainContent: null,
        layout: [getCareersHeroBlock(), ...buildCareersHtmlBlocks()] as any,
      }
    }
    if (page.slug === 'ip-clair-ai') {
      return {
        ...page,
        mainContent: null,
        layout: [getIpClairAiHeroBlock(), ...buildIpClairAiHtmlBlocks()] as any,
      }
    }
    if (page.slug === 'ip-accelerators') {
      return {
        ...page,
        mainContent: null,
        layout: [getIpAcceleratorsHeroBlock(), ...buildIpAcceleratorsHtmlBlocks()] as any,
      }
    }
    if (page.slug === 'blogs') {
      return {
        ...page,
        mainContent: null,
        layout: [getBlogsHeroBlock(), ...buildBlogsLandingHtmlBlocks(blogPostSeed as any)] as any,
      }
    }
    if (page.slug === 'whitepapers') {
      return {
        ...page,
        mainContent: null,
        layout: [getWhitepapersHeroBlock(), ...buildWhitepapersLandingHtmlBlocks(whitepaperSeed as any)] as any,
      }
    }
    if (page.slug === 'case-studies') {
      return {
        ...page,
        mainContent: null,
        layout: [getCaseStudiesHeroBlock(), ...buildCaseStudiesLandingHtmlBlocks(caseStudySeed as any)] as any,
      }
    }
    return page
  })

  await upsertBySlug(payload, 'blogPosts', blogPostSeed)
  await upsertBySlug(payload, 'caseStudies', caseStudySeed)
  await upsertBySlug(payload, 'whitepapers', whitepaperSeed)
  await upsertBySlug(payload, 'services', servicesWithLayouts)
  await upsertBySlug(payload, 'pages', pagesWithLayouts)

  console.log('Legacy content seed complete.')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
