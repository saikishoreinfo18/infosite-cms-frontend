/**
 * Patches CMS html embeds and hero CTAs: /case-study/ -> /case-studies/, /#contact -> #contact
 *
 * Run: pnpm exec tsx src/scripts/patchStaleCmsLinks.ts
 */
import { getPayloadClient } from './legacyMigrationUtils'

function patchHtml(html: string): string {
  let next = html
  next = next.replace(/href="\/#contact"/g, 'href="#contact"')
  next = next.replace(/href='\/#contact'/g, "href='#contact'")
  next = next.replace(/href="\/case-study\//g, 'href="/case-studies/')
  next = next.replace(/href='\/case-study\//g, "href='/case-studies/")
  next = next.replace(/href="\/blogs\/data-platform-modernization-risks"/g, 'href="/blogs"')
  if (next.includes('partner_block')) {
    next = next.replace(
      /(<div class="py-5 position-relative partner_block">[\s\S]*?<a )href="#"/,
      '$1href="/technology"',
    )
  }
  next = next.replace(/href="#" class="v5-btn-outline text-decoration-none mt-3 mt-md-0">Apply Now/g, 'href="/contact" class="v5-btn-outline text-decoration-none mt-3 mt-md-0">Apply Now')
  return next
}

async function patchFooterGlobal(payload: Awaited<ReturnType<typeof getPayloadClient>>) {
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0 })
  const f = footer as unknown as Record<string, unknown>
  const socialLinks = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/infoservicesllc/', icon: 'bi bi-linkedin' },
    { label: 'Instagram', href: 'https://www.instagram.com/infoservices__official/', icon: 'bi bi-instagram' },
    { label: 'YouTube', href: 'https://www.youtube.com/@info_services', icon: 'bi bi-youtube' },
  ]
  await payload.updateGlobal({
    slug: 'footer',
    data: { ...f, socialLinks } as never,
  })
  console.log('[footer] social links updated')
}

async function patchPages(payload: Awaited<ReturnType<typeof getPayloadClient>>) {
  const pages = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })
  let count = 0
  for (const page of pages.docs as Array<{ id: string | number; slug?: string; layout?: unknown[] }>) {
    const layout = Array.isArray(page.layout) ? page.layout : []
    let changed = false
    const nextLayout = layout.map((block) => {
      if (!block || typeof block !== 'object') return block
      const b = block as Record<string, unknown>
      if (b.blockType === 'htmlEmbed' && typeof b.html === 'string') {
        const html = patchHtml(b.html)
        if (html !== b.html) {
          changed = true
          return { ...b, html }
        }
      }
      if (b.blockType === 'hero' && Array.isArray(b.ctas)) {
        let heroChanged = false
        const ctas = (b.ctas as Array<{ href?: string }>).map((cta) => {
          if (cta.href === '/#contact') {
            heroChanged = true
            return { ...cta, href: '#contact' }
          }
          return cta
        })
        if (heroChanged) {
          changed = true
          return { ...b, ctas }
        }
      }
      return block
    })
    if (changed) {
      await payload.update({
        collection: 'pages',
        id: page.id as never,
        data: { layout: nextLayout } as never,
      })
      count += 1
      console.log(`[pages] ${page.slug}`)
    }
  }
  return count
}

async function patchHome(payload: Awaited<ReturnType<typeof getPayloadClient>>) {
  const home = await payload.findGlobal({ slug: 'homePage', depth: 0 })
  const layout = Array.isArray((home as { layout?: unknown[] }).layout) ? (home as { layout: unknown[] }).layout : []
  let changed = false
  const nextLayout = layout.map((block) => {
    if (!block || typeof block !== 'object') return block
    const b = block as Record<string, unknown>
    if (b.blockType === 'htmlEmbed' && typeof b.html === 'string') {
      const html = patchHtml(b.html)
      if (html !== b.html) {
        changed = true
        return { ...b, html }
      }
    }
    return block
  })
  if (changed) {
    await payload.updateGlobal({ slug: 'homePage', data: { layout: nextLayout } as never })
    console.log('[homePage] patched')
  }
}

async function run() {
  const payload = await getPayloadClient()
  const pages = await patchPages(payload)
  await patchHome(payload)
  await patchFooterGlobal(payload)
  console.log(`Done. Updated ${pages} page(s).`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
