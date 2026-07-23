/**
 * Fast local/UAT mojibake + industry-flag repair via raw Postgres (no Payload ORM).
 *
 * Usage:
 *   pnpm exec tsx src/scripts/fixLocalDbContent.ts
 *   pnpm exec tsx src/scripts/fixLocalDbContent.ts --apply
 */
import fs from 'node:fs'
import path from 'node:path'

import pg from 'pg'

import { fixMojibakeHtml, fixMojibakeText } from '@/lib/fixMojibake'

function loadDotEnv(): void {
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue
    const i = line.indexOf('=')
    if (i <= 0) continue
    const key = line.slice(0, i).trim()
    if (process.env[key]) continue
    let val = line.slice(i + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    process.env[key] = val
  }
}

loadDotEnv()

const apply = process.argv.includes('--apply')
const dryRun = !apply

function hasMojibake(value: string): boolean {
  return /â€|Â©|Â®|Â·|Â€|Â |Â­|â€¢|â€¦/.test(value)
}

async function main() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set (check payload-site/.env)')
  }

  const client = new pg.Client({ connectionString })
  await client.connect()

  try {
    const pagesCount = await client.query<{ n: string }>('SELECT count(*)::text AS n FROM pages')
    console.log(`[local-db] connected — ${pagesCount.rows[0]?.n || 0} pages`)

    // --- htmlEmbed blocks ---
    const embeds = await client.query<{ id: string; html: string | null }>(
      `SELECT id, html FROM pages_blocks_html_embed WHERE html IS NOT NULL`,
    )
    let embedHits = 0
    for (const row of embeds.rows) {
      const html = row.html || ''
      if (!hasMojibake(html)) continue
      const next = fixMojibakeHtml(html)
      if (next === html) continue
      embedHits += 1
      if (!dryRun) {
        await client.query(`UPDATE pages_blocks_html_embed SET html = $1 WHERE id = $2`, [next, row.id])
      }
    }
    console.log(`[local-db] htmlEmbed ${dryRun ? 'would update' : 'updated'}: ${embedHits}/${embeds.rows.length}`)

    // --- pages.main_content ---
    const mains = await client.query<{ id: number; main_content: string | null }>(
      `SELECT id, main_content FROM pages WHERE main_content IS NOT NULL AND main_content <> ''`,
    )
    let mainHits = 0
    for (const row of mains.rows) {
      const html = row.main_content || ''
      if (!hasMojibake(html)) continue
      const next = fixMojibakeHtml(html)
      if (next === html) continue
      mainHits += 1
      if (!dryRun) {
        await client.query(`UPDATE pages SET main_content = $1 WHERE id = $2`, [next, row.id])
      }
    }
    console.log(`[local-db] pages.main_content ${dryRun ? 'would update' : 'updated'}: ${mainHits}`)

    // --- approach / panel text columns that often show mojibake ---
    const textCols = [
      'dynamic_sections_industry_focus_title',
      'dynamic_sections_industry_focus_subtitle',
      'dynamic_sections_industry_panel_tag',
      'dynamic_sections_industry_panel_title',
      'dynamic_sections_industry_panel_lead',
      'dynamic_sections_industry_panel_bullets',
      'title',
    ] as const
    let pageTextHits = 0
    for (const col of textCols) {
      const rows = await client.query<{ id: number; value: string | null }>(
        `SELECT id, ${col} AS value FROM pages WHERE ${col} IS NOT NULL AND ${col}::text <> ''`,
      )
      for (const row of rows.rows) {
        const value = String(row.value || '')
        if (!hasMojibake(value)) continue
        const next = fixMojibakeText(value)
        if (next === value) continue
        pageTextHits += 1
        if (!dryRun) {
          await client.query(`UPDATE pages SET ${col} = $1 WHERE id = $2`, [next, row.id])
        }
      }
    }
    console.log(`[local-db] pages text fields ${dryRun ? 'would update' : 'updated'}: ${pageTextHits}`)

    // --- footer copyright ---
    let footerHits = 0
    const footer = await client.query<{ id: number; copyright: string | null }>(
      `SELECT id, copyright FROM footer LIMIT 1`,
    )
    if (footer.rows[0]?.copyright && hasMojibake(footer.rows[0].copyright)) {
      const next = fixMojibakeText(footer.rows[0].copyright)
      if (next !== footer.rows[0].copyright) {
        footerHits = 1
        console.log(`[local-db] footer copyright: ${JSON.stringify(footer.rows[0].copyright)} -> ${JSON.stringify(next)}`)
        if (!dryRun) {
          await client.query(`UPDATE footer SET copyright = $1 WHERE id = $2`, [next, footer.rows[0].id])
        }
      }
    } else {
      console.log(`[local-db] footer copyright ok: ${JSON.stringify(footer.rows[0]?.copyright)}`)
    }

    // --- blog titles/excerpts + lexical string nodes ---
    let blogHits = 0
    const blogs = await client.query<{ id: number; title: string | null; excerpt: string | null; content: unknown }>(
      `SELECT id, title, excerpt, content FROM blog_posts`,
    )

    function walkJson(node: unknown): { node: unknown; changed: boolean } {
      if (typeof node === 'string') {
        if (!hasMojibake(node)) return { node, changed: false }
        const next = fixMojibakeText(node)
        return { node: next, changed: next !== node }
      }
      if (Array.isArray(node)) {
        let changed = false
        const next = node.map((item) => {
          const walked = walkJson(item)
          if (walked.changed) changed = true
          return walked.node
        })
        return { node: next, changed }
      }
      if (node && typeof node === 'object') {
        let changed = false
        const out: Record<string, unknown> = {}
        for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
          const walked = walkJson(value)
          out[key] = walked.node
          if (walked.changed) changed = true
        }
        return { node: out, changed }
      }
      return { node, changed: false }
    }

    for (const row of blogs.rows) {
      const patch: Record<string, unknown> = {}
      if (row.title && hasMojibake(row.title)) {
        const next = fixMojibakeText(row.title)
        if (next !== row.title) patch.title = next
      }
      if (row.excerpt && hasMojibake(row.excerpt)) {
        const next = fixMojibakeText(row.excerpt)
        if (next !== row.excerpt) patch.excerpt = next
      }
      if (row.content) {
        const walked = walkJson(row.content)
        if (walked.changed) patch.content = walked.node
      }
      if (!Object.keys(patch).length) continue
      blogHits += 1
      if (!dryRun) {
        const sets: string[] = []
        const vals: unknown[] = []
        let i = 1
        for (const [key, value] of Object.entries(patch)) {
          if (key === 'content') {
            sets.push(`content = $${i}::jsonb`)
            vals.push(JSON.stringify(value))
          } else {
            sets.push(`${key} = $${i}`)
            vals.push(value)
          }
          i += 1
        }
        vals.push(row.id)
        await client.query(`UPDATE blog_posts SET ${sets.join(', ')} WHERE id = $${i}`, vals)
      }
    }
    console.log(`[local-db] blog_posts ${dryRun ? 'would update' : 'updated'}: ${blogHits}/${blogs.rows.length}`)


    // --- industry / approach CMS flags ---
    const flagSql = `
      UPDATE pages SET
        dynamic_sections_industry_focus_enabled = true,
        dynamic_sections_industry_focus_use_cms_content = true
      WHERE (
        slug LIKE 'capability/%'
        OR slug LIKE 'technology/%'
        OR slug LIKE 'aws/%'
        OR slug IN ('in/chennai','us/detroit','us/detroit/ai-and-ml-services','us/detroit/azure-services','us/detroit/databricks-services','us/detroit/gcp-services')
      )
      AND COALESCE(dynamic_sections_industry_focus_use_cms_content, false) = false
    `
    const approachSql = `
      UPDATE pages SET dynamic_sections_approach_use_cms_content = true
      WHERE COALESCE(dynamic_sections_approach_use_cms_content, false) = false
        AND id IN (
          SELECT DISTINCT _parent_id FROM pages_blocks_html_embed
          WHERE html ILIKE '%sd-approach-v2%'
        )
    `

    if (dryRun) {
      const industryWould = await client.query<{ n: string }>(`
        SELECT count(*)::text AS n FROM pages
        WHERE (
          slug LIKE 'capability/%'
          OR slug LIKE 'technology/%'
          OR slug LIKE 'aws/%'
          OR slug IN ('in/chennai','us/detroit','us/detroit/ai-and-ml-services','us/detroit/azure-services','us/detroit/databricks-services','us/detroit/gcp-services')
        )
        AND COALESCE(dynamic_sections_industry_focus_use_cms_content, false) = false
      `)
      console.log(`[local-db] industry flags would update: ${industryWould.rows[0]?.n || 0}`)
    } else {
      const industry = await client.query(flagSql)
      const approach = await client.query(approachSql)
      console.log(
        `[local-db] industry flags updated: ${industry.rowCount || 0}; approach flags updated: ${approach.rowCount || 0}`,
      )
    }

    console.log(
      dryRun
        ? '[local-db] Dry run complete. Re-run with --apply to save.'
        : '[local-db] Apply complete. Restart `pnpm dev` and smoke-test locally.',
    )
  } finally {
    await client.end()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
