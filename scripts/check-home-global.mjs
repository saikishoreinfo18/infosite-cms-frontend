import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const envPath = path.join(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '')
  }
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
for (const t of ['home_page_unique_ip_accelerators', 'home_page_blocks_html_embed']) {
  const r = await client.query(
    `SELECT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public' AND tablename=$1) AS ok`,
    [t],
  )
  console.log(`${t}: ${r.rows[0].ok ? 'exists' : 'MISSING'}`)
}
await client.end()
