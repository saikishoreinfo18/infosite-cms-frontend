import { getPayloadClient, upsertBySlug } from './legacyMigrationUtils'

type MissingPage = {
  slug: string
  title: string
  eyebrow: string
  subtitle: string
  body: string
}

const MISSING_PAGES: MissingPage[] = [
  {
    slug: 'partners',
    title: 'Partners',
    eyebrow: 'COMPANY',
    subtitle: 'Strategic alliances and ecosystem collaborations that accelerate enterprise outcomes.',
    body: 'This section is reserved for partner ecosystem highlights. Add logos, partnership tiers, and joint success stories through the CMS.',
  },
  {
    slug: 'newsrooms',
    title: 'Newsrooms',
    eyebrow: 'COMPANY',
    subtitle: 'Latest announcements, media mentions, and official company updates.',
    body: 'This section is reserved for newsroom updates. Add press releases, media kits, and external coverage links through the CMS.',
  },
]

async function run() {
  const payload = await getPayloadClient()

  for (const page of MISSING_PAGES) {
    await upsertBySlug(payload, 'pages', page.slug, {
      title: page.title,
      slug: page.slug,
      pageType: 'marketing',
      legacySourcePath: `/${page.slug}`,
      layout: [
        {
          blockType: 'hero',
          eyebrow: page.eyebrow,
          title: page.title,
          subtitle: page.subtitle,
          backgroundType: 'image',
          backgroundImageUrl: '/generic-banner.jpg',
        },
        {
          blockType: 'htmlEmbed',
          label: `${page.title} body`,
          html: `<section class="legacy-inner-section py-5"><div class="container"><div class="legacy-inner-panel"><div class="row"><div class="col-12"><p class="text-white-50 mb-0 legacy-inner-copy">${page.body}</p></div></div></div></div></section>`,
          fullBleed: true,
        },
      ],
      mainContent: null,
    })
    console.log(`[legacy:missing-nav] upserted /${page.slug}`)
  }
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:missing-nav] failed', error)
    process.exit(1)
  })

