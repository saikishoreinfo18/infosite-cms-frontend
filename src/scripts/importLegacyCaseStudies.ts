import fs from 'node:fs'
import path from 'node:path'

import * as cheerio from 'cheerio'

import {
  cleanText,
  ensureLegacyPath,
  ensureMediaForSource,
  getPayloadClient,
  loadJson,
  loadModuleDefault,
  upsertBySlug,
} from './legacyMigrationUtils'

type CaseStudyCard = {
  title?: string
  img?: string
  link?: string
}

function toSlugFromLink(link: string | undefined, fallback: string): string {
  if (!link) return fallback
  const cleaned = link.replace(/^\/+/, '').replace(/^case-study\//, '').replace(/^\/?case-study\//, '')
  return cleaned.replace(/\/+$/, '') || fallback
}

function compactLines(lines: string[]): string {
  return lines.map((line) => cleanText(line)).filter(Boolean).join('\n\n')
}

function uniqueLines(lines: string[]): string[] {
  return Array.from(new Set(lines.map((line) => cleanText(line)).filter(Boolean)))
}

function collectLegacySectionLines($: cheerio.CheerioAPI, headingPattern: RegExp): string[] {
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

  return uniqueLines(lines)
}

function firstSentence(input: string): string {
  const clean = cleanText(input)
  const parts = clean.split(/(?<=[.!?])\s+/)
  return parts[0] || clean
}

async function run() {
  const payload = await getPayloadClient()
  const mediaCache = new Map<string, number | string>()

  const cardDataPath = ensureLegacyPath('src', 'components', 'Case-Studies', 'caseStudiesData.js')
  const cardData = await loadModuleDefault<CaseStudyCard[]>(cardDataPath)
  const cardBySlug = new Map<string, CaseStudyCard>()
  for (const item of cardData) {
    const slug = toSlugFromLink(item.link, '')
    if (slug) cardBySlug.set(slug, item)
  }

  const canonicalSlugs = new Set(
    loadJson<string[]>(ensureLegacyPath('src', 'app', 'case-study', '[slug]', 'data', 'casestudies.json')),
  )

  const htmlDir = ensureLegacyPath('public', 'case-study')
  const htmlFiles = fs
    .readdirSync(htmlDir)
    .filter((name) => name.toLowerCase().endsWith('.html'))
    .sort((a, b) => a.localeCompare(b))

  let imported = 0
  for (const file of htmlFiles) {
    const htmlFile = path.join(htmlDir, file)
    const slug = file.replace(/\.html$/i, '')
    const html = fs.readFileSync(htmlFile, 'utf8')
    const $ = cheerio.load(html)

    const card = cardBySlug.get(slug)
    const title =
      cleanText($('.abt-txt h2').first().text()) || cleanText($('title').first().text()) || card?.title || slug

    const metaDescription = cleanText($('meta[name="description"]').attr('content') || '')

    const categoryText = $('p')
      .map((_, el) => cleanText($(el).text()))
      .get()
      .find((line) => /category\s*:/i.test(line))
    const industry = categoryText?.split(':')[1]?.trim() || 'General'

    const heroSrc =
      $('.abtbnrdiv img').first().attr('src') || $('.aboutbg img').first().attr('src') || card?.img || null
    const heroImage = await ensureMediaForSource(payload, heroSrc, title, mediaCache, htmlFile)

    let aboutLines = $('#about p')
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter(Boolean)
    let challengeLines = $('#whyinfo li, #whyinfo p')
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter(Boolean)
    let techLines = $('#technology p, #technology h5, #technology li')
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter(Boolean)
    let partnerLines = $('#partner p, #partner li')
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter(Boolean)

    // Fallback parser for newer case-study HTML template where sections are
    // represented by heading cards (Challenge / Solution / Impact / Overview).
    if (!aboutLines.length) {
      aboutLines = uniqueLines([
        ...$('.fleetup-pioneers')
          .map((_, el) => cleanText($(el).text()))
          .get(),
        ...collectLegacySectionLines($, /overview|about client|summary/i),
      ])
    }
    if (!challengeLines.length) {
      challengeLines = collectLegacySectionLines($, /challenge/i)
    }
    if (!techLines.length) {
      techLines = collectLegacySectionLines($, /objectives?|strategy|technolog/i)
    }
    if (!partnerLines.length) {
      partnerLines = collectLegacySectionLines($, /solution|architecture|implementation/i)
    }

    const resultsCandidates = [
      ...$('#results li')
        .map((_, el) => cleanText($(el).text()))
        .get(),
      ...collectLegacySectionLines($, /impact|results?/i),
      ...challengeLines,
    ]
      .filter((line) => line.length > 15)
      .slice(0, 8)
      .map((line) => ({ result: line }))

    const awsServices = $('#technology h5, #technology h6')
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter(Boolean)
      .slice(0, 8)
      .map((name) => ({ name }))

    const excerpt = (metaDescription || firstSentence(aboutLines.join(' ')) || title).slice(0, 260)
    const outcome = firstSentence(challengeLines[0] || partnerLines[0] || excerpt || title).slice(0, 140)
    const client = firstSentence(aboutLines[0] || '').slice(0, 180)
    const background = compactLines(aboutLines)
    const challenge = compactLines(challengeLines)
    const strategy = compactLines(techLines)
    const solutionOverview = compactLines(partnerLines)

    const fileStat = fs.statSync(htmlFile)
    await upsertBySlug(payload, 'caseStudies', slug, {
      title,
      slug,
      industry,
      outcome: outcome || 'Business transformation outcome',
      client: client || undefined,
      // Prefer filesystem mtime so archive sort by publishedAt stays meaningful after import.
      publishedAt: fileStat.mtime.toISOString(),
      excerpt,
      heroImage: heroImage || undefined,
      legacyImageUrl: heroSrc || card?.img || undefined,
      legacyHtmlPath: `/case-study/${file}`,
      background: background || undefined,
      challenge: challenge || undefined,
      strategy: strategy || undefined,
      solutionOverview: solutionOverview || undefined,
      results: resultsCandidates.length ? resultsCandidates : undefined,
      awsServices: awsServices.length ? awsServices : undefined,
    })

    imported += 1
    const marker = canonicalSlugs.has(slug) ? 'canonical' : 'extra'
    console.log(`[legacy:case-studies] ${imported}/${htmlFiles.length} upserted ${slug} (${marker})`)
  }

  console.log(`[legacy:case-studies] complete. Imported ${imported} records.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[legacy:case-studies] failed', error)
    process.exit(1)
  })
