import Link from 'next/link'

import { getPayloadClient } from '@/lib/payload'

export async function Header() {
  const payload = await getPayloadClient()
  const navigation = await payload.findGlobal({ slug: 'navigation' }).catch(() => null)

  const items = navigation?.items || [
    { label: 'Capabilities', href: '/capabilities' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'Blogs', href: '/blogs' },
    { label: 'Whitepapers', href: '/whitepapers' },
  ]
  const cta = navigation?.headerCTA || { label: 'Contact', href: '/#contact' }

  return (
    <header className="site-shell-header">
      <div className="shell-container shell-header-bar">
        <Link href="/" className="shell-logo">
          Info Services
        </Link>
        <nav className="shell-nav">
          {items.map((item: { label: string; href: string }, idx: number) => (
            <Link key={`${item.href}-${idx}`} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href={cta.href || '/#contact'} className="shell-cta">
          {cta.label || 'Contact'}
        </Link>
      </div>
    </header>
  )
}
