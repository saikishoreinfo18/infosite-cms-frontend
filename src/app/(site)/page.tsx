import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderSections } from '@/components/sections/RenderSections'
import './styles.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const serverUrl = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const apiUrl = `${serverUrl}/api/pages?where[slug][equals]=home&depth=2`
  try {
    const res = await fetch(apiUrl, { 
      cache: 'no-store',
      headers: { 'Bypass-Tunnel-Reminder': 'true' }
    })
    if (res.ok) {
      const data = await res.json()
      const page = data.docs?.[0]
      if (page?.seo) {
        return {
          title: page.seo.title,
          description: page.seo.description,
        }
      }
    }
  } catch (error) {
    console.error('Fetch error:', error)
  }
  return { title: 'Info Services' }
}

export default async function HomePage() {
  const serverUrl = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const apiUrl = `${serverUrl}/api/pages?where[slug][equals]=home&depth=2`
  
  let page = null
  let errorMessage = ''
  try {
    const res = await fetch(apiUrl, { 
      cache: 'no-store',
      headers: { 'Bypass-Tunnel-Reminder': 'true' }
    })
    if (res.ok) {
      const data = await res.json()
      page = data.docs?.[0]
      if (!page) errorMessage = 'API succeeded but returned no documents (docs array empty).'
    } else {
      errorMessage = `Failed to fetch from API: ${res.status} ${res.statusText}`
      console.error(errorMessage)
    }
  } catch (error: any) {
    errorMessage = `Fetch error: ${error?.message || String(error)}`
    console.error(errorMessage)
  }

  if (!page) {
    return (
      <main className="container pt-5 text-white" style={{ paddingTop: '10rem' }}>
        <h1>Connection Error to CMS</h1>
        <p className="text-danger">{errorMessage}</p>
        <p>Tried to connect to: {apiUrl}</p>
      </main>
    )
  }

  const activeLayout = (page as any).homeLayout || (page as any).whoWeAreLayout || []

  return (
    <main className="pt-16">
      <RenderSections layout={activeLayout as never[]} />
    </main>
  )
}
