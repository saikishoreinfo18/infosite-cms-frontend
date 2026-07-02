import type { Block, Field } from 'payload'

import { HtmlEmbedBlock } from './blocks'

const imageWithLegacyUrl: Field[] = [
  { name: 'image', type: 'upload', relationTo: 'media' },
  {
    name: 'imageUrl',
    type: 'text',
    admin: { description: 'Legacy public path when no media upload is set (e.g. /figma-images/...).' },
  },
]

const contentSourceField: Field = {
  name: 'contentSource',
  type: 'select',
  defaultValue: 'auto',
  options: [
    { label: 'Auto (latest from CMS)', value: 'auto' },
    { label: 'Manual', value: 'manual' },
  ],
  admin: { description: 'Auto fills cards from published case studies, blogs, and whitepapers at render time.' },
}

const ipPointFields: Field[] = [{ name: 'point', type: 'text', required: true }]

const impactCardFields: Field[] = [
  { name: 'tag', type: 'text' },
  { name: 'metric', type: 'text' },
  {
    name: 'metricIcon',
    dbName: 'm_icon',
    type: 'select',
    defaultValue: 'bi-graph-down-arrow',
    options: [
      { label: 'Graph down', value: 'bi-graph-down-arrow' },
      { label: 'Graph up', value: 'bi-graph-up-arrow' },
      { label: 'Lightning', value: 'bi-lightning-fill' },
    ],
  },
  { name: 'title', type: 'text' },
  { name: 'excerpt', type: 'textarea' },
  { name: 'href', type: 'text' },
  ...imageWithLegacyUrl,
]

export const HomeHeroBlock: Block = {
  slug: 'homeHero',
  dbName: 'hero',
  labels: { singular: 'Home hero', plural: 'Home heroes' },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Engineering Intelligent Products, Solutions & Business Outcomes with',
    },
    {
      name: 'titleAccent',
      type: 'text',
      defaultValue: 'AI, Cloud & Enterprise Platforms',
      admin: { description: 'Gradient accent line (hero-title-accent).' },
    },
    {
      name: 'backgroundVideo',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
    },
    {
      name: 'backgroundVideoUrl',
      type: 'text',
      defaultValue: '/legacy/images/media/Banner1.mp4',
    },
    {
      name: 'trustedByEyebrow',
      type: 'text',
      defaultValue: 'Trusted by',
    },
    {
      name: 'logos',
      type: 'array',
      labels: { singular: 'Logo', plural: 'Logos' },
      fields: [...imageWithLegacyUrl, { name: 'alt', type: 'text', required: true }],
    },
  ],
}

export const HomeAiSearchBlock: Block = {
  slug: 'homeAiSearch',
  dbName: 'ai_search',
  labels: { singular: 'Home AI search strip', plural: 'Home AI search strips' },
  fields: [
    {
      name: 'heading',
      type: 'textarea',
      defaultValue: 'Have tech questions?\nOur AI answer engine can help',
      admin: { description: 'Line breaks become <br> in the heading.' },
    },
    {
      name: 'placeholder',
      type: 'text',
      defaultValue: 'Please ask a question or initiate a search',
    },
  ],
}

export const HomeUniqueIpBlock: Block = {
  slug: 'homeUniqueIp',
  dbName: 'unique_ip',
  labels: { singular: 'Unique IP & Accelerators', plural: 'Unique IP sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Unique IP & Accelerators' },
    {
      name: 'lead',
      type: 'textarea',
      defaultValue: 'Driving business transformation with deeper insights and faster time-to-market.',
    },
    {
      name: 'accelerators',
      dbName: 'accels',
      type: 'array',
      labels: { singular: 'Accelerator', plural: 'Accelerators' },
      fields: [
        {
          name: 'key',
          type: 'text',
          required: true,
          admin: { description: 'Panel id, e.g. clairai → ip-panel-clairai' },
        },
        { name: 'label', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'externalHref', type: 'text' },
        {
          name: 'mainImage',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Main card background image.' },
        },
        { name: 'mainImageUrl', type: 'text' },
        { name: 'sideImage', type: 'upload', relationTo: 'media' },
        { name: 'sideImageUrl', type: 'text' },
        {
          name: 'logoImage',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Optional brand logo overlay (e.g. ClairAI SVG).' },
        },
        { name: 'logoImageUrl', type: 'text' },
        { name: 'videoUrl', type: 'text' },
        {
          name: 'panelShell',
          type: 'select',
          defaultValue: 'soft',
          options: [
            { label: 'Soft shell', value: 'soft' },
            { label: 'Standard shell', value: 'standard' },
          ],
        },
        {
          name: 'brandTitle',
          type: 'text',
          admin: { description: 'Optional text brand title when no logo (e.g. AdContext).' },
        },
        {
          name: 'brandBadge',
          type: 'text',
          admin: { description: 'Optional badge next to brand title (e.g. IQ).' },
        },
        { name: 'challenges', dbName: 'chal', type: 'array', fields: ipPointFields },
        { name: 'capabilities', dbName: 'caps', type: 'array', fields: ipPointFields },
      ],
    },
  ],
}

export const HomeImpactResourcesBlock: Block = {
  slug: 'homeImpactResources',
  dbName: 'impact_res',
  labels: { singular: 'Home impact & resources', plural: 'Home impact sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'RESOURCES' },
    { name: 'title', type: 'text', defaultValue: 'Impact That Matters' },
    contentSourceField,
    {
      name: 'featuredCard',
      type: 'group',
      fields: impactCardFields,
      admin: { condition: (_d, s) => s?.contentSource === 'manual' },
    },
    {
      name: 'blogCard',
      type: 'group',
      fields: impactCardFields,
      admin: { condition: (_d, s) => s?.contentSource === 'manual' },
    },
    {
      name: 'useCaseCard',
      type: 'group',
      fields: impactCardFields,
      admin: { condition: (_d, s) => s?.contentSource === 'manual' },
    },
    {
      name: 'whitepaperCard',
      type: 'group',
      fields: impactCardFields,
      admin: { condition: (_d, s) => s?.contentSource === 'manual' },
    },
  ],
}

export const HomePartnerShowcaseBlock: Block = {
  slug: 'homePartnerShowcase',
  dbName: 'partners',
  labels: { singular: 'Home partners', plural: 'Home partner sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Partners' },
    {
      name: 'lead',
      type: 'textarea',
      defaultValue:
        'We collaborate with leading technology providers to deliver secure, scalable solutions tailored to your business needs.',
    },
    { name: 'ctaLabel', type: 'text', defaultValue: 'Explore Partnerships' },
    { name: 'ctaHref', type: 'text', defaultValue: '/technology' },
    {
      name: 'logos',
      type: 'array',
      fields: [...imageWithLegacyUrl, { name: 'alt', type: 'text', required: true }],
    },
  ],
}

export const HomeIndustriesShowcaseBlock: Block = {
  slug: 'homeIndustriesShowcase',
  dbName: 'industries',
  labels: { singular: 'Home industries', plural: 'Home industry sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Industries' },
    {
      name: 'lead',
      type: 'textarea',
      defaultValue:
        'Delivering AI-driven solutions across industries to optimize operations, reduce risks, and unlock real-time decision intelligence.',
    },
    {
      name: 'industries',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'icon', type: 'upload', relationTo: 'media', admin: { description: 'Industry icon image.' } },
        { name: 'iconUrl', type: 'text' },
      ],
    },
  ],
}

export const HomeInsightsStripBlock: Block = {
  slug: 'homeInsightsStrip',
  dbName: 'insights',
  labels: { singular: 'Home insights strip', plural: 'Home insights sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'INSIGHTS & RESOURCES' },
    { name: 'title', type: 'text', defaultValue: 'Latest Insights & Resources' },
    {
      name: 'lead',
      type: 'textarea',
      defaultValue: 'Explore our expert insights on AI, Cloud, and Digital Transformation',
    },
    contentSourceField,
    {
      name: 'featured',
      type: 'group',
      fields: [
        { name: 'badge', type: 'text', defaultValue: 'Whitepaper' },
        { name: 'title', type: 'text' },
        { name: 'excerpt', type: 'textarea' },
        { name: 'href', type: 'text' },
        { name: 'ctaLabel', type: 'text', defaultValue: 'Download Now' },
        ...imageWithLegacyUrl,
      ],
      admin: { condition: (_d, s) => s?.contentSource === 'manual' },
    },
    {
      name: 'sideCards',
      type: 'array',
      maxRows: 2,
      fields: [
        { name: 'badge', type: 'text', defaultValue: 'Blog' },
        { name: 'title', type: 'text' },
        { name: 'excerpt', type: 'textarea' },
        { name: 'href', type: 'text' },
        { name: 'ctaLabel', type: 'text', defaultValue: 'Keep Reading →' },
      ],
      admin: { condition: (_d, s) => s?.contentSource === 'manual' },
    },
  ],
}

export const HomeTestimonialsBlock: Block = {
  slug: 'homeTestimonials',
  dbName: 'testimonials',
  labels: { singular: 'Home testimonials', plural: 'Home testimonial sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'TESTIMONIALS' },
    { name: 'title', type: 'text', defaultValue: 'Hear it from our Clients' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'quoteTitle', type: 'text', required: true },
        { name: 'quote', type: 'textarea', required: true },
        { name: 'author', type: 'text', required: true },
        { name: 'avatar', type: 'upload', relationTo: 'media', admin: { description: 'Client logo / avatar.' } },
        { name: 'avatarUrl', type: 'text' },
      ],
    },
  ],
}

export const HomeJoinTeamBlock: Block = {
  slug: 'homeJoinTeam',
  dbName: 'join_team',
  labels: { singular: 'Home join team', plural: 'Home join team sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'JOIN OUR TEAM' },
    { name: 'title', type: 'text', defaultValue: 'Build the' },
    { name: 'titleHighlight', type: 'text', defaultValue: 'Future' },
    {
      name: 'body',
      type: 'textarea',
      defaultValue:
        'Join a team of innovators, builders, and problem-solvers transforming businesses with AI, Cloud, and cutting-edge technology.',
    },
    { name: 'ctaLabel', type: 'text', defaultValue: 'Get Started' },
    { name: 'ctaHref', type: 'text', defaultValue: '/careers' },
    {
      name: 'stats',
      type: 'array',
      fields: [
        { name: 'icon', type: 'upload', relationTo: 'media', admin: { description: 'Stat icon image.' } },
        { name: 'iconUrl', type: 'text' },
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        { name: 'alt', type: 'text' },
      ],
    },
  ],
}

/** Structured home blocks — enable in layout after DB tables exist (see pages:migrate-home-structured). */
export const homeStructuredBlocks = [
  HomeHeroBlock,
  HomeAiSearchBlock,
  HomeUniqueIpBlock,
  HomeImpactResourcesBlock,
  HomePartnerShowcaseBlock,
  HomeIndustriesShowcaseBlock,
  HomeInsightsStripBlock,
  HomeTestimonialsBlock,
  HomeJoinTeamBlock,
]

/**
 * Blocks on the Home Page global.
 * Structured blocks are gated until their Postgres tables exist; otherwise Payload cannot load the global.
 */
export const homeLayoutBlocks =
  process.env.PAYLOAD_HOME_STRUCTURED_BLOCKS === 'true'
    ? [...homeStructuredBlocks, HtmlEmbedBlock]
    : [HtmlEmbedBlock]
