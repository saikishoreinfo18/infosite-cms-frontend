'use client'

import { useId } from 'react'

export type FaqItem = {
  question?: string | null
  answer?: string | null
}

type Props = {
  eyebrow?: string | null
  title?: string | null
  items?: FaqItem[] | null
  accordionId?: string | null
}

export function FaqSection({ eyebrow, title, items, accordionId }: Props) {
  const reactId = useId().replace(/:/g, '')
  const parentId = accordionId || `sdFaqAccordion-${reactId}`
  const rows = Array.isArray(items)
    ? items.filter((item) => String(item?.question || '').trim() && String(item?.answer || '').trim())
    : []

  if (!rows.length) return null

  return (
    <section className="sd-faq-section">
      <div className="container">
        <div className="sd-sec-head text-center">
          {eyebrow ? (
            <p className="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <h2 className="sd-section-title" data-gsap="textReveal" data-gsap-delay="0.1">
              {title}
            </h2>
          ) : null}
        </div>
        <div className="accordion" id={parentId}>
          {rows.map((item, index) => {
            const collapseId = `${parentId}-item-${index}`
            return (
              <div key={`${item.question}-${index}`} className="accordion-item">
                <h3 className="accordion-header m-0">
                  <button
                    className="accordion-button collapsed"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${collapseId}`}
                    aria-expanded="false"
                    aria-controls={collapseId}
                  >
                    {item.question}
                  </button>
                </h3>
                <div
                  id={collapseId}
                  className="accordion-collapse collapse"
                  data-bs-parent={`#${parentId}`}
                >
                  <div className="accordion-body">{item.answer}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
