import Link from 'next/link'

import { getPayloadClient } from '@/lib/payload'

export async function Footer() {
  const payload = await getPayloadClient()
  const footer = await payload.findGlobal({ slug: 'footer' }).catch(() => null)

  return (
    <footer className="site-shell-footer">
      <div className="shell-container shell-footer-grid">
        {(footer?.columns || []).map((column: any, idx: number) => (
          <div key={`${column.title}-${idx}`}>
            <h3>{column.title}</h3>
            <div className="shell-footer-links">
              {(column.links || []).map((link: any, linkIdx: number) => (
                <Link key={`${link.href}-${linkIdx}`} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="shell-container shell-footer-meta">
        <span>{footer?.copyright || 'Info Services'}</span>
      </div>
    </footer>
  )
}
