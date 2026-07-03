import fs from 'fs'
import path from 'path'
import pg from 'pg'

const envPath = path.join(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '')
  }
}

const sql = fs.readFileSync(path.join(process.cwd(), 'scripts/home-structured-schema.sql'), 'utf8')
const statements = sql.split(/\n\n+/).map((s) => s.trim()).filter(Boolean)

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
let ok = 0
let skip = 0
for (const stmt of statements) {
  try {
    await client.query(stmt)
    ok++
  } catch (e) {
    if (['42P07', '42710', '42701', '42P16', '42703'].includes(e.code)) {
      skip++
      continue
    }
    console.error('FAIL:', e.message)
    console.error(stmt.slice(0, 120))
    process.exit(1)
  }
}
console.log(`Applied ${ok}, skipped ${skip}`)
await client.end()
