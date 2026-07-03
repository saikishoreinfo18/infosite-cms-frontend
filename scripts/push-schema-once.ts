import { getPayload } from 'payload'

process.env.PAYLOAD_DB_PUSH = 'true'
process.env.PAYLOAD_FORCE_DRIZZLE_PUSH = 'true'

const { default: config } = await import('../src/payload.config')
const payload = await getPayload({ config })
await payload.db.destroy?.()
console.log('Schema push complete.')
