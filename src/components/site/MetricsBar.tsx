'use client'

export type MetricsBarItem = {
  value?: string | null
  label?: string | null
  description?: string | null
}

type Props = {
  items?: MetricsBarItem[] | null
}

export function MetricsBar({ items }: Props) {
  const rows = Array.isArray(items) ? items.filter((i) => String(i?.value || '').trim() && String(i?.label || '').trim()) : []
  if (!rows.length) return null

  return (
    <section className="sd-metrics-bar">
      <div className="container">
        <div className="sd-metrics-grid">
          {rows.map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="sd-metric"
              data-gsap="scaleIn"
              data-gsap-delay={String(Math.min(idx * 0.05, 0.2))}
            >
              <span className="sd-metric-val" data-gsap="countUp">
                {item.value}
              </span>
              <span className="sd-metric-key">{item.label}</span>
              {item.description ? <p className="sd-metric-desc">{item.description}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
