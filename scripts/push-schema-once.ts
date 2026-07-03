import { pushDevSchema } from '@payloadcms/drizzle'
import type { DrizzleAdapter } from '@payloadcms/drizzle/types'
import { getPayload } from 'payload'

process.env.PAYLOAD_DB_PUSH = 'true'
process.env.PAYLOAD_FORCE_DRIZZLE_PUSH = 'true'
if (process.argv.includes('--home-structured')) {
  process.env.PAYLOAD_HOME_STRUCTURED_BLOCKS = 'true'
}

const { default: config } = await import('../src/payload.config')
const payload = await getPayload({ config })
await pushDevSchema(payload.db as DrizzleAdapter)
await payload.db.destroy?.()
console.log('Schema push complete.')
process.exit(0)
