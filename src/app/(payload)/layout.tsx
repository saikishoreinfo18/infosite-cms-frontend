import type { ReactNode } from 'react'

import config from '@/payload.config'
import '@payloadcms/next/css'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import { importMap } from './admin/importMap.js'

const configPromise = Promise.resolve(config as any)

export default function PayloadLayout({ children }: { children: ReactNode }) {
  const serverFunction = async (args: any) => {
    'use server'

    return handleServerFunctions({
      ...args,
      config: configPromise,
      importMap,
    })
  }

  return (
    <RootLayout config={configPromise} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  )
}

