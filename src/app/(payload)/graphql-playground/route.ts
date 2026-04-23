import config from '@/payload.config'
import { GRAPHQL_PLAYGROUND_GET } from '@payloadcms/next/routes'

const configPromise = Promise.resolve(config as any)

export const GET = GRAPHQL_PLAYGROUND_GET(configPromise)

