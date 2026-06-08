/**
 * website issues-v2.xlsx — content & visibility fixes only (no layout HTML restructure).
 */
import {
  CLAIR_AI_EXTERNAL_URL,
  CONTACT_HERO_CTA_LABEL,
  EXCEL_AUDIT_PAGE_SECTIONS,
  EXCEL_HIDDEN_PAGE_SLUGS,
} from '../seed/excelAuditConfig'
import { getPayloadClient } from './legacyMigrationUtils'

type Block = Record<string, unknown>

function patchGlobalOfficesCount(html: string): string {
  return html
    .replace(
      /(<div class="fs-3 fw-bold text-white mb-1">)8(<\/div>\s*<div class="small text-white-50">Global Offices<\/div>)/g,
      '$17$2',
    )
    .replace(
      /(<div class="about-mission-stat__value v5-gradient-text">)8(<\/div>\s*<div class="about-mission-stat__label[^"]*">Global Delivery Hubs<\/div>)/g,
      '$17$2',
    )
}

function patchLayoutBlocks(layout: unknown): Block[] | undefined {
  if (!Array.isArray(layout)) return undefined
  return layout.map((block) => {
    if (!block || typeof block !== 'object') return block as Block
    const b = { ...(block as Block) }
    if (b.blockType === 'htmlEmbed' && typeof b.html === 'string') {
      b.html = patchGlobalOfficesCount(b.html)
    }
    if (b.blockType === 'hero' && Array.isArray(b.ctas)) {
      b.ctas = (b.ctas as Block[]).map((cta) => {
        if (cta?.label === 'Use Contact Form') {
          return { ...cta, label: CONTACT_HERO_CTA_LABEL }
        }
        return cta
      })
    }
    return b
  })
}

const REMOVED_MEGA_MENU_ACCELERATORS = /^(infox|hira|alert\s*iq)$/i

function patchMegaMenuAccelerators(accelerators: unknown): unknown {
  if (!Array.isArray(accelerators)) return accelerators
  return accelerators
    .filter((item) => {
      if (!item || typeof item !== 'object') return false
      const label = String((item as Record<string, unknown>).label || '').trim()
      return label && !REMOVED_MEGA_MENU_ACCELERATORS.test(label)
    })
    .map((item) => {
      const row = item as Record<string, unknown>
      const label = String(row.label || '')
      if (/clair\s*ai/i.test(label)) {
        return { ...row, href: CLAIR_AI_EXTERNAL_URL }
      }
      return row
    })
}

function removeMegaMenuLabels(data: Record<string, unknown>, labels: string[]) {
  const cols = data.capabilityColumns
  if (!Array.isArray(cols)) return
  for (const col of cols) {
    if (!col || typeof col !== 'object') continue
    const groups = (col as Record<string, unknown>).groups
    if (!Array.isArray(groups)) continue
    for (const group of groups) {
      if (!group || typeof group !== 'object') continue
      const links = (group as Record<string, unknown>).links
      if (!Array.isArray(links)) continue
      ;(group as Record<string, unknown>).links = links.filter((link) => {
        if (!link || typeof link !== 'object') return true
        const label = String((link as Record<string, unknown>).label || '')
        return !labels.some((l) => label.toLowerCase() === l.toLowerCase())
      })
    }
  }
}

function filterNavItems(items: unknown, hideHrefs: string[], hideLabels: string[]): unknown {
  if (!Array.isArray(items)) return items
  return items
    .filter((item) => {
      if (!item || typeof item !== 'object') return true
      const row = item as Record<string, unknown>
      const href = String(row.href || '')
      const label = String(row.label || '')
      if (hideHrefs.some((h) => href === h || href.startsWith(`${h}/`))) return false
      if (hideLabels.some((l) => label.toLowerCase() === l.toLowerCase())) return false
      return true
    })
    .map((item) => {
      if (!item || typeof item !== 'object') return item
      const row = item as Record<string, unknown>
      if (Array.isArray(row.children)) {
        return { ...row, children: filterNavItems(row.children, hideHrefs, hideLabels) }
      }
      return row
    })
}

async function run() {
  const payload = await getPayloadClient()
  let pagesUpdated = 0

  for (const [slug, dynamicSections] of Object.entries(EXCEL_AUDIT_PAGE_SECTIONS)) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const page = found.docs[0] as Record<string, unknown> | undefined
    if (!page?.id) {
      console.warn(`[excel-audit] page not found: ${slug}`)
      continue
    }

    const existing =
      page.dynamicSections && typeof page.dynamicSections === 'object'
        ? (page.dynamicSections as Record<string, unknown>)
        : {}

    await payload.update({
      collection: 'pages',
      id: page.id as never,
      data: { dynamicSections: { ...existing, ...dynamicSections } } as never,
      overrideAccess: true,
    })
    pagesUpdated += 1
    console.log(`[excel-audit] page ${slug}`, dynamicSections)
  }

  for (const slug of EXCEL_HIDDEN_PAGE_SLUGS) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const page = found.docs[0] as Record<string, unknown> | undefined
    if (!page?.id) continue
    const seo =
      page.seo && typeof page.seo === 'object' ? (page.seo as Record<string, unknown>) : {}
    await payload.update({
      collection: 'pages',
      id: page.id as never,
      data: { seo: { ...seo, noIndex: true } } as never,
      overrideAccess: true,
    })
    console.log(`[excel-audit] hidden (noindex): ${slug}`)
  }

  const contactFound = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'contact' } },
    limit: 1,
    depth: 0,
  })
  const contactPage = contactFound.docs[0] as Record<string, unknown> | undefined
  if (contactPage?.id) {
    const layout = patchLayoutBlocks(contactPage.layout)
    if (layout) {
      await payload.update({
        collection: 'pages',
        id: contactPage.id as never,
        data: { layout } as never,
        overrideAccess: true,
      })
      console.log(`[excel-audit] contact hero CTA → "${CONTACT_HERO_CTA_LABEL}"`)
    }
  }

  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const homeLayout = patchLayoutBlocks((home as { layout?: unknown }).layout)
  if (homeLayout) {
    await payload.updateGlobal({
      slug: 'homePage',
      data: { layout: homeLayout } as never,
      overrideAccess: true,
    })
    console.log('[excel-audit] homePage global offices count → 7')
  }

  const nav = await payload.findGlobal({ slug: 'navigation', depth: 0 })
  const navData = { ...(nav as Record<string, unknown>) }
  if (navData.megaMenu && typeof navData.megaMenu === 'object') {
    const mega = { ...(navData.megaMenu as Record<string, unknown>) }
    mega.accelerators = patchMegaMenuAccelerators(mega.accelerators)
    removeMegaMenuLabels(mega, ['Digital Manufacturing'])
    navData.megaMenu = mega
  }
  if (Array.isArray(navData.items)) {
    navData.items = filterNavItems(navData.items, ['/industries'], ['Industries', 'Digital Manufacturing'])
  }
  await payload.updateGlobal({
    slug: 'navigation',
    data: navData as never,
    overrideAccess: true,
  })
  console.log('[excel-audit] navigation: Clair AI + AdContext IQ only, hide industries / digital manufacturing')

  const footer = await payload.findGlobal({ slug: 'footer', depth: 0 })
  const footerData = { ...(footer as Record<string, unknown>) }
  if (Array.isArray(footerData.columns)) {
    footerData.columns = (footerData.columns as Record<string, unknown>[]).map((col) => {
      if (!Array.isArray(col.links)) return col
      return {
        ...col,
        links: (col.links as Record<string, unknown>[])
          .filter((link) => {
            const href = String(link.href || '')
            const label = String(link.label || '')
            return href !== '/industries' && label !== 'Industries'
          })
          .map((link) => {
            if (/clair/i.test(String(link.label || ''))) {
              return { ...link, href: CLAIR_AI_EXTERNAL_URL }
            }
            return link
          }),
      }
    })
  }
  await payload.updateGlobal({
    slug: 'footer',
    data: footerData as never,
    overrideAccess: true,
  })

  console.log(`[excel-audit] done (${pagesUpdated} pages updated).`)
  process.exit(0)
}

void run().catch((error) => {
  console.error('[excel-audit] failed', error)
  process.exit(1)
})
