import config from '@/payload.config'
import { GRAPHQL_POST } from '@payloadcms/next/routes'

const configPromise = Promise.resolve(config as any)

export const POST = GRAPHQL_POST(configPromise)

