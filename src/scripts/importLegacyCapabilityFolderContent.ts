import fs from 'node:fs'
import path from 'node:path'

import { cleanText, ensureLegacyPath, getPayloadClient } from './legacyMigrationUtils'

type LayoutBlock = Record<string, unknown>
type PageDoc = {
  id: number | string
  slug?: string | null
  title?: string | null
  pageType?: string | null
  legacySourcePath?: string | null
  layout?: LayoutBlock[] | null
}
type ServiceData = {
  heading?: string
  tabs?: string[]
  contents?: Array<{ id?: string; key?: string; title?: string; description?: string; link?: string }>
}
type ServiceItem = { short: string; title: string; description: string; link?: string }
type RouteMapping = {
  slug: string
  folderPath: string
  eyebrow: string
  legacyPath: string
  pageType?: string
}

const CAPABILITY_FOLDER_TO_SLUG: Record<string, string> = {
  AiMl: 'ai-and-ml-services',
  BussinessIntelligance: 'business-intelligence',
  CloudMigration: 'cloud-migration-services',
  CloudNative: 'cloud-native',
  CognitiveAI: 'cognitive-ai',
  CyberSecurity: 'cybersecurity',
  DataEngineering: 'data-engineering-analytics',
  EmbeddedSystem: 'embedded-system',
  Gcc: 'gcc',
  GenerativeAI: 'generative-ai',
  ManagedServiceProviders: 'managed-service-providers',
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
  Servicenow: 'servicenow',
  SAP: 'sap',
  Snowflake: 'snowflake',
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

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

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
  throw new Error('Unterminated literal')
}

function extractConstLiteral(source: string, constName: string): string {
  const token = `const ${constName}`
  const start = source.indexOf(token)
  if (start === -1) throw new Error(`Missing const ${constName}`)
  const eq = source.indexOf('=', start)
  if (eq === -1) throw new Error(`Missing "=" for const ${constName}`)
  const litStart = source.slice(eq + 1).search(/[\[{]/)
  if (litStart === -1) throw new Error(`Missing literal for const ${constName}`)
  const index = eq + 1 + litStart
  return extractBalancedLiteral(source, index)
}

function evaluateLiteral<T>(literal: string): T {
  return Function(`"use strict"; return (${literal});`)() as T
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

function getFilesByPattern(dir: string, pattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => pattern.test(name))
    .map((name) => path.join(dir, name))
}

function readIfExists(filePath: string): string {
  if (!fs.existsSync(filePath)) return ''
  return fs.readFileSync(filePath, 'utf8')
}

function stripJsxToText(source: string): string {
  return cleanText(
    source
      .replace(/import[\s\S]*?from\s+['"][^'"]+['"];?/g, ' ')
      .replace(/export\s+default[\s\S]*/g, ' ')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
}

function extractTitleFromIndex(dir: string): string {
  const filePath = path.join(dir, 'index.jsx')
  const source = readIfExists(filePath) || readIfExists(path.join(dir, 'Index.jsx'))
  if (!source) return ''
  const h1 = cleanText(source.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '')
  if (h1) return h1
  const heading = cleanText(source.match(/heading\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  return heading
}

function extractBannerInfo(dir: string): {
  heading: string
  description: string
  beforeText: string
  afterText: string
  logoSrc: string
} {
  const source = readIfExists(path.join(dir, 'bannerData.js'))
  if (!source) return { heading: '', description: '', beforeText: '', afterText: '', logoSrc: '' }
  const directHeading = cleanText(source.match(/heading\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  const before = cleanText(source.match(/beforeText\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  const after = cleanText(source.match(/afterText\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  const logoSrc = cleanText(source.match(/logoSrc\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  const heading = directHeading || cleanText(`${before} ${after}`.trim())
  const description = cleanText(source.match(/description\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  return { heading, description, beforeText: before, afterText: after, logoSrc }
}

function extractServiceData(dir: string): ServiceData | null {
  const candidates = getFilesByPattern(dir, /\.js$/i).filter((filePath) => {
    const lower = path.basename(filePath).toLowerCase()
    if (lower.includes('banner') || lower.includes('faq') || lower.includes('certificate') || lower.includes('case')) return false
    return lower.includes('service') || lower.endsWith('data.js')
  })
  for (const filePath of candidates) {
    const source = readIfExists(filePath)
    if (!source) continue
    const exportNames = Array.from(source.matchAll(/export\s+const\s+([A-Za-z0-9_]+)\s*=/g)).map((m) => m[1])
    for (const name of exportNames) {
      const objectLiteral = safe(() => extractConstLiteral(source, name), '')
      if (!objectLiteral.startsWith('{')) continue
      const parsed = safe(() => evaluateLiteral<ServiceData>(objectLiteral), null)
      if (!parsed) continue
      if (Array.isArray(parsed.tabs) || Array.isArray(parsed.contents)) return parsed
    }
  }
  return null
}

function toServiceItems(data: ServiceData | null): ServiceItem[] {
  if (!data) return []
  const tabs = Array.isArray(data.tabs) ? data.tabs : []
  const contents = Array.isArray(data.contents) ? data.contents : []
  return contents
    .map((entry, idx) => {
      const tab = cleanText(tabs[idx] || '')
      const title = cleanText(entry.title || tab || entry.key || entry.id || '')
      const description = cleanText(entry.description || '')
      const short = cleanText(tab || title).replace(/^\d+\.\s*/, '')
      const link = cleanText(typeof entry.link === 'string' ? entry.link : '')
      return {
        short: short || `Service ${idx + 1}`,
        title: title || short || `Service ${idx + 1}`,
        description,
        link: link || undefined,
      }
    })
    .filter((item) => item.title.length > 0)
}

function extractFaqItems(dir: string): Array<{ question?: string; answer?: string }> {
  const source = readIfExists(path.join(dir, 'faqData.js'))
  if (!source) return []
  const exportNames = Array.from(source.matchAll(/export\s+const\s+([A-Za-z0-9_]+)\s*=/g)).map((m) => m[1])
  for (const name of exportNames) {
    const literal = safe(() => extractConstLiteral(source, name), '')
    if (!literal.startsWith('[')) continue
    const parsed = safe(() => evaluateLiteral<Array<{ question?: string; answer?: string }>>(literal), [])
    if (parsed.length && parsed.some((item) => item.question || item.answer)) return parsed
  }
  return []
}

function extractCaseStudies(dir: string): Array<{ title?: string; description?: string; link?: string; path?: string }> {
  const filePath = getFilesByPattern(dir, /CaseStudyData\.js$/i)[0]
  if (!filePath) return []
  const source = readIfExists(filePath)
  if (!source) return []
  const literal = safe(() => extractConstLiteral(source, 'caseStudies'), '')
  if (!literal.startsWith('[')) return []
  return safe(
    () => evaluateLiteral<Array<{ title?: string; description?: string; link?: string; path?: string }>>(literal),
    [],
  )
}

function extractCertificateInfo(dir: string): { heading: string; paragraph: string; imagePath: string } {
  const source = readIfExists(path.join(dir, 'certificate.js'))
  if (!source) return { heading: '', paragraph: '', imagePath: '' }
  const heading = cleanText(source.match(/mainheading\s*:\s*["'`]([\s\S]*?)["'`]\s*,/i)?.[1] || '')
  const paragraph = cleanText(source.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '')
  const imagePath = cleanText(source.match(/images\s*:\s*\[\s*["'`]([^"'`]+)["'`]/i)?.[1] || '')
  return { heading, paragraph, imagePath }
}

function extractIndustriesInfo(dir: string): {
  heading: string
  tabs: string[]
  contents: Array<{ id?: string; title?: string; description?: string }>
} {
  const filePath = path.join(dir, 'Industries.jsx')
  if (!fs.existsSync(filePath)) return { heading: '', tabs: [], contents: [] }
  const source = readIfExists(filePath)
  if (!source) return { heading: '', tabs: [], contents: [] }
  const heading = cleanText(source.match(/const\s+heading\s*=\s*["'`]([\s\S]*?)["'`]\s*;/)?.[1] || '')
  const tabs = safe(() => evaluateLiteral<string[]>(extractConstLiteral(source, 'tabs')), [])
  const contents = safe(
    () => evaluateLiteral<Array<{ id?: string; title?: string; description?: string }>>(extractConstLiteral(source, 'contents')),
    [],
  )
  return { heading, tabs, contents }
}

function buildLayoutFromFolder(opts: {
  folderPath: string
  hero: LayoutBlock
  fallbackTitle: string
}): LayoutBlock[] {
  const { folderPath, hero, fallbackTitle } = opts
  const blocks: LayoutBlock[] = [hero]

  const banner = extractBannerInfo(folderPath)
  if (banner.description) {
    blocks.push(
      htmlBlock(
        'Legacy banner summary',
        `<section class="legacy-inner-section legacy-inner-intro py-4"><div class="container"><div class="row"><div class="col-12"><p class="text-white-50 mb-0 legacy-inner-lead">${escapeHtml(
          banner.description,
        )}</p></div></div></div></section>`,
      ),
    )
  }

  const certificate = extractCertificateInfo(folderPath)
  if (certificate.heading || certificate.paragraph || certificate.imagePath) {
    blocks.push(
      htmlBlock(
        'Legacy certificates',
        `<section class="legacy-inner-section py-5"><div class="container"><div class="legacy-inner-panel legacy-inner-panel--cert"><div class="row g-4 align-items-center"><div class="col-12 col-lg-8"><h2 class="h3 text-white legacy-inner-title">${escapeHtml(
          certificate.heading || 'Certifications',
        )}</h2>${certificate.paragraph ? `<p class="text-white-50 mb-0 legacy-inner-copy">${escapeHtml(certificate.paragraph)}</p>` : ''}</div><div class="col-12 col-lg-4 text-lg-end">${
          certificate.imagePath
            ? `<img src="${escapeHtml(
                certificate.imagePath,
              )}" alt="Certificate" class="img-fluid rounded border border-secondary-subtle" loading="lazy" />`
            : ''
        }</div></div></div></div></section>`,
      ),
    )
  }

  const services = extractServiceData(folderPath)
  if (services && (services.tabs?.length || services.contents?.length)) {
    const rows = (services.contents || [])
      .map((entry, idx) => {
        const tab = cleanText((services.tabs || [])[idx] || entry.key || entry.id || '')
        const title = cleanText(entry.title || tab)
        const description = cleanText(entry.description || '')
        return `<div class="col-12 col-md-6 col-xl-4 d-flex"><article class="card bg-dark text-white border-secondary-subtle h-100 w-100"><div class="card-body">${
          tab ? `<p class="text-primary text-uppercase small fw-semibold mb-2 legacy-inner-kicker">${escapeHtml(tab)}</p>` : ''
        }${title ? `<h3 class="h6 fw-semibold mb-2 legacy-inner-card-title">${escapeHtml(title)}</h3>` : ''}${
          description ? `<p class="text-white-50 mb-0 legacy-inner-copy">${escapeHtml(description)}</p>` : ''
        }</div></article></div>`
      })
      .join('\n')
    if (rows) {
      blocks.push(
        htmlBlock(
          'Legacy services',
          `<section class="legacy-inner-section py-5"><div class="container"><div class="row mb-4"><div class="col-12"><h2 class="h3 text-white mb-0 legacy-inner-title">${escapeHtml(
            cleanText(services.heading || 'What We Offer'),
          )}</h2></div></div><div class="row g-4">${rows}</div></div></section>`,
        ),
      )
    }
  }

  const industries = extractIndustriesInfo(folderPath)
  if (industries.contents.length) {
    const chips = industries.tabs
      .map((tab) => `<span class="badge rounded-pill text-bg-dark border border-secondary-subtle">${escapeHtml(cleanText(tab))}</span>`)
      .join(' ')
    const rows = industries.contents
      .map(
        (item) => `<div class="col-12 col-lg-6 d-flex"><article class="card bg-dark text-white border-secondary-subtle h-100 w-100"><div class="card-body"><p class="text-primary small text-uppercase fw-semibold legacy-inner-kicker">${escapeHtml(
          cleanText(item.id || 'Industry'),
        )}</p><h3 class="h6 fw-semibold legacy-inner-card-title">${escapeHtml(cleanText(item.title || ''))}</h3><p class="text-white-50 mb-0 legacy-inner-copy">${escapeHtml(
          cleanText(item.description || ''),
        )}</p></div></article></div>`,
      )
      .join('\n')
    blocks.push(
      htmlBlock(
        'Legacy industries',
        `<section class="legacy-inner-section py-5"><div class="container"><div class="row mb-4"><div class="col-12"><h2 class="h3 text-white mb-2 legacy-inner-title">${escapeHtml(
          cleanText(industries.heading || `${fallbackTitle} industries`),
        )}</h2>${chips ? `<div class="d-flex flex-wrap gap-2">${chips}</div>` : ''}</div></div><div class="row g-4">${rows}</div></div></section>`,
      ),
    )
  }

  const faqItems = extractFaqItems(folderPath)
  if (faqItems.length) {
    const accordionId = `legacy-faq-${fallbackTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    const items = faqItems
      .map(
        (entry, idx) => `<div class="accordion-item bg-transparent border border-secondary-subtle legacy-inner-accordion-item"><h3 class="accordion-header" id="${accordionId}-heading-${idx}"><button class="accordion-button collapsed bg-transparent text-white legacy-inner-accordion-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${accordionId}-collapse-${idx}" aria-expanded="false" aria-controls="${accordionId}-collapse-${idx}">${escapeHtml(
          cleanText(entry.question || ''),
        )}</button></h3><div id="${accordionId}-collapse-${idx}" class="accordion-collapse collapse" aria-labelledby="${accordionId}-heading-${idx}" data-bs-parent="#${accordionId}"><div class="accordion-body text-white-50 legacy-inner-copy">${escapeHtml(
          cleanText(entry.answer || ''),
        )}</div></div></div>`,
      )
      .join('\n')
    blocks.push(
      htmlBlock(
        'Legacy FAQ',
        `<section class="legacy-inner-section py-5"><div class="container"><div class="row mb-4"><div class="col-12"><h2 class="h3 text-white mb-0 legacy-inner-title">Frequently Asked Questions</h2></div></div><div class="accordion legacy-inner-accordion" id="${accordionId}">${items}</div></div></section>`,
      ),
    )
  }

  const caseStudies = extractCaseStudies(folderPath)
  if (caseStudies.length) {
    const cards = caseStudies
      .slice(0, 6)
      .map((item) => {
        const title = cleanText(typeof item.title === 'string' ? item.title : String(item.title ?? ''))
        const description = cleanText(typeof item.description === 'string' ? item.description : String(item.description ?? ''))
        const href = cleanText(typeof (item.link || item.path) === 'string' ? (item.link || item.path) : '/case-studies')
        return `<div class="col-12 col-lg-6 d-flex"><article class="card bg-dark text-white border-secondary-subtle h-100 w-100 position-relative"><div class="card-body"><h3 class="h6 fw-semibold legacy-inner-card-title">${escapeHtml(
          title || 'Case Study',
        )}</h3>${description ? `<p class="text-white-50 mb-3 legacy-inner-copy">${escapeHtml(description)}</p>` : ''}<a href="${escapeHtml(
          href,
        )}" class="stretched-link text-decoration-none text-primary fw-semibold">Read more</a></div></article></div>`
      })
      .join('\n')
    blocks.push(
      htmlBlock(
        'Legacy case studies',
        `<section class="legacy-inner-section py-5"><div class="container"><div class="row mb-4"><div class="col-12"><h2 class="h3 text-white mb-0 legacy-inner-title">Case Studies</h2></div></div><div class="row g-4">${cards}</div></div></section>`,
      ),
    )
  }

  if (blocks.length === 1) {
    const indexSource = readIfExists(path.join(folderPath, 'index.jsx')) || readIfExists(path.join(folderPath, 'Index.jsx'))
    const body = stripJsxToText(indexSource).slice(0, 1800)
    if (body) {
      blocks.push(
        htmlBlock(
          'Legacy body',
          `<section class="legacy-inner-section py-5"><div class="container"><div class="legacy-inner-panel"><div class="row"><div class="col-12"><p class="text-white-50 legacy-inner-copy">${escapeHtml(
            body,
          )}</p></div></div></div></div></section>`,
        ),
      )
    }
  }

  return blocks
}

function htmlBlock(label: string, html: string, fullBleed = true): LayoutBlock {
  return { blockType: 'htmlEmbed', label, html, fullBleed }
}

function implIconByTitle(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('data') || t.includes('analytics') || t.includes('insight') || t.includes('lake')) return 'bi-bar-chart-line-fill'
  if (t.includes('cloud') || t.includes('infrastructure') || t.includes('platform')) return 'bi-cloud-fill'
  if (t.includes('security') || t.includes('risk') || t.includes('compliance') || t.includes('governance')) return 'bi-shield-lock-fill'
  if (t.includes('ai') || t.includes('ml') || t.includes('genai') || t.includes('automation')) return 'bi-robot'
  if (t.includes('mobile') || t.includes('app')) return 'bi-phone-fill'
  if (t.includes('web') || t.includes('digital') || t.includes('experience') || t.includes('ui') || t.includes('ux')) return 'bi-window-stack'
  if (t.includes('devops') || t.includes('delivery') || t.includes('engineering')) return 'bi-gear-wide-connected'
  if (t.includes('integration') || t.includes('api')) return 'bi-diagram-3-fill'
  if (t.includes('network')) return 'bi-diagram-3'
  return 'bi-cpu-fill'
}

function buildServiceDetailLikeBlocks(params: {
  serviceItems: ServiceItem[]
  faqItems: Array<{ question?: string; answer?: string }>
  industries: Array<{ id?: string; title?: string; description?: string }>
  caseStudies: Array<{ title?: string; description?: string; link?: string; path?: string }>
  certificate?: { heading?: string; paragraph?: string; imagePath?: string | null }
}): LayoutBlock[] {
  const asText = (value: unknown) => cleanText(typeof value === 'string' ? value : String(value ?? ''))
  const items = params.serviceItems
  const timelineItems = items
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0')
      const caseStudyHref = `/case-studies?service=${encodeURIComponent(asText(item.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''))}`
      const serviceHref = item.link ? escapeHtml(item.link) : ''
      const serviceLinkHtml = serviceHref
        ? `<a href="${serviceHref}" class="sd-quick-link">View Service Details</a>`
        : ''
      const statA = `${(idx + 2) * 10}%`
      const statB = `${(idx + 1) * 2}x`
      const statC = `${(idx + 2) * 4}+`
      const card = `<div class="impl-pane sd-tl-card ${
        idx === 0 ? 'active' : ''
      }" role="tabpanel" id="impl-panel-${idx}" aria-labelledby="impl-tab-${idx}" data-impl-index="${idx}" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.06, 0.3)}" data-gsap-hover="lift">
        <div class="sd-tl-card-layout row g-4 align-items-stretch">
          <div class="col-lg-7 sd-tl-main">
            <span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">${num} — ${escapeHtml(item.short)}</span>
            <h3 class="sd-pane-title mb-2" data-gsap="textReveal" data-gsap-delay="0.1">${escapeHtml(item.title)}</h3>
            <p class="sd-pane-lead mb-3" data-gsap="fadeIn" data-gsap-delay="0.16">${escapeHtml(item.description)}</p>
            <div class="sd-quick-links">
              <span class="sd-quick-links-label">Quick Links</span>
              <div class="d-flex flex-wrap gap-2 mt-2">
                ${serviceLinkHtml}
                <a href="#outcomes" class="sd-quick-link">Client Impact</a>
                <a href="${caseStudyHref}" class="sd-quick-link">Case Studies</a>
              </div>
            </div>
          </div>
          <div class="col-lg-5 sd-tl-side">
            <h4 class="sd-outcomes-title mb-0">Outcome Snapshot</h4>
            <p class="sd-outcomes-copy mb-0">Business impact delivered through measurable engineering outcomes and repeatable delivery accelerators.</p>
            <div class="sd-outcome-stats">
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statA}</span><span class="sd-outcome-label">Faster Delivery</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statB}</span><span class="sd-outcome-label">Productivity Gain</span></div>
              <div class="sd-outcome-stat"><span class="sd-outcome-num">${statC}</span><span class="sd-outcome-label">Key Outcomes</span></div>
            </div>
            <a href="${caseStudyHref}" class="sd-case-link mt-3">View Related Case Studies <i class="bi bi-arrow-right ms-1"></i></a>
          </div>
        </div>
      </div>`
      const dotIcon = implIconByTitle(item.title)
      const dot = `<div class="sd-tl-axis">
        <button type="button" class="service-stream-btn sd-tl-dot ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${
          idx === 0 ? 'true' : 'false'
        }" data-impl-index="${idx}" id="impl-tab-${idx}" aria-label="${escapeHtml(item.short)}">
          <i class="bi ${dotIcon}" aria-hidden="true"></i>
        </button>
      </div>`
      return `<div class="sd-tl-item">${dot}${card}</div>`
    })
    .join('\n')

  const caseCards = params.caseStudies
    .slice(0, 6)
    .map((item) => {
      const title = asText(item.title || 'Case Study')
      const description = asText(item.description || '')
      const href = asText(typeof (item.link || item.path) === 'string' ? (item.link || item.path) : '/case-studies')
      return `<div class="col-md-4 d-flex">
        <article class="sd-case-card w-100 position-relative" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
          <div class="sd-case-body">
            <h3 class="sd-case-title">${escapeHtml(title)}</h3>
            ${description ? `<p class="text-white-50 mb-3">${escapeHtml(description)}</p>` : ''}
            <a href="${escapeHtml(href)}" class="sd-case-cta stretched-link">Read Full Story <i class="bi bi-arrow-right"></i></a>
          </div>
        </article>
      </div>`
    })
    .join('\n')

  const industryCards = params.industries
    .slice(0, 6)
    .map((item) => {
      const tag = asText(item.id || 'Industry')
      const title = asText(item.title || tag)
      const description = asText(item.description || '')
      return `<div class="col-lg-6 d-flex">
        <article class="sd-industry-card w-100" data-gsap="scaleIn" data-gsap-delay="0.08" data-gsap-hover="lift">
          <div class="sd-industry-content">
            <div class="sd-industry-header">
              <span class="sd-industry-tag">${escapeHtml(tag)}</span>
              <h3 class="sd-industry-title">${escapeHtml(title)}</h3>
            </div>
            <p class="sd-industry-description">${escapeHtml(description)}</p>
          </div>
        </article>
      </div>`
    })
    .join('\n')

  const faqRows = params.faqItems
    .map((item, idx) => {
      const q = escapeHtml(asText(item.question || ''))
      const a = escapeHtml(asText(item.answer || ''))
      return `<div class="accordion-item">
        <h3 class="accordion-header m-0">
          <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#sdFaq-${idx}" aria-expanded="false" aria-controls="sdFaq-${idx}">
            ${q}
          </button>
        </h3>
        <div id="sdFaq-${idx}" class="accordion-collapse collapse" data-bs-parent="#sdFaqAccordion">
          <div class="accordion-body">${a}</div>
        </div>
      </div>`
    })
    .join('\n')

  const metrics = htmlBlock(
    'Impact metrics',
    `<section class="sd-metrics-bar"><div class="container"><div class="sd-metrics-grid">
      <div class="sd-metric" data-gsap="scaleIn" data-gsap-delay="0.05"><span class="sd-metric-val" data-gsap="countUp">2.4M+</span><span class="sd-metric-key">Annual OPEX Saved</span><p class="sd-metric-desc">Measured delivery impact</p></div>
      <div class="sd-metric" data-gsap="scaleIn" data-gsap-delay="0.1"><span class="sd-metric-val" data-gsap="countUp">85%</span><span class="sd-metric-key">Manual Effort Reduced</span><p class="sd-metric-desc">Automated operational workflows</p></div>
      <div class="sd-metric" data-gsap="scaleIn" data-gsap-delay="0.15"><span class="sd-metric-val" data-gsap="countUp">3.5x</span><span class="sd-metric-key">Delivery Speed</span><p class="sd-metric-desc">Faster release cycle outcomes</p></div>
      <div class="sd-metric" data-gsap="scaleIn" data-gsap-delay="0.2"><span class="sd-metric-val" data-gsap="countUp">90%</span><span class="sd-metric-key">Risk Mitigation</span><p class="sd-metric-desc">Lower incident and rework cost</p></div>
    </div></div></section>`,
    true,
  )

  const navigator = htmlBlock(
    'Capability navigator',
    `<section id="capabilities" class="sd-capabilities section-enterprise-services"><div class="container">
      <div class="sd-cap-header"><span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">Our Approach</span><h2 class="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.1">Service delivery blueprint</h2></div>
      <div class="sd-timeline" role="tablist" aria-label="Capability areas"><div class="sd-tl-line-track"><div class="sd-tl-line-fill"></div></div>${timelineItems}</div>
    </div></section>`,
    true,
  )

  const cases = caseCards
    ? htmlBlock(
        'Case studies',
        `<section id="outcomes" class="sd-case-section"><div class="container"><div class="sd-sec-head text-center"><p class="sd-eyebrow">Client Success</p><h2 class="sd-section-title">Case Studies</h2></div><div class="row g-4">${caseCards}</div></div></section>`,
        true,
      )
    : null

  const industries =
    industryCards
      ? htmlBlock(
          'Industry solutions',
          `<section class="sd-industries-section"><div class="container"><div class="sd-sec-head text-center"><p class="sd-eyebrow">Industry Focus</p><h2 class="sd-section-title">Tailored Solutions</h2></div><div class="row g-4">${industryCards}</div></div></section>`,
          true,
        )
      : null

  const faq = faqRows
    ? htmlBlock(
        'FAQ',
        `<section class="sd-faq-section"><div class="container"><div class="sd-sec-head text-center"><p class="sd-eyebrow">Need clarity?</p><h2 class="sd-section-title">Frequently Asked Questions</h2></div><div class="accordion" id="sdFaqAccordion">${faqRows}</div></div></section>`,
        true,
      )
    : null

  const certImage = cleanText(params.certificate?.imagePath || '')
  const partners = certImage
    ? htmlBlock(
        'Technology partners',
        `<section class="sd-partners-section"><div class="container"><p class="sd-partners-label">${escapeHtml(
          cleanText(params.certificate?.heading || 'Certified Technology Partners'),
        )}</p><div class="sd-partners-row sd-partners-row--center"><img src="${escapeHtml(
          certImage,
        )}" alt="${escapeHtml(cleanText(params.certificate?.heading || 'Technology partner'))}" class="sd-partners-logo" style="max-height:48px;width:auto;" loading="lazy" /></div></div></section>`,
        true,
      )
    : null

  return [
    metrics,
    navigator,
    ...(cases ? [cases] : []),
    ...(industries ? [industries] : []),
    ...(partners ? [partners] : []),
    ...(faq ? [faq] : []),
  ]
}

function buildRouteMappings(): RouteMapping[] {
  const routes: RouteMapping[] = []

  Object.entries(CAPABILITY_FOLDER_TO_SLUG).forEach(([folder, routeSlug]) => {
    routes.push({
      slug: `capability/${routeSlug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Capabilities', folder),
      eyebrow: 'CAPABILITY',
      legacyPath: `/capability/${routeSlug}`,
      pageType: 'marketing',
    })
  })

  Object.entries(TECHNOLOGY_FOLDER_TO_SLUG).forEach(([folder, routeSlug]) => {
    routes.push({
      slug: `technology/${routeSlug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Technologies', folder),
      eyebrow: 'TECHNOLOGY',
      legacyPath: `/technology/${routeSlug}`,
      pageType: 'partner',
    })
  })

  AWS_SERVICES.forEach((item) => {
    routes.push({
      slug: `aws/services/${item.slug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Technologies', 'Aws', 'Services', item.folder),
      eyebrow: 'AWS SERVICES',
      legacyPath: `/aws/services/${item.slug}`,
      pageType: 'partner',
    })
  })

  AWS_SDP.forEach((item) => {
    routes.push({
      slug: `aws/sdp/${item.slug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Technologies', 'Aws', 'SdpOfferings', item.folder),
      eyebrow: 'AWS SDP',
      legacyPath: `/aws/sdp/${item.slug}`,
      pageType: 'partner',
    })
  })

  routes.push({
    slug: 'us/detroit',
    folderPath: ensureLegacyPath('src', 'components', 'Detroit'),
    eyebrow: 'LOCATION',
    legacyPath: '/us/detroit',
    pageType: 'partner',
  })
  routes.push({
    slug: 'in/chennai',
    folderPath: ensureLegacyPath('src', 'components', 'Chennai'),
    eyebrow: 'LOCATION',
    legacyPath: '/in/chennai',
    pageType: 'partner',
  })

  DETROIT_SUBPAGES.forEach((item) => {
    routes.push({
      slug: `us/detroit/${item.slug}`,
      folderPath: ensureLegacyPath('src', 'components', 'Detroit', item.folder),
      eyebrow: 'DETROIT SERVICES',
      legacyPath: `/us/detroit/${item.slug}`,
      pageType: 'partner',
    })
  })

  return routes
}

function buildHeroBlock(params: {
  existingHero?: LayoutBlock
  eyebrow: string
  fallbackTitle: string
  banner: { heading: string; description: string; beforeText: string; afterText: string; logoSrc: string }
}): LayoutBlock {
  const { existingHero, eyebrow, fallbackTitle, banner } = params
  const kept: LayoutBlock = existingHero ? { ...existingHero } : {}

  const beforeNormalized = cleanText(banner.beforeText).replace(/\s+our$/i, '').trim()
  const useLogoPlaceholderTitle = Boolean(beforeNormalized && banner.logoSrc)
  const titleFromBanner = useLogoPlaceholderTitle
    ? `${beforeNormalized}__`
    : banner.heading || banner.beforeText || fallbackTitle
  const highlight = useLogoPlaceholderTitle ? undefined : banner.afterText || undefined

  return {
    ...kept,
    blockType: 'hero',
    eyebrow: kept.eyebrow || eyebrow,
    title: cleanText(titleFromBanner || fallbackTitle),
    highlight: useLogoPlaceholderTitle ? null : highlight ? cleanText(highlight) : kept.highlight,
    subtitle: cleanText(banner.description || String(kept.subtitle || '')),
    backgroundType: kept.backgroundType || 'image',
    backgroundImageUrl: kept.backgroundImageUrl || '/generic-banner.jpg',
  }
}

function supplementaryLayoutBlocks(folderBlocks: LayoutBlock[]): LayoutBlock[] {
  const keep = new Set(['Legacy certificates', 'Technology partners', 'Legacy banner summary'])
  return folderBlocks.slice(1).filter((block) => keep.has(String(block.label || block.blockName || '')))
}

async function run() {
  const payload = await getPayloadClient()
  const pages = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })
  const pageMap = new Map<string, PageDoc>()
  ;(pages.docs as unknown as PageDoc[]).forEach((doc) => {
    if (doc.slug) pageMap.set(doc.slug, doc)
  })

  let updated = 0
  const mappings = buildRouteMappings()
  for (const mapping of mappings) {
    if (!fs.existsSync(mapping.folderPath)) continue
    const existing = pageMap.get(mapping.slug)
    const banner = extractBannerInfo(mapping.folderPath)
    const folderTitle = cleanText(extractTitleFromIndex(mapping.folderPath) || banner.heading || '')
    const fallbackTitle = folderTitle || cleanText(existing?.title || mapping.slug.split('/').slice(-1)[0].replace(/-/g, ' '))
    const existingHero = (Array.isArray(existing?.layout) ? existing?.layout : []).find((block) => block.blockType === 'hero')
    const hero = buildHeroBlock({
      existingHero,
      eyebrow: mapping.eyebrow,
      fallbackTitle,
      banner,
    })

    let layout = buildLayoutFromFolder({
      folderPath: mapping.folderPath,
      hero,
      fallbackTitle,
    })

    const serviceItems = toServiceItems(extractServiceData(mapping.folderPath))
    const faqItems = extractFaqItems(mapping.folderPath)
    const industriesInfo = extractIndustriesInfo(mapping.folderPath)
    const caseStudies = extractCaseStudies(mapping.folderPath)
    const certificate = extractCertificateInfo(mapping.folderPath)

    if (
      serviceItems.length &&
      (mapping.slug.startsWith('capability/') ||
        mapping.slug.startsWith('technology/') ||
        mapping.slug.startsWith('aws/services/') ||
        mapping.slug.startsWith('aws/sdp/') ||
        mapping.slug.startsWith('us/detroit/') ||
        mapping.slug === 'us/detroit' ||
        mapping.slug === 'in/chennai')
    ) {
      layout = [
        hero,
        ...buildServiceDetailLikeBlocks({
          serviceItems,
          faqItems,
          industries: industriesInfo.contents,
          caseStudies,
          certificate,
        }),
        ...supplementaryLayoutBlocks(layout),
      ]
    }

    if (layout.length <= 1) continue

    const data = {
      title: cleanText(existing?.title || fallbackTitle),
      slug: mapping.slug,
      pageType: existing?.pageType || mapping.pageType || 'marketing',
      legacySourcePath: mapping.legacyPath,
      layout,
      mainContent: null,
    }

    if (existing) {
      await payload.update({
        collection: 'pages',
        id: existing.id as never,
        data: data as never,
      })
    } else {
      await payload.create({
        collection: 'pages',
        data: data as never,
      })
    }
    updated += 1
    console.log(`[legacy:inner-pages] upserted ${mapping.slug} with ${layout.length - 1} sections`)
  }

  console.log(`[legacy:inner-pages] done. Updated ${updated} pages.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:inner-pages] failed', error)
    process.exit(1)
  })
