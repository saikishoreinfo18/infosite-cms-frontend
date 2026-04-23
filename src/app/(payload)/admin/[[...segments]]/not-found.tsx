import config from '@/payload.config'
import { NotFoundPage } from '@payloadcms/next/views'
import { importMap } from '../importMap.js'

const configPromise = Promise.resolve(config as any)

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

const NotFound = ({ params, searchParams }: Args) => (
  <NotFoundPage config={configPromise} importMap={importMap} params={params} searchParams={searchParams} />
)

export default NotFound

