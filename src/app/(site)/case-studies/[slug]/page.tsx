import fs from 'node:fs'
import path from 'node:path'

import { notFound, redirect } from 'next/navigation'
import * as cheerio from 'cheerio'

import { LiveCaseStudy } from '@/components/LiveCaseStudy'
import { BodyPageClass } from '@/components/site/BodyPageClass'
import { resolveCaseStudySlug } from '@/lib/contactLocations'
import { getPayloadClient } from '@/lib/payload'
import { getPublicServerURL } from '@/lib/publicServerUrl'
import { slugLookupCandidates } from '@/lib/slugify'

import type { CaseStudy } from '@/payload-types'

export const dynamic = 'force-dynamic'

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

function collectHeadingBlocks($: cheerio.CheerioAPI) {
  const blocks: Array<{ heading: string; lines: string[] }> = []
  $('.text-wrapper, .impact-title, .summary-title, h2, h3, h4, h5').each((_, el) => {
    const heading = cleanText($(el).text())
    if (!heading) return
    const panel = $(el).closest('.div, .group-2, .impact-section, .textBox, .box2, .box3, .sideLine, .sideLine2')
    if (!panel.length) return
    const lines = unique(
      panel
        .find('p, li, .bullet-text, .summary-text')
        .map((__, node) => cleanText($(node).text()))
        .get(),
    ).filter((line) => line.length > 20)
    if (!lines.length) return
    blocks.push({ heading, lines })
  })
  return blocks
}

function compact(lines: string[]) {
  return unique(lines).join('\n\n')
}

function parseLegacySections(legacyHtmlPath?: string | null, slug?: string) {
  const filename = legacyHtmlPath ? path.basename(legacyHtmlPath) : slug ? `${slug}.html` : null
  if (!filename) return null
  const fullPath = path.join(LEGACY_CASE_HTML_ROOT, filename)
  if (!fs.existsSync(fullPath)) return null

  const html = fs.readFileSync(fullPath, 'utf8')
  const $ = cheerio.load(html)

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

  const headingBlocks = collectHeadingBlocks($)
  const challengeFallback =
    headingBlocks.find((b) => /challenge/i.test(b.heading) && b.lines.length)?.lines ||
    headingBlocks.find((b) => /objectives?|overview/i.test(b.heading) && b.lines.length)?.lines ||
    []
  const strategyFallback =
    headingBlocks.find((b) => /strategy|approach|objectives?/i.test(b.heading) && b.lines.length)?.lines || []
  const solutionFallback =
    headingBlocks.find((b) => /solution|architecture|implementation|technolog/i.test(b.heading) && b.lines.length)
      ?.lines || []
  const impactFallback =
    headingBlocks.find((b) => /impact|results?/i.test(b.heading) && b.lines.length)?.lines || []

  return {
    background: background || undefined,
    challenge: challenge || compact(challengeFallback) || undefined,
    strategy: strategy || compact(strategyFallback) || undefined,
    solutionOverview: solutionOverview || compact(solutionFallback) || undefined,
    results:
      resultLines.length || impactFallback.length
        ? unique([...resultLines, ...impactFallback]).map((result) => ({ result }))
        : undefined,
  }
}

export default async function CaseStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const canonicalSlug = resolveCaseStudySlug(slug)
  if (canonicalSlug !== slug) {
    redirect(`/case-studies/${encodeURIComponent(canonicalSlug)}`)
  }

  const payload = await getPayloadClient()
  let item: CaseStudy | null = null
  for (const candidate of slugLookupCandidates(canonicalSlug)) {
    const result = await payload.find({
      collection: 'caseStudies',
      where: { slug: { equals: candidate } },
      limit: 1,
      depth: 2,
    })
    if (result.docs[0]) {
      item = result.docs[0] as CaseStudy
      break
    }
  }
  if (!item) notFound()

  const fallback = parseLegacySections(item.legacyHtmlPath, canonicalSlug)
  const enrichedBase = fallback
    ? {
        ...item,
        background: item.background || fallback.background,
        challenge: item.challenge || fallback.challenge,
        strategy: item.strategy || fallback.strategy,
        solutionOverview: item.solutionOverview || fallback.solutionOverview,
        results: item.results?.length ? item.results : fallback.results,
      }
    : item
  const enriched = {
    ...enrichedBase,
    challenge: enrichedBase.challenge || enrichedBase.background,
    strategy: enrichedBase.strategy || enrichedBase.challenge || enrichedBase.background,
    solutionOverview:
      enrichedBase.solutionOverview || enrichedBase.strategy || enrichedBase.challenge || enrichedBase.background,
  }
  const hasNarrativeSections =
    Boolean(enriched.challenge) || Boolean(enriched.strategy) || Boolean(enriched.solutionOverview) || Boolean(enriched.resiliency)
  if (!hasNarrativeSections) {
    const fallbackNarrative = enriched.excerpt || enriched.background
    if (fallbackNarrative) {
      enriched.challenge = fallbackNarrative
      enriched.strategy = fallbackNarrative
      enriched.solutionOverview = fallbackNarrative
    }
  }

  const related = await payload.find({
    collection: 'caseStudies',
    where: { slug: { not_equals: canonicalSlug } },
    limit: 6,
    sort: ['-publishedAt', '-createdAt'],
    depth: 1,
  })

  return (
    <>
      <BodyPageClass className="resource-detail-page" />
      <LiveCaseStudy
        initialData={enriched}
        relatedItems={related.docs}
        serverURL={getPublicServerURL()}
      />
    </>
  )
}
