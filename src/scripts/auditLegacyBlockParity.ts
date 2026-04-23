import fs from 'node:fs'
import path from 'node:path'

import { cleanText, ensureLegacyPath, getPayloadClient } from './legacyMigrationUtils'

type RouteMapping = { slug: string; folderPath: string }
type PageDoc = { slug?: string | null; layout?: Array<Record<string, unknown>> | null }
type ServiceData = {
  tabs?: string[]
  contents?: Array<{ id?: string; key?: string; title?: string; description?: string }>
}

const CAPABILITY_FOLDER_TO_SLUG: Record<string, string> = {
  AiMl: 'ai-and-ml-services',
  BussinessIntelligance: 'business-intelligence',
  CloudNative: 'cloud-native',
  CognitiveAI: 'cognitive-ai',
  CyberSecurity: 'cybersecurity',
  DataEngineering: 'data-engineering-analytics',
  EmbeddedSystem: 'embedded-system',
  GenerativeAI: 'generative-ai',
  MobilityServices: 'mobility-services',
  QualityEngineering: 'quality-engineering',
  Salesforce: 'salesforce',
  TechnicalWriting: 'technical-writing',
  XOps: 'xops',
}

const TECHNOLOGY_FOLDER_TO_SLUG: Record<string, string> = {
  Aws: 'aws',
  Azure: 'azure',
  Gcp: 'gcp',
  Salesforce: 'salesforce',
  Databricks: 'databricks',
}

const AWS_SERVICES: Array<{ slug: string; folder: string }> = [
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

const AWS_SDP: Array<{ slug: string; folder: string }> = [
  { slug: 'aws-apigateway', folder: 'AwsApiGateway' },
  { slug: 'aws-dynamodb', folder: 'AwsDynamodb' },
  { slug: 'aws-glue', folder: 'AwsGlue' },
  { slug: 'aws-lambda', folder: 'AwsLambda' },
  { slug: 'aws-opensearch', folder: 'AwsOpenSearch' },
  { slug: 'aws-rds', folder: 'AwsRds' },
]

const DETROIT_SUBPAGES: Array<{ slug: string; folder: string }> = [
  { slug: 'ai-and-ml-services', folder: 'AiMl' },
  { slug: 'azure-services', folder: 'Azure' },
  { slug: 'databricks-services', folder: 'Databricks' },
  { slug: 'gcp-services', folder: 'Gcp' },
]

function extractBalancedLiteral(source: string, startIndex: number): string {
  const open = source[startIndex]
  const close = open === '{' ? '}' : ']'
  let depth = 0
  let inSingle = false
  let inDouble = false
  let inTemplate = false
  let escaped = false

  for (let i = startIndex; i < source.length; i += 1) {
    const ch = source[i]
    if (escaped) {
      escaped = false
      continue
    }
    if (ch === '\\') {
      escaped = true
      continue
    }
    if (!inDouble && !inTemplate && ch === "'") {
      inSingle = !inSingle
      continue
    }
    if (!inSingle && !inTemplate && ch === '"') {
      inDouble = !inDouble
      continue
    }
    if (!inSingle && !inDouble && ch === '`') {
      inTemplate = !inTemplate
      continue
    }
    if (inSingle || inDouble || inTemplate) continue
    if (ch === open) depth += 1
    if (ch === close) {
      depth -= 1
      if (depth === 0) return source.slice(startIndex, i + 1)
    }
  }
  return ''
}

function extractConstLiteral(source: string, constName: string): string {
  const token = `const ${constName}`
  const start = source.indexOf(token)
  if (start < 0) return ''
  const eq = source.indexOf('=', start)
  if (eq < 0) return ''
  const litStart = source.slice(eq + 1).search(/[\[{]/)
  if (litStart < 0) return ''
  return extractBalancedLiteral(source, eq + 1 + litStart)
}

function evaluateLiteral<T>(literal: string): T | null {
  if (!literal) return null
  try {
    return Function(`"use strict"; return (${literal});`)() as T
  } catch {
    return null
  }
}

function readIfExists(filePath: string): string {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : ''
}

function getFilesByPattern(dir: string, pattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => pattern.test(name))
    .map((name) => path.join(dir, name))
}

function normalizeList(values: string[]): string[] {
  return values.map((v) => cleanText(v)).filter(Boolean)
}

function getLegacyFaqQuestions(folderPath: string): string[] {
  const source = readIfExists(path.join(folderPath, 'faqData.js'))
  if (!source) return []
  const exportNames = Array.from(source.matchAll(/export\s+const\s+([A-Za-z0-9_]+)\s*=/g)).map((m) => m[1])
  for (const name of exportNames) {
    const arr = evaluateLiteral<Array<{ question?: string }>>(extractConstLiteral(source, name))
    if (arr?.length) return normalizeList(arr.map((x) => x.question || ''))
  }
  return []
}

function getLegacyServiceTitles(folderPath: string): string[] {
  const candidates = getFilesByPattern(folderPath, /\.js$/i).filter((filePath) => {
    const lower = path.basename(filePath).toLowerCase()
    if (lower.includes('banner') || lower.includes('faq') || lower.includes('certificate') || lower.includes('case')) return false
    return lower.includes('service') || lower.endsWith('data.js')
  })
  for (const filePath of candidates) {
    const source = readIfExists(filePath)
    const exportNames = Array.from(source.matchAll(/export\s+const\s+([A-Za-z0-9_]+)\s*=/g)).map((m) => m[1])
    for (const name of exportNames) {
      const parsed = evaluateLiteral<ServiceData>(extractConstLiteral(source, name))
      if (!parsed) continue
      const titles = normalizeList(
        (parsed.contents || []).map((c, idx) => {
          const tab = (parsed.tabs || [])[idx] || c.key || c.id || ''
          return c.title || tab
        }),
      )
      if (titles.length) return titles
    }
  }
  return []
}

function getLegacyIndustryTitles(folderPath: string): string[] {
  const source = readIfExists(path.join(folderPath, 'Industries.jsx'))
  if (!source) return []
  const contents = evaluateLiteral<Array<{ title?: string }>>(extractConstLiteral(source, 'contents'))
  return contents?.length ? normalizeList(contents.map((x) => x.title || '')) : []
}

function getLegacyCaseTitles(folderPath: string): string[] {
  const caseFile = getFilesByPattern(folderPath, /CaseStudyData\.js$/i)[0]
  if (!caseFile) return []
  const source = readIfExists(caseFile)
  const cases = evaluateLiteral<Array<{ title?: string }>>(extractConstLiteral(source, 'caseStudies'))
  return cases?.length ? normalizeList(cases.slice(0, 6).map((x) => x.title || '')) : []
}

function getBlockHtml(layout: Array<Record<string, unknown>>, label: string): string {
  const block = layout.find((b) => String(b.label || '') === label || String(b.blockName || '') === label)
  return block && typeof block.html === 'string' ? block.html : ''
}

function getFirstBlockHtml(layout: Array<Record<string, unknown>>, labels: string[]): string {
  for (const label of labels) {
    const html = getBlockHtml(layout, label)
    if (html) return html
  }
  return ''
}

function getCurrentFaqQuestions(layout: Array<Record<string, unknown>>): string[] {
  const html = getFirstBlockHtml(layout, ['Legacy FAQ', 'FAQ'])
  if (!html) return []
  return normalizeList(Array.from(html.matchAll(/accordion-button[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
}

function getCurrentServiceTitles(layout: Array<Record<string, unknown>>): string[] {
  const html = getFirstBlockHtml(layout, ['Legacy services', 'Capability navigator'])
  if (!html) return []
  const legacyCards = normalizeList(Array.from(html.matchAll(/legacy-inner-card-title[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
  if (legacyCards.length) return legacyCards
  return normalizeList(Array.from(html.matchAll(/sd-pane-title[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
}

function getCurrentIndustryTitles(layout: Array<Record<string, unknown>>): string[] {
  const html = getFirstBlockHtml(layout, ['Legacy industries', 'Industry solutions'])
  if (!html) return []
  const legacyCards = normalizeList(Array.from(html.matchAll(/legacy-inner-card-title[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
  if (legacyCards.length) return legacyCards
  return normalizeList(Array.from(html.matchAll(/sd-industry-title[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
}

function getCurrentCaseTitles(layout: Array<Record<string, unknown>>): string[] {
  const html = getFirstBlockHtml(layout, ['Legacy case studies', 'Case studies'])
  if (!html) return []
  const legacyCards = normalizeList(Array.from(html.matchAll(/legacy-inner-card-title[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
  if (legacyCards.length) return legacyCards
  return normalizeList(Array.from(html.matchAll(/sd-case-title[^>]*>([^<]+)</g)).map((m) => m[1] || ''))
}

function buildRouteMappings(): RouteMapping[] {
  const routes: RouteMapping[] = []
  Object.entries(CAPABILITY_FOLDER_TO_SLUG).forEach(([folder, slug]) => {
    routes.push({ slug: `capability/${slug}`, folderPath: ensureLegacyPath('src', 'components', 'Capabilities', folder) })
  })
  Object.entries(TECHNOLOGY_FOLDER_TO_SLUG).forEach(([folder, slug]) => {
    routes.push({ slug: `technology/${slug}`, folderPath: ensureLegacyPath('src', 'components', 'Technologies', folder) })
  })
  AWS_SERVICES.forEach((item) => {
    routes.push({
      slug: `aws/services/${item.slug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Technologies', 'Aws', 'Services', item.folder),
    })
  })
  AWS_SDP.forEach((item) => {
    routes.push({
      slug: `aws/sdp/${item.slug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Technologies', 'Aws', 'SdpOfferings', item.folder),
    })
  })
  routes.push({ slug: 'us/detroit', folderPath: ensureLegacyPath('src', 'components', 'Detroit') })
  routes.push({ slug: 'in/chennai', folderPath: ensureLegacyPath('src', 'components', 'Chennai') })
  DETROIT_SUBPAGES.forEach((item) => {
    routes.push({ slug: `us/detroit/${item.slug}`, folderPath: ensureLegacyPath('src', 'components', 'Detroit', item.folder) })
  })
  return routes
}

function diff(legacy: string[], current: string[]) {
  const legacySet = new Set(legacy)
  const currentSet = new Set(current)
  const missing = legacy.filter((x) => !currentSet.has(x))
  const extra = current.filter((x) => !legacySet.has(x))
  return { missing, extra }
}

async function run() {
  const payload = await getPayloadClient()
  const pageRes = await payload.find({ collection: 'pages', limit: 1000, depth: 0 })
  const pageMap = new Map<string, PageDoc>()
  ;(pageRes.docs as unknown as PageDoc[]).forEach((doc) => {
    if (doc.slug) pageMap.set(doc.slug, doc)
  })

  let checked = 0
  let mismatches = 0
  const mappings = buildRouteMappings()
  for (const mapping of mappings) {
    const page = pageMap.get(mapping.slug)
    if (!page || !Array.isArray(page.layout)) continue
    checked += 1

    const legacyFaq = getLegacyFaqQuestions(mapping.folderPath)
    const legacyServices = getLegacyServiceTitles(mapping.folderPath)
    const legacyIndustries = getLegacyIndustryTitles(mapping.folderPath)
    const legacyCases = getLegacyCaseTitles(mapping.folderPath)

    const currentFaq = getCurrentFaqQuestions(page.layout)
    const currentServices = getCurrentServiceTitles(page.layout)
    const currentIndustries = getCurrentIndustryTitles(page.layout)
    const currentCases = getCurrentCaseTitles(page.layout)

    const out: string[] = []
    if (legacyFaq.length) {
      const d = diff(legacyFaq, currentFaq)
      if (d.missing.length || d.extra.length) out.push(`faq missing=${d.missing.length} extra=${d.extra.length}`)
    }
    if (legacyServices.length) {
      const d = diff(legacyServices, currentServices)
      if (d.missing.length || d.extra.length) {
        out.push(
          `services missing=${d.missing.length} extra=${d.extra.length} ` +
            `(missing: ${d.missing.slice(0, 2).join(' || ') || '-'} | extra: ${d.extra.slice(0, 2).join(' || ') || '-'})`,
        )
      }
    }
    if (legacyIndustries.length) {
      const d = diff(legacyIndustries, currentIndustries)
      if (d.missing.length || d.extra.length) out.push(`industries missing=${d.missing.length} extra=${d.extra.length}`)
    }
    if (legacyCases.length) {
      const d = diff(legacyCases, currentCases)
      if (d.missing.length || d.extra.length) out.push(`cases missing=${d.missing.length} extra=${d.extra.length}`)
    }

    if (out.length) {
      mismatches += 1
      console.log(`[parity] ${mapping.slug}: ${out.join(' | ')}`)
    }
  }

  console.log(`[parity] checked=${checked} mismatches=${mismatches}`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[parity] failed', error)
    process.exit(1)
  })
