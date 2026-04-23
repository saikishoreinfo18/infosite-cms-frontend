import type { Metadata } from 'next'

import config from '@/payload.config'
import { generatePageMetadata, RootPage } from '@payloadcms/next/views'
import { importMap } from '../importMap.js'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

const configPromise = Promise.resolve(config as any)

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({
    config: configPromise,
    params,
    searchParams,
  })

const Page = ({ params, searchParams }: Args) => (
  <RootPage config={configPromise} importMap={importMap} params={params} searchParams={searchParams} />
)

export default Page

