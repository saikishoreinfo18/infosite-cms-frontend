import fs from 'node:fs'
import path from 'node:path'

import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { getPayload } from 'payload'

import type { RichTextField } from 'payload'

type JSDOMConstructor = new (html: string) => {
  window: {
    document: Document
  }
}

type PayloadField = {
  name?: string
  type?: string
  fields?: PayloadField[]
  tabs?: Array<{ fields?: PayloadField[] }>
  blocks?: Array<{ slug?: string; fields?: PayloadField[] }>
}

const collectionSlug = 'pages'
const mainRichTextFieldName = 'mainContent'
const layoutFieldName = 'layout'
const richTextBlockSlug = 'richText'
const richTextBlockFieldName = 'content'
const htmlEmbedBlockSlug = 'htmlEmbed'
const htmlEmbedHtmlFieldName = 'html'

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

function readFlag(name: string): string | undefined {
  const prefix = `${name}=`
  const exactIndex = process.argv.indexOf(name)

  if (exactIndex !== -1) return process.argv[exactIndex + 1]

  const arg = process.argv.find((value) => value.startsWith(prefix))
  return arg ? arg.slice(prefix.length) : undefined
}

function hasFlag(name: string): boolean {
  return process.argv.includes(name)
}

function requiredInput(value: string | undefined, label: string): string {
  if (!value) throw new Error(`Missing required input: ${label}`)
  return value
}

function rejectPlaceholder(value: string, label: string): void {
  if (/^(PAGE_DOCUMENT_ID|BLOCK_ROW_ID|YOUR_|REPLACE_)/i.test(value)) {
    throw new Error(`${label} is still a placeholder. Replace it with a real value from your Payload data.`)
  }
}

function getErrorDetails(error: unknown): string {
  if (error && typeof error === 'object') {
    const errorRecord = error as Record<string, unknown>
    const details = errorRecord.data || errorRecord.cause
    if (details) return JSON.stringify(details, null, 2)
  }

  return error instanceof Error ? error.stack || error.message : String(error)
}

function getHtml(): string {
  const htmlFile = readFlag('--html-file') || process.env.PAYLOAD_UPDATE_HTML_FILE
  const html = readFlag('--html') || process.env.PAYLOAD_UPDATE_HTML

  if (htmlFile) return fs.readFileSync(path.resolve(process.cwd(), htmlFile), 'utf8')
  const resolvedHtml = requiredInput(html, '--html, --html-file, PAYLOAD_UPDATE_HTML, or PAYLOAD_UPDATE_HTML_FILE')
  rejectPlaceholder(resolvedHtml, 'HTML')
  return resolvedHtml
}

function findField(fields: PayloadField[], name: string, type?: string): PayloadField | undefined {
  for (const field of fields) {
    if (field.name === name && (!type || field.type === type)) return field

    if (field.type === 'tabs' && field.tabs) {
      for (const tab of field.tabs) {
        const found = findField(tab.fields || [], name, type)
        if (found) return found
      }
    }

    if (field.fields) {
      const found = findField(field.fields, name, type)
      if (found) return found
    }
  }

  return undefined
}

async function loadJSDOM(): Promise<JSDOMConstructor> {
  const moduleName = 'jsdom'
  try {
    const jsdomModule = (await import(moduleName)) as { JSDOM?: JSDOMConstructor }
    if (!jsdomModule.JSDOM) throw new Error('JSDOM export not found')
    return jsdomModule.JSDOM
  } catch (error) {
    throw new Error(
      `The HTML to Lexical converter needs jsdom. Install it with: pnpm add -D jsdom @types/jsdom\n${String(error)}`,
    )
  }
}

function buildLexicalHtmlEmbedFromHtml(html: string, label = 'Migrated HTML section'): Record<string, unknown> {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'block',
          format: '',
          version: 2,
          fields: {
            blockType: 'lexicalHtmlEmbed',
            label,
            html,
          },
        },
      ],
    },
  }
}

function selectRichTextBlock(
  layout: unknown[],
  lexicalJson: unknown,
  opts: { requireMatch?: boolean } = {},
): { layout: unknown[]; updatedBlocks: number } {
  const requireMatch = opts.requireMatch ?? true
  const blockId = readFlag('--block-id') || process.env.PAYLOAD_UPDATE_RICH_TEXT_BLOCK_ID
  const blockIndexInput = readFlag('--block-index') || process.env.PAYLOAD_UPDATE_RICH_TEXT_BLOCK_INDEX
  const updateAll =
    hasFlag('--all-rich-text-blocks') || process.env.PAYLOAD_UPDATE_ALL_RICH_TEXT_BLOCKS === 'true'

  if (blockId) rejectPlaceholder(blockId, '--block-id')

  if (!blockId && !blockIndexInput && !updateAll) {
    throw new Error(
      'Choose which layout rich text block to update with --block-id, --block-index, or --all-rich-text-blocks.',
    )
  }

  let blockIndex: number | null = null
  if (blockIndexInput !== undefined) {
    const parsedBlockIndex = Number(blockIndexInput)
    if (!Number.isInteger(parsedBlockIndex) || parsedBlockIndex < 0) {
      throw new Error('--block-index must be a zero-based non-negative integer among richText blocks.')
    }
    blockIndex = parsedBlockIndex
  }

  let richTextBlockCount = 0
  let updatedBlocks = 0

  const nextLayout = layout.map((block) => {
    if (!block || typeof block !== 'object') return block

    const blockRecord = block as Record<string, unknown>
    if (blockRecord.blockType !== richTextBlockSlug) return block

    const currentRichTextIndex = richTextBlockCount
    richTextBlockCount += 1

    const shouldUpdate =
      updateAll ||
      blockRecord.id === blockId ||
      (blockIndex !== null && currentRichTextIndex === blockIndex)

    if (!shouldUpdate) return block

    updatedBlocks += 1
    return {
      ...blockRecord,
      [richTextBlockFieldName]: lexicalJson,
    }
  })

  if (updatedBlocks === 0 && requireMatch) {
    throw new Error(
      `No ${layoutFieldName}.${richTextBlockSlug}.${richTextBlockFieldName} block matched the provided selector.`,
    )
  }

  return { layout: nextLayout, updatedBlocks }
}

function listRichTextBlocks(doc: Record<string, unknown>): void {
  const layout = Array.isArray(doc[layoutFieldName]) ? doc[layoutFieldName] : []
  let richTextBlockCount = 0
  let htmlEmbedBlockCount = 0

  for (const [layoutIndex, block] of layout.entries()) {
    if (!block || typeof block !== 'object') continue

    const blockRecord = block as Record<string, unknown>
    if (blockRecord.blockType === htmlEmbedBlockSlug) {
      console.log(
        `htmlEmbed block index=${htmlEmbedBlockCount} layoutIndex=${layoutIndex} id=${String(blockRecord.id || '(no id)')} htmlLength=${String(blockRecord[htmlEmbedHtmlFieldName] || '').length}`,
      )
      htmlEmbedBlockCount += 1
      continue
    }

    if (blockRecord.blockType !== richTextBlockSlug) continue

    console.log(
      `richText block index=${richTextBlockCount} layoutIndex=${layoutIndex} id=${String(blockRecord.id || '(no id)')}`,
    )
    richTextBlockCount += 1
  }

  if (richTextBlockCount === 0) console.log(`No ${layoutFieldName}.${richTextBlockSlug} blocks found.`)
  if (htmlEmbedBlockCount === 0) console.log(`No ${layoutFieldName}.${htmlEmbedBlockSlug} blocks found.`)
}

function convertHtmlEmbedBlocksToRichText(args: {
  editorConfigField: RichTextField
  JSDOM: JSDOMConstructor
  layout: unknown[]
}): { layout: unknown[]; updatedBlocks: number } {
  let updatedBlocks = 0

  const layout = args.layout.map((block) => {
    if (!block || typeof block !== 'object') return block

    const blockRecord = block as Record<string, unknown>
    if (blockRecord.blockType !== htmlEmbedBlockSlug) return block

    const html = String(blockRecord[htmlEmbedHtmlFieldName] || '').trim()
    if (!html) return block

    updatedBlocks += 1
    return {
      id: blockRecord.id,
      blockType: richTextBlockSlug,
      blockName: blockRecord.blockName,
      fullBleed: blockRecord.fullBleed,
      [richTextBlockFieldName]: buildLexicalHtmlEmbedFromHtml(
        html,
        String(blockRecord.label || blockRecord.blockName || 'HTML section'),
      ),
    }
  })

  return { layout, updatedBlocks }
}

async function findAllPageDocs(payload: Awaited<ReturnType<typeof getPayload>>): Promise<Array<Record<string, unknown>>> {
  const docs: Array<Record<string, unknown>> = []
  let page = 1
  let totalPages = 1

  do {
    const result = (await payload.find({
      collection: collectionSlug,
      limit: 100,
      page,
      depth: 0,
    })) as unknown as { docs: Array<Record<string, unknown>>; totalPages?: number }

    docs.push(...result.docs)
    totalPages = result.totalPages || page
    page += 1
  } while (page <= totalPages)

  return docs
}

async function run(): Promise<void> {
  loadDotEnv()

  const [{ default: config }] = await Promise.all([import('../src/payload.config')])
  const payload = await getPayload({ config })
  const updateAllPages = hasFlag('--all-pages') || process.env.PAYLOAD_UPDATE_ALL_PAGES === 'true'
  const fromHtmlEmbedBlocks = hasFlag('--from-html-embed-blocks') || process.env.PAYLOAD_UPDATE_FROM_HTML_EMBED_BLOCKS === 'true'
  const dryRun = hasFlag('--dry-run') || process.env.PAYLOAD_UPDATE_DRY_RUN === 'true'
  const continueOnError =
    hasFlag('--continue-on-error') || process.env.PAYLOAD_UPDATE_CONTINUE_ON_ERROR === 'true' || updateAllPages
  const documentIdInput = readFlag('--id') || process.env.PAYLOAD_UPDATE_DOC_ID
  const documentSlug = readFlag('--slug') || process.env.PAYLOAD_UPDATE_PAGE_SLUG

  const pagesCollection = payload.config.collections.find((collection) => collection.slug === collectionSlug)
  if (!pagesCollection) throw new Error(`Collection not found: ${collectionSlug}`)

  const fields = pagesCollection.fields as PayloadField[]
  const mainRichTextField = findField(fields, mainRichTextFieldName, 'richText')
  const layoutField = findField(fields, layoutFieldName, 'blocks')
  const richTextBlock = layoutField?.blocks?.find((block) => block.slug === richTextBlockSlug)
  const blockRichTextField = findField(richTextBlock?.fields || [], richTextBlockFieldName, 'richText')

  if (!mainRichTextField) throw new Error(`Rich text field not found: ${collectionSlug}.${mainRichTextFieldName}`)
  if (!blockRichTextField) {
    throw new Error(
      `Rich text block field not found: ${collectionSlug}.${layoutFieldName}.${richTextBlockSlug}.${richTextBlockFieldName}`,
    )
  }

  if (updateAllPages && (documentIdInput || documentSlug)) {
    throw new Error('Use either --all-pages or a single page selector (--id/--slug), not both.')
  }
  if (updateAllPages && !hasFlag('--list-blocks') && !fromHtmlEmbedBlocks && !hasFlag('--all-rich-text-blocks')) {
    throw new Error('Bulk mode requires --all-rich-text-blocks so every matching layout.richText.content block is updated.')
  }

  if (updateAllPages && hasFlag('--list-blocks')) {
    const pages = await findAllPageDocs(payload)
    for (const pageDoc of pages) {
      console.log(`${collectionSlug} document id=${String(pageDoc.id || '')} slug=${String(pageDoc.slug || '')}`)
      listRichTextBlocks(pageDoc)
    }
    console.log(`Found ${pages.length} ${collectionSlug} document(s).`)
    return
  }

  let singlePageDoc: Record<string, unknown> | null = null
  if (!updateAllPages) {
    if (!documentIdInput && !documentSlug) {
      throw new Error('Missing required input: --id, --slug, PAYLOAD_UPDATE_DOC_ID, or PAYLOAD_UPDATE_PAGE_SLUG')
    }
    if (documentIdInput) rejectPlaceholder(documentIdInput, '--id')

    singlePageDoc = documentIdInput
      ? ((await payload.findByID({
          collection: collectionSlug,
          id: documentIdInput as never,
          depth: 0,
        })) as unknown as Record<string, unknown>)
      : (((await payload.find({
          collection: collectionSlug,
          where: { slug: { equals: documentSlug } } as never,
          limit: 1,
          depth: 0,
        })) as unknown as { docs: Array<Record<string, unknown>> }).docs[0])

    if (!singlePageDoc) throw new Error(`No ${collectionSlug} document found for slug "${documentSlug}".`)

    const documentId = requiredInput(String(singlePageDoc.id || documentIdInput || ''), 'resolved document id')

    if (hasFlag('--list-blocks')) {
      console.log(`${collectionSlug} document id=${documentId} slug=${String(singlePageDoc.slug || '')}`)
      listRichTextBlocks(singlePageDoc)
      return
    }
  }

  const JSDOM = await loadJSDOM()

  const html = fromHtmlEmbedBlocks ? null : getHtml()
  const mainLexicalJson = html
    ? convertHTMLToLexical({
        editorConfig: editorConfigFactory.fromField({ field: mainRichTextField as RichTextField }),
        html,
        JSDOM,
      })
    : null
  const blockLexicalJson = html
    ? convertHTMLToLexical({
        editorConfig: editorConfigFactory.fromField({ field: blockRichTextField as RichTextField }),
        html,
        JSDOM,
      })
    : null

  async function updatePageDoc(existingPageDoc: Record<string, unknown>, requireBlockMatch: boolean): Promise<number> {
    const resolvedDocumentId = requiredInput(String(existingPageDoc.id || ''), 'resolved document id')
    const existingLayout = Array.isArray(existingPageDoc[layoutFieldName]) ? existingPageDoc[layoutFieldName] : []
    const { layout, updatedBlocks } = fromHtmlEmbedBlocks
      ? convertHtmlEmbedBlocksToRichText({
          editorConfigField: blockRichTextField as RichTextField,
          JSDOM,
          layout: existingLayout,
        })
      : selectRichTextBlock(existingLayout, blockLexicalJson, { requireMatch: requireBlockMatch })

    if (updatedBlocks === 0 && requireBlockMatch) {
      throw new Error(`No ${layoutFieldName}.${htmlEmbedBlockSlug}.${htmlEmbedHtmlFieldName} blocks found to convert.`)
    }

    if (updatedBlocks === 0) {
      console.log(
        `Skipped ${collectionSlug} document ${resolvedDocumentId} slug=${String(existingPageDoc.slug || '')}: no matching blocks to convert.`,
      )
      return 0
    }

    if (dryRun) {
      console.log(
        `[dry-run] Would update ${collectionSlug} document ${resolvedDocumentId} slug=${String(existingPageDoc.slug || '')}: ${fromHtmlEmbedBlocks ? 'convert' : 'update'} ${updatedBlocks} block(s).`,
      )
      return updatedBlocks
    }

    const updatedDoc = (await payload.update({
      collection: collectionSlug,
      id: resolvedDocumentId as never,
      context: {
        skipRevalidate: true,
      },
      data: fromHtmlEmbedBlocks
        ? ({
            [layoutFieldName]: layout,
          } as never)
        : ({
            [mainRichTextFieldName]: mainLexicalJson,
            [layoutFieldName]: layout,
          } as never),
      overrideAccess: true,
    })) as { id?: string | number; slug?: string | null }

    console.log(
      `Updated ${collectionSlug} document ${String(updatedDoc.id || resolvedDocumentId)} slug=${String(updatedDoc.slug || existingPageDoc.slug || '')}: ${mainRichTextFieldName} and ${updatedBlocks} ${layoutFieldName}.${richTextBlockSlug}.${richTextBlockFieldName} block(s).`,
    )

    return updatedBlocks
  }

  if (updateAllPages) {
    const pages = await findAllPageDocs(payload)
    let updatedBlocksTotal = 0
    const failures: Array<{ id: string; slug: string; details: string }> = []
    for (const pageDoc of pages) {
      try {
        updatedBlocksTotal += await updatePageDoc(pageDoc, false)
      } catch (error) {
        const id = String(pageDoc.id || '')
        const slug = String(pageDoc.slug || '')
        const details = getErrorDetails(error)
        failures.push({ details, id, slug })
        console.error(`Failed ${collectionSlug} document ${id} slug=${slug}:\n${details}`)

        if (!continueOnError) throw error
      }
    }
    console.log(`Updated ${pages.length} ${collectionSlug} document(s) and ${updatedBlocksTotal} rich text block(s).`)
    if (failures.length > 0) {
      console.log(`Skipped ${failures.length} ${collectionSlug} document(s) due to errors:`)
      for (const failure of failures) {
        console.log(`- id=${failure.id} slug=${failure.slug}`)
      }
    }
    return
  }

  if (!singlePageDoc) throw new Error('Single page document was not resolved.')
  await updatePageDoc(singlePageDoc, true)
}

run()
  .then(() => {
    process.exit(0)
  })
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
