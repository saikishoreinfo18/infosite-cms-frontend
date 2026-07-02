import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'
import { resolveBlockMediaUrl } from '@/lib/blockMedia'

type Testimonial = {
  quoteTitle?: string
  quote?: string
  author?: string
  avatar?: unknown
  avatarUrl?: string
}

export type HomeTestimonialsProps = {
  eyebrow?: string
  title?: string
  items?: Testimonial[]
}

export function HomeTestimonials({
  eyebrow = 'TESTIMONIALS',
  title = 'Hear it from our Clients',
  items = [],
}: HomeTestimonialsProps) {
  return (
    <div className="py-5 testimonials-section">
      <div className="container py-4">
        <div className="mb-4">
          <HomeSectionBadge>{eyebrow}</HomeSectionBadge>
          <h2 className="home-section-title display-5 mb-4" data-gsap="textReveal" data-gsap-delay="0.08">
            {title}
          </h2>
        </div>
        <div className="testimonials-css-track" role="list" aria-label="Client testimonials">
          {items.map((item, i) => {
            const avatarSrc = resolveBlockMediaUrl(item.avatar as never, item.avatarUrl)
            return (
              <div key={`${item.author}-${i}`} className="testimonial-css-slide" role="listitem">
                <div
                  className="rounded-4 p-4 testimonial-quote-card h-100"
                  data-gsap="cardReveal"
                  data-gsap-delay="0.08"
                  data-gsap-hover="lift"
                >
                  <span className="text-white fs-2 lh-1 d-block mb-2 testimonial-quote-mark">&ldquo;</span>
                  {item.quoteTitle ? <h3 className="h6 fw-bold text-white mb-3">{item.quoteTitle}</h3> : null}
                  {item.quote ? <p className="text-white-50 small mb-4">&ldquo;{item.quote}&rdquo;</p> : null}
                  <div className="d-flex align-items-center gap-3 pt-3 mt-auto border-top border-secondary border-opacity-25">
                    <div className="rounded-circle flex-shrink-0 bg-secondary bg-opacity-25 testimonial-avatar-wrap">
                      {avatarSrc ? <img src={avatarSrc} alt="" /> : null}
                    </div>
                    <span className="fw-bold text-white">{item.author}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
