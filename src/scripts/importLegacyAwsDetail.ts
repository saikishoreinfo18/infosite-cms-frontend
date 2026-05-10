import { buildLexicalFromHtml, cleanText, ensureLegacyPath, getPayloadClient, readText, upsertBySlug } from './legacyMigrationUtils'

function stripJsxToText(source: string): string {
  return cleanText(
    source
      .replace(/import[\s\S]*?from\s+['"][^'"]+['"];?/g, ' ')
      .replace(/export\s+default[\s\S]*/g, ' ')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
}

async function upsertAwsRoute(
  pageSlug: string,
  legacyPath: string,
  sourceFile: string,
  eyebrow: string,
  fallbackTitle: string,
) {
  const payload = await getPayloadClient()
  const source = readText(sourceFile)
  const heading = cleanText(source.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || fallbackTitle)
  const body = stripJsxToText(source).slice(0, 2800)
  const html = `<p>${body}</p>`

  await upsertBySlug(payload, 'pages', pageSlug, {
    title: heading || fallbackTitle,
    slug: pageSlug,
    pageType: 'partner',
    legacySourcePath: legacyPath,
    layout: [
      {
        blockType: 'hero',
        eyebrow,
        title: heading || fallbackTitle,
        subtitle: `Migrated from legacy route ${legacyPath}.`,
        backgroundType: 'image',
        backgroundImageUrl: '/generic-banner.jpg',
      },
      {
        blockType: 'htmlEmbed',
        label: `Legacy content ${legacyPath}`,
        html,
        fullBleed: false,
      },
    ],
    mainContent: buildLexicalFromHtml(html, `Legacy AWS detail — ${legacyPath}`),
  })

  console.log(`[legacy:aws] upserted ${pageSlug} (${legacyPath})`)
}

async function run() {
  const services: Array<{ slug: string; folder: string }> = [
    { slug: 'data-lake-implementation', folder: 'DataLakeImplementation' },
    { slug: 'application-modernization', folder: 'ApplicationModernization' },
    { slug: 'centralized-logging-metrics', folder: 'CentralizedLoggingMetrics' },
    { slug: 'data-analytics', folder: 'DataAnalyticsSupport' },
    { slug: 'database-migration', folder: 'DataMigration' },
    { slug: 'devops', folder: 'DevOps' },
    { slug: 'etl-modernization', folder: 'Etlmodernization' },
    { slug: 'genai', folder: 'Genai' },
    { slug: 'real-time-data-streaming', folder: 'RealTimeDataStreaming' },
    { slug: 'real-time-iot-analytics', folder: 'RealtimeIoTAnalytics' },
  ]

  const sdps: Array<{ slug: string; folder: string }> = [
    { slug: 'aws-apigateway', folder: 'AwsApiGateway' },
    { slug: 'aws-dynamodb', folder: 'AwsDynamodb' },
    { slug: 'aws-glue', folder: 'AwsGlue' },
    { slug: 'aws-lambda', folder: 'AwsLambda' },
    { slug: 'aws-opensearch', folder: 'AwsOpenSearch' },
    { slug: 'aws-rds', folder: 'AwsRds' },
  ]

  for (const item of services) {
    const sourceFile = ensureLegacyPath(
      'src',
      'components',
      'Technologies',
      'Aws',
      'Services',
      item.folder,
      'Index.jsx',
    )
    await upsertAwsRoute(
      `aws/services/${item.slug}`,
      `/aws/services/${item.slug}`,
      sourceFile,
      'AWS SERVICES',
      item.slug.replace(/-/g, ' '),
    )
  }

  for (const item of sdps) {
    const sourceFile = ensureLegacyPath(
      'src',
      'components',
      'Technologies',
      'Aws',
      'SdpOfferings',
      item.folder,
      'Index.jsx',
    )
    await upsertAwsRoute(
      `aws/sdp/${item.slug}`,
      `/aws/sdp/${item.slug}`,
      sourceFile,
      'AWS SDP',
      item.slug.replace(/-/g, ' '),
    )
  }

  console.log('[legacy:aws] migration complete.')
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:aws] failed', error)
    process.exit(1)
  })
