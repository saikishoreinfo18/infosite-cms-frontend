import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'
import { HomeImpactStyles } from './HomeImpactStyles'

type ImpactCard = {
  tag?: string
  metric?: string
  metricIcon?: string
  title?: string
  excerpt?: string
  href?: string
  image?: unknown
  imageUrl?: string
}

export type HomeImpactResourcesProps = {
  eyebrow?: string
  title?: string
  featuredCard?: ImpactCard
  blogCard?: ImpactCard
  useCaseCard?: ImpactCard
  whitepaperCard?: ImpactCard
}

const MAIN_IMG = '/legacy/images/figma-home/impact-card-main.jpg'
const TOP_IMG = '/legacy/images/figma-home/impact-card-top.jpg'
const SMALL1_IMG = '/legacy/images/figma-home/impact-card-small-1.jpg'
const SMALL2_IMG = '/legacy/images/figma-home/impact-card-small-2.jpg'

function FeaturedCard({ card }: { card?: ImpactCard }) {
  const title = card?.title || 'AI Agent for Interviews that Delivers 40% less workload & Faster Scheduling'
  const excerpt =
    'Alex is an AI-driven Level 1 Interview Agent designed to automate the initial stages of the hiring process. It conducts standardized candidate screenings and coordinates interviews, easing the burden on HR teams.'
  
  const tag = card?.tag || 'HI Tech'
  const metric = card?.metric || 'Cost -40%'
  const href = 'https://www.infoservices.com/case-studies/ai-interview-agent-for-smarter-hiring'

  return (
    <div className="col-lg-5 col-md-12 mb-4 mb-lg-0 impact-col-left">
      <div
        className="card impact-card h-100 overflow-hidden border-0 shadow-lg p-0 d-flex flex-column justify-content-between"
        style={{ background: '#101422', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.08)' }}
        data-gsap="cardReveal"
        data-gsap-delay="0.08"
        data-gsap-hover="lift"
      >
        <div>
          <div className="w-100 overflow-hidden" style={{ height: '230px', backgroundColor: '#0b0f19' }}>
            <img
              src={MAIN_IMG}
              alt={title}
              className="w-100 h-100 object-fit-cover"
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="p-4">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span className="impact-pill-outline" style={{ borderRadius: '999px', padding: '4px 14px', border: '1px solid rgba(255,255,255,0.25)', fontSize: '0.78rem', color: '#e2e8f0' }}>{tag}</span>
              <span className="impact-metric" style={{ color: '#38bdf8', fontWeight: 600, fontSize: '0.88rem' }}>
                <i className="bi bi-graph-down-arrow me-1" aria-hidden="true" /> {metric}
              </span>
            </div>
            <h3
              className="fw-bold text-white mb-2"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '1.42rem',
                letterSpacing: '-0.02em',
                lineHeight: '1.25',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </h3>
            {excerpt ? (
              <p
                className="text-white-50 mb-4"
                style={{
                  fontSize: '0.85rem',
                  lineHeight: '1.5',
                  color: 'rgba(255,255,255,0.65)',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {excerpt}
              </p>
            ) : null}
          </div>
        </div>
        <div className="px-4 pb-4 mt-auto">
          <a href={href} className="discovery-btn w-100">
            <span className="cta-spacer" aria-hidden="true">Read Case Study</span>
            <span className="cta-text-old">Read Case Study</span>
            <span className="cta-text-new" aria-hidden="true">Read Case Study</span>
          </a>
        </div>
      </div>
    </div>
  )
}

function BlogBannerCard({ card }: { card?: ImpactCard }) {
  const rawTitle = card?.title || ''
  const title =
    !rawTitle || rawTitle.includes('Bank') || rawTitle.includes('Auto Giant') || rawTitle.includes('Driving')
      ? 'Seamless Transition to Google Cloud Platform for A Multinational Automobile Manufacturer'
      : rawTitle
  const excerpt =
    'In a transformative collaboration, Info Services partnered with the American multinational automobile manufacturer to orchestrate a seamless migration from on-premises and PCF-based applications to the Google Cloud Platform (GCP).'
  const href = 'https://www.infoservices.com/case-studies/gcp'

  return (
    <div
      className="card impact-card overflow-hidden border-0 shadow-lg p-0"
      style={{ background: '#101422', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.08)' }}
      data-gsap="cardReveal"
      data-gsap-delay="0.08"
      data-gsap-hover="lift"
    >
      <div className="row g-0 align-items-center h-100">
        <div className="col-sm-5 h-100">
          <div className="w-100 h-100 overflow-hidden" style={{ minHeight: '190px', backgroundColor: '#0b0f19' }}>
            <img
              src={TOP_IMG}
              className="w-100 h-100 object-fit-cover"
              alt={title}
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
        <div className="col-sm-7 d-flex flex-column justify-content-center h-100 p-4">
          <h3
            className="fw-bold text-white mb-2"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: '1.38rem',
              letterSpacing: '-0.02em',
              lineHeight: '1.25',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </h3>
          <p
            className="text-white-50 mb-3"
            style={{
              fontSize: '0.84rem',
              lineHeight: '1.48',
              color: 'rgba(255,255,255,0.65)',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {excerpt}
          </p>
          <div className="mt-auto">
            <a href={href} className="impact-inline-link fw-bold text-decoration-none" style={{ color: '#38bdf8', fontSize: '0.9rem' }}>
              Explore Story &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

function SmallImpactCard({
  card,
  defaultImg,
  defaultCta,
  fallbackTitle = 'Transforming Decision-Making and Workflow Automation Using Intelligent, Reasoning-Based Agents',
  imageObjectPosition = 'center center',
  customHref,
  fallbackExcerpt,
}: {
  card?: ImpactCard
  defaultImg: string
  defaultCta: string
  fallbackTitle?: string
  imageObjectPosition?: string
  customHref?: string
  fallbackExcerpt?: string
}) {
  const rawTitle = card?.title || ''
  const title = fallbackTitle || rawTitle
  const excerpt = fallbackExcerpt || card?.excerpt || ''
  const href = customHref || card?.href || '/case-studies'

  return (
    <div
      className="card impact-card h-100 overflow-hidden border-0 shadow-lg p-0 d-flex flex-column justify-content-between"
      style={{ background: '#101422', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.08)' }}
      data-gsap="cardReveal"
      data-gsap-delay="0.08"
      data-gsap-hover="lift"
    >
      <div>
        <div className="w-100 overflow-hidden" style={{ height: '160px', backgroundColor: '#0b0f19' }}>
          <img
            src={defaultImg}
            alt={title}
            className="w-100 h-100"
            style={{ objectFit: 'cover', objectPosition: imageObjectPosition }}
            loading="eager"
            decoding="async"
          />
        </div>
        <div className="p-3.5 p-lg-4">
          <h3
            className="fw-bold text-white mb-2"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: '1.18rem',
              letterSpacing: '-0.015em',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </h3>
          {excerpt ? (
            <p
              className="text-white-50 mb-3"
              style={{
                fontSize: '0.82rem',
                lineHeight: '1.45',
                color: 'rgba(255,255,255,0.65)',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {excerpt}
            </p>
          ) : null}
        </div>
      </div>
      <div className="px-3.5 px-lg-4 pb-3.5 pb-lg-4 mt-auto">
        <a href={href} className="impact-inline-link fw-bold text-decoration-none" style={{ color: '#38bdf8', fontSize: '0.88rem' }}>
          {defaultCta} &rarr;
        </a>
      </div>
    </div>
  )
}

export function HomeImpactResources({
  eyebrow = 'RESOURCES',
  title = 'Impact That Matters',
  featuredCard,
  blogCard,
  useCaseCard,
  whitepaperCard,
}: HomeImpactResourcesProps) {
  return (
    <div className="py-5 position-relative impact-section" data-home-impact-section>
      <HomeImpactStyles />
      <style suppressHydrationWarning>{`
        .discovery-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 0.65rem 1.6rem;
          border-radius: 999px;
          border: 1.5px solid transparent;
          background-image: linear-gradient(#0a0e1a, #0a0e1a), linear-gradient(90deg, #d946ef, #38bdf8);
          background-origin: border-box;
          background-clip: padding-box, border-box;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 4px 20px rgba(217, 70, 239, 0.15);
        }
        .discovery-btn .cta-spacer {
          visibility: hidden;
          display: block;
        }
        .discovery-btn .cta-text-old {
          position: absolute;
          inset: -2px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          background: linear-gradient(90deg, #e052f5, #38bdf8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          will-change: transform;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .discovery-btn .cta-text-new {
          position: absolute;
          inset: -2px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          background: linear-gradient(90deg, #e040fb, #00e5ff);
          transform: translateY(100%);
          will-change: transform;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          border-radius: 999px;
        }
        .discovery-btn:hover .cta-text-old {
          transform: translateY(-100%);
        }
        .discovery-btn:hover .cta-text-new {
          transform: translateY(0%);
        }
      `}</style>
      <div className="container position-relative z-2">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
          <div className="mb-3 mb-md-0">
            <HomeSectionBadge className="mb-3">{eyebrow}</HomeSectionBadge>
            <h2 className="home-section-title display-3 mb-0" data-gsap="textReveal" data-gsap-delay="0.08">
              {title}
            </h2>
          </div>
        </div>

        <div className="row g-4 align-items-stretch mt-1 impact-grid">
          <FeaturedCard card={featuredCard} />

          <div className="col-lg-7 d-flex flex-column gap-4 impact-col-right">
            <BlogBannerCard card={blogCard} />

            <div className="row g-4 align-items-stretch">
              <div className="col-md-6 mb-3 mb-md-0">
                <SmallImpactCard
                  card={useCaseCard}
                  defaultImg={SMALL1_IMG}
                  defaultCta="View IoT Solution"
                  fallbackTitle="Scalable & Secure Software-defined Vehicle Infrastructure for an Auto Manufacturer by Info Services"
                  fallbackExcerpt="Info Services collaborated with a multinational automobile company to establish a robust and scalable cloud infrastructure on the Microsoft Azure platform for processing and overseeing data from software-defined vehicles."
                  customHref="https://www.infoservices.com/case-studies/Software-defined-Vehicle-Infrastructure-for-an-Auto-Manufacturer"
                />
              </div>
              <div className="col-md-6 mb-3 mb-md-0">
                <SmallImpactCard
                  card={whitepaperCard}
                  defaultImg={SMALL2_IMG}
                  defaultCta="View IoT Solution"
                  fallbackTitle="Transforming Decision-Making and Workflow Automation Using Intelligent, Reasoning-Based Agents"
                  fallbackExcerpt="This case study highlights the migration of data engineering pipelines from a combination of AWS EMR and Snowflake architecture to a unified Databricks platform."
                  imageObjectPosition="center 35%"
                  customHref="https://www.infoservices.com/case-studies/Transforming-Data-Engineering-with-Databricks-for-a-Leading-Media-and-Entertainment"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
