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
const { rows } = await client.query(`
  SELECT tablename FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename IN ('hero', 'ai_search', 'unique_ip', 'impact_res', 'home_page')
  ORDER BY tablename
`)
console.log(rows.map((r) => r.tablename).join(', ') || '(none)')
await client.end()
