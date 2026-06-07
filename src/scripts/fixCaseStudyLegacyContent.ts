import fs from 'node:fs'
import path from 'node:path'

import * as cheerio from 'cheerio'

import { getPayloadClient } from './legacyMigrationUtils'

const LEGACY_CASE_HTML_ROOT = 'd:/xampp/htdocs/infoservices-nextjs-master/public/case-study'

function cleanText(input?: string | null): string {
  if (!input) return ''
  return input.replace(/\s+/g, ' ').trim()
}

function unique(lines: string[]) {
  return Array.from(new Set(lines.map((line) => cleanText(line)).filter(Boolean)))
}

function collectByHeading($: cheerio.CheerioAPI, headingPattern: RegExp): string[] {
  const lines: string[] = []
  $('.text-wrapper, .impact-title, .summary-title, h2, h3, h4, h5').each((_, el) => {
    const heading = cleanText($(el).text())
    if (!headingPattern.test(heading)) return
    const panel = $(el).closest('.div, .group-2, .impact-section, .textBox, .box2, .box3, .sideLine, .sideLine2')
    if (!panel.length) return
    panel.find('p, li, .bullet-text, .summary-text').each((__, node) => {
      const txt = cleanText($(node).text())
      if (!txt || headingPattern.test(txt)) return
      lines.push(txt)
    })
  })
  return unique(lines)
}

function compact(lines: string[]) {
  return unique(lines).join('\n\n')
}

function parseLegacyCaseStudyHtml(filename: string) {
  const fullPath = path.join(LEGACY_CASE_HTML_ROOT, filename)
  if (!fs.existsSync(fullPath)) return null

  const html = fs.readFileSync(fullPath, 'utf8')
  const $ = cheerio.load(html)
  const title = cleanText($('h1').first().text() || $('title').text())

  const background = compact([
    ...$('#about p')
      .map((_, el) => cleanText($(el).text()))
      .get(),
    ...$('.fleetup-pioneers, .fleetup-a-forward, .summary-text')
      .map((_, el) => cleanText($(el).text()))
      .get(),
  ])
  const challenge = compact([
    ...$('#whyinfo li, #whyinfo p')
      .map((_, el) => cleanText($(el).text()))
      .get(),
    ...collectByHeading($, /challenge/i),
  ])
  const strategy = compact([
    ...$('#technology p, #technology h5, #technology li')
      .map((_, el) => cleanText($(el).text()))
      .get(),
    ...collectByHeading($, /objectives?|strategy|technolog/i),
  ])
  const solutionOverview = compact([
    ...$('#partner p, #partner li')
      .map((_, el) => cleanText($(el).text()))
      .get(),
    ...collectByHeading($, /solution|architecture|implementation/i),
  ])
  const resultLines = unique([
    ...$('#results li')
      .map((_, el) => cleanText($(el).text()))
      .get(),
    ...collectByHeading($, /impact|results?/i),
  ]).filter((line) => line.length > 15)

  return {
    title: title || undefined,
    background: background || undefined,
    challenge: challenge || undefined,
    strategy: strategy || undefined,
    solutionOverview: solutionOverview || undefined,
    results: resultLines.length ? resultLines.map((result) => ({ result })) : undefined,
    excerpt: background?.slice(0, 240) || challenge?.slice(0, 240) || undefined,
  }
}

const PRIORITY_SLUGS = [
  'Msp-Disney',
  'Operationalizing-Industrial-IoT-The-KCF-Technologies-SMARTDiagnostics-Platform',
]

async function run() {
  if (!fs.existsSync(LEGACY_CASE_HTML_ROOT)) {
    console.warn(`[fix:case-studies] legacy HTML root missing: ${LEGACY_CASE_HTML_ROOT}`)
    process.exit(0)
  }

  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'caseStudies', limit: 1000, depth: 0 })
  let updated = 0

  for (const doc of docs as Array<Record<string, unknown>>) {
    const slug = String(doc.slug || '')
    if (!slug) continue

    const legacyPath = String(doc.legacyHtmlPath || '')
    const filename = legacyPath ? path.basename(legacyPath) : `${slug}.html`
    const parsed = parseLegacyCaseStudyHtml(filename)
    if (!parsed) continue

    const needsFix =
      PRIORITY_SLUGS.includes(slug) ||
      !doc.background ||
      !doc.challenge ||
      String(doc.background || '').includes('Operationalizing Industrial IoT with KCF')

    if (!needsFix) continue

    await payload.update({
      collection: 'caseStudies',
      id: doc.id as never,
      data: {
        ...(parsed.title && (!doc.title || PRIORITY_SLUGS.includes(slug)) ? { title: parsed.title } : {}),
        background: parsed.background || doc.background,
        challenge: parsed.challenge || parsed.background,
        strategy: parsed.strategy || parsed.challenge || parsed.background,
        solutionOverview: parsed.solutionOverview || parsed.strategy,
        results: parsed.results?.length ? parsed.results : doc.results,
        excerpt: parsed.excerpt || doc.excerpt,
        legacyHtmlPath: legacyPath || `/case-study/${filename}`,
      } as never,
    })
    updated += 1
    console.log(`[fix:case-studies] updated ${slug}`)
  }

  console.log(`[fix:case-studies] done (${updated} updated).`)
  process.exit(0)
}

void run().catch((error) => {
  console.error('[fix:case-studies] failed', error)
  process.exit(1)
})
