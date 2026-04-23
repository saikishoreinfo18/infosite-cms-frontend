import { getPayloadClient } from './legacyMigrationUtils'

type NavItem = { label?: string; href?: string }

async function removeSitesPages() {
  const payload = await getPayloadClient()
  const pages = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })

  const sitePages = (pages.docs as Array<{ id: number | string; slug?: string }>).filter((p) =>
    (p.slug || '').startsWith('sites/'),
  )

  for (const page of sitePages) {
    await payload.delete({
      collection: 'pages',
      id: page.id as never,
    })
    console.log(`[cleanup] deleted page slug=${page.slug}`)
  }
  console.log(`[cleanup] deleted /sites/* pages: ${sitePages.length}`)
}

async function renameAboutPageAndLinks() {
  const payload = await getPayloadClient()

  const about = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'who-we-are' } } as never,
    limit: 1,
    depth: 0,
  })
  const doc = about.docs[0] as { id: number | string; slug?: string } | undefined
  if (doc) {
    await payload.update({
      collection: 'pages',
      id: doc.id as never,
      data: { slug: 'about-us' } as never,
    })
    console.log('[cleanup] renamed page slug who-we-are -> about-us')
  } else {
    console.log('[cleanup] page who-we-are not found (already renamed)')
  }

  const nav = (await payload.findGlobal({
    slug: 'navigation',
    depth: 0,
  })) as { items?: NavItem[]; headerCTA?: { href?: string } }

  const items = (nav.items || []).map((item) => ({
    ...item,
    href: item.href === '/who-we-are' ? '/about-us' : item.href,
  }))

  await payload.updateGlobal({
    slug: 'navigation',
    data: {
      ...nav,
      items,
    } as never,
  })
  console.log('[cleanup] updated navigation links /who-we-are -> /about-us')
}

async function run() {
  await removeSitesPages()
  await renameAboutPageAndLinks()
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[cleanup-sites-about] failed', error)
    process.exit(1)
  })
