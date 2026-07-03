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

process.env.PAYLOAD_MIGRATING = 'true'
process.env.PAYLOAD_DB_PUSH = 'false'
process.env.PAYLOAD_HOME_STRUCTURED_BLOCKS = 'true'

const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config.ts')
const payload = await getPayload({ config })
const home = await payload.findGlobal({ slug: 'homePage', depth: 1 })
const layout = home.layout || []
console.log('Home layout blocks:', layout.length)
layout.forEach((b, i) => console.log(`  ${i + 1}. ${b.blockType}`))
const htmlCount = layout.filter((b) => b.blockType === 'htmlEmbed').length
console.log('htmlEmbed count:', htmlCount)
await payload.db.destroy?.()
