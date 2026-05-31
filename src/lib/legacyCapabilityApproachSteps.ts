import fs from 'node:fs'
import path from 'node:path'

const LEGACY_ROOT = process.env.LEGACY_SITE_ROOT || 'd:/xampp/htdocs/infoservices-nextjs-master'

function ensureLegacyPath(...parts: string[]) {
  return path.join(LEGACY_ROOT, ...parts)
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export type CapabilityApproachStep = {
  icon: string
  short: string
  title: string
  lead: string
}

type ServiceData = {
  heading?: string
  tabs?: string[]
  contents?: Array<{ id?: string; key?: string; title?: string; description?: string }>
}

type ServiceItem = { short: string; title: string; description: string }

/** Legacy React folder name → capability route slug (without `capability/` prefix). */
export const CAPABILITY_FOLDER_TO_ROUTE: Record<string, string> = {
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

const ROUTE_TO_FOLDER = Object.fromEntries(
  Object.entries(CAPABILITY_FOLDER_TO_ROUTE).map(([folder, route]) => [route, folder]),
) as Record<string, string>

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

function readIfExists(filePath: string): string {
  if (!fs.existsSync(filePath)) return ''
  return fs.readFileSync(filePath, 'utf8')
}

function getFilesByPattern(dir: string, pattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => pattern.test(name))
    .map((name) => path.join(dir, name))
}

function extractServiceData(dir: string): ServiceData | null {
  const candidates = getFilesByPattern(dir, /\.js$/i).filter((filePath) => {
    const lower = path.basename(filePath).toLowerCase()
    if (lower.includes('banner') || lower.includes('faq') || lower.includes('certificate') || lower.includes('case')) {
      return false
    }
    return lower.includes('service') || lower.includes('data') || lower === 'services.js' || lower.endsWith('data.js')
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

export function implIconByTitle(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('data') || t.includes('analytics') || t.includes('insight') || t.includes('lake')) {
    return 'bi-bar-chart-line-fill'
  }
  if (t.includes('cloud') || t.includes('infrastructure') || t.includes('platform')) {
    return 'bi-cloud-fill'
  }
  if (t.includes('security') || t.includes('risk') || t.includes('compliance') || t.includes('governance')) {
    return 'bi-shield-lock-fill'
  }
  if (t.includes('ai') || t.includes('ml') || t.includes('genai') || t.includes('automation')) {
    return 'bi-robot'
  }
  if (t.includes('mobile') || t.includes('app')) return 'bi-phone-fill'
  if (t.includes('web') || t.includes('digital') || t.includes('experience') || t.includes('ui') || t.includes('ux')) {
    return 'bi-window-stack'
  }
  if (t.includes('devops') || t.includes('delivery') || t.includes('engineering')) {
    return 'bi-gear-wide-connected'
  }
  if (t.includes('integration') || t.includes('api')) return 'bi-diagram-3-fill'
  if (t.includes('network')) return 'bi-diagram-3'
  return 'bi-cpu-fill'
}

function toServiceItems(data: ServiceData | null): ServiceItem[] {
  if (!data) return []
  const tabs = Array.isArray(data.tabs) ? data.tabs : []
  const contents = Array.isArray(data.contents) ? data.contents : []
  return contents
    .map((entry, idx) => {
      const tab = cleanText(tabs[idx] || '')
      const title = cleanText(entry.title || '')
      const description = cleanText(entry.description || '')
      const short = cleanText(tab || title).replace(/^\d+\.\s*/, '')
      return {
        short: short || `Service ${idx + 1}`,
        title: title || short || `Service ${idx + 1}`,
        description,
      }
    })
    .filter((item) => item.short.length > 0)
}

function toApproachSteps(items: ServiceItem[]): CapabilityApproachStep[] {
  return items.map((item) => ({
    icon: implIconByTitle(item.short || item.title),
    short: item.short,
    title: item.title || item.short,
    lead: item.description,
  }))
}

export function loadLegacyApproachStepsForRoute(routeSlug: string): CapabilityApproachStep[] | null {
  const folder = ROUTE_TO_FOLDER[routeSlug]
  if (!folder) return null
  const dir = ensureLegacyPath('src', 'components', 'Capabilities', folder)
  if (!fs.existsSync(dir)) return null
  const items = toServiceItems(extractServiceData(dir))
  if (!items.length) return null
  return toApproachSteps(items)
}

export function listCapabilityRoutesWithLegacySteps(): string[] {
  return Object.values(CAPABILITY_FOLDER_TO_ROUTE).filter((route) => {
    const steps = loadLegacyApproachStepsForRoute(route)
    return Boolean(steps?.length)
  })
}
