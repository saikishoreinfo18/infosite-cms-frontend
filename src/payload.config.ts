import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { BlogAuthors } from './collections/BlogAuthors'
import { BlogPosts } from './collections/BlogPosts'
import { BlogTags } from './collections/BlogTags'
import { CaseStudies } from './collections/CaseStudies'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Whitepapers } from './collections/Whitepapers'
import { Users } from './collections/Users'
import { FooterGlobal } from './globals/Footer'
import { HomePageGlobal } from './globals/HomePage'
import { NavigationGlobal } from './globals/Navigation'
import { SiteSettingsGlobal } from './globals/SiteSettings'
import { lexicalFaqBlock } from './blocks/lexicalFaqBlock'
import { lexicalHtmlEmbedBlock } from './blocks/lexicalHtmlEmbedBlock'
import { publicAssetPath } from './lib/publicAssetPath'
import { getPublicServerURL } from './lib/publicServerUrl'
import { resolveLivePreviewURL } from './lib/resolveLivePreviewURL'
import { buildMediaPublicUrl, isS3StorageEnabled } from './lib/s3PublicUrl'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const useSQLite = (process.env.PAYLOAD_DATABASE || 'sqlite') === 'sqlite'
const sqliteUrl = process.env.DATABASE_URL || `file:${path.resolve(dirname, '../payload.db')}`

const plugins = isS3StorageEnabled()
  ? [
      s3Storage({
        enabled: true,
        collections: {
          media: {
            prefix: 'media',
            disablePayloadAccessControl: true,
            generateFileURL: ({ filename, prefix }) => {
              const url = buildMediaPublicUrl(filename, prefix || 'media')
              return url || filename
            },
          },
        },
        bucket: process.env.S3_BUCKET!,
        config: {
          region: process.env.S3_REGION,
          endpoint: process.env.S3_ENDPOINT || undefined,
          forcePathStyle: Boolean(process.env.S3_ENDPOINT),
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
          },
        },
      }),
    ]
  : []

const serverURL = getPublicServerURL()

export default buildConfig({
  serverURL,
  sharp,
  admin: {
    user: 'users',
    meta: {
      titleSuffix: '| Info Services',
      defaultOGImageType: 'off',
      description: 'Info Services content administration.',
      icons: [
        {
          rel: 'icon',
          type: 'image/x-icon',
          url: publicAssetPath('/legacy/images/logos/favicon.ico'),
        },
      ],
      openGraph: {
        siteName: 'Info Services',
        title: 'Info Services',
        description: 'Manage site content, navigation, and marketing pages.',
      },
    },
    components: {
      graphics: {
        Logo: '@/components/admin/AdminBrandingLogo#AdminBrandingLogo',
        Icon: '@/components/admin/AdminBrandingIcon#AdminBrandingIcon',
      },
      beforeDashboard: [
        '@/components/admin/ClearSiteCachePanel#ClearSiteCachePanel',
        '@/components/admin/BlogEditorAdminRedirect#BlogEditorAdminRedirect',
      ],
      afterNav: ['@/components/admin/BlogEditorAdminRedirect#BlogEditorAdminRedirect'],
    },
    importMap: {
      baseDir: path.resolve(dirname, 'app/(payload)'),
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1280, height: 900 },
      ],
      collections: ['pages', 'blogPosts', 'blogTags', 'blogAuthors', 'caseStudies', 'whitepapers'],
      globals: ['homePage', 'siteSettings', 'navigation', 'footer'],
      url: ({ collectionConfig, data, globalConfig }) =>
        resolveLivePreviewURL({ collectionConfig, data, globalConfig }),
    },
  },
  blocks: [lexicalHtmlEmbedBlock, lexicalFaqBlock],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures,
      BlocksFeature({ blocks: ['lexicalHtmlEmbed', 'lexicalFaq'] }),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || 'replace-me',
  collections: [Users, Media, Pages, BlogPosts, BlogTags, BlogAuthors, CaseStudies, Whitepapers],
  /** Home Page first in admin sidebar — primary marketing canvas */
  globals: [HomePageGlobal, SiteSettingsGlobal, NavigationGlobal, FooterGlobal],
  db: useSQLite
    ? sqliteAdapter({
        client: {
          url: sqliteUrl,
        },
        wal: true,
        push: false,
      })
    : postgresAdapter({
        pool: {
          connectionString: process.env.DATABASE_URL || '',
        },
        push: process.env.PAYLOAD_DB_PUSH === 'true',
      }),
  plugins,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
