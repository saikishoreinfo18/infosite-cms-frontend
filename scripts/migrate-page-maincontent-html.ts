import fs from 'node:fs'
import path from 'node:path'

import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { getPayload } from 'payload'

import type { HTMLConvertersFunction } from '@payloadcms/richtext-lexical/html'

type PageDoc = {
  id: string | number
  mainContent?: unknown
  slug?: string | null
}

function loadDotEnv(): void {
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue

    const separatorIndex = line.indexOf('=')
    if (separatorIndex <= 0) continue

    const key = line.slice(0, separatorIndex).trim()
    if (process.env[key]) continue

    let value = line.slice(separatorIndex + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }

    process.env[key] = value
  }
}

function hasFlag(name: string): boolean {
  return process.argv.includes(name)
}

const lexicalToHtmlConverters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    ...(defaultConverters.blocks ?? {}),
    lexicalHtmlEmbed: ({ node }: { node: { fields?: { html?: unknown } } }) =>
      typeof node.fields?.html === 'string' ? node.fields.html : '',
  },
})

function lexicalToHtml(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null

  try {
    return convertLexicalToHTML({
      data: value as Parameters<typeof convertLexicalToHTML>[0]['data'],
      converters: lexicalToHtmlConverters,
      disableContainer: true,
    }).trim()
  } catch (error) {
    console.warn('[mainContent:migrate] could not convert Lexical content', error)
    return null
  }
}

async function findAllPages(payload: Awaited<ReturnType<typeof getPayload>>): Promise<PageDoc[]> {
  const docs: PageDoc[] = []
  let page = 1
  let totalPages = 1

  do {
    const result = (await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 100,
      page,
    })) as unknown as { docs: PageDoc[]; totalPages?: number }

    docs.push(...result.docs)
    totalPages = result.totalPages || page
    page += 1
  } while (page <= totalPages)

  return docs
}

async function run(): Promise<void> {
  loadDotEnv()

  const dryRun = hasFlag('--dry-run')
  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })
  const pages = await findAllPages(payload)

  let updated = 0
  let skipped = 0

  for (const page of pages) {
    if (typeof page.mainContent === 'string') {
      skipped += 1
      continue
    }

    const html = lexicalToHtml(page.mainContent)
    if (!html) {
      skipped += 1
      continue
    }

    if (dryRun) {
      console.log(`[dry-run] Would migrate pages/${page.id} slug=${page.slug || ''} (${html.length} chars)`)
      updated += 1
      continue
    }

    await payload.update({
      collection: 'pages',
      context: {
        skipRevalidate: true,
      },
      id: page.id as never,
      data: {
        mainContent: html,
      } as never,
      overrideAccess: true,
    })

    console.log(`[mainContent:migrate] migrated pages/${page.id} slug=${page.slug || ''}`)
    updated += 1
  }

  console.log(`[mainContent:migrate] complete. ${updated} migrated, ${skipped} skipped.`)
}

run()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error('[mainContent:migrate] failed', error)
    process.exit(1)
  })
