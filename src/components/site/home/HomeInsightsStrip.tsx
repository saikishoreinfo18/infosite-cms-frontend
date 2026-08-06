import { HomeSectionBadge } from '@/components/site/HomeSectionBadge'

type SideCard = {
  badge?: string
  title?: string
  excerpt?: string
  href?: string
  ctaLabel?: string
}

type Featured = SideCard & {
  image?: unknown
  imageUrl?: string
  ctaLabel?: string
}

export type HomeInsightsStripProps = {
  eyebrow?: string
  title?: string
  lead?: string
  featured?: Featured
  sideCards?: SideCard[]
}

export function HomeInsightsStrip({
  eyebrow = 'INSIGHTS & RESOURCES',
  title = 'Latest Insights & Resources',
  lead = 'Explore our expert insights on AI, Cloud, and Digital Transformation',
  featured,
  sideCards = [],
}: HomeInsightsStripProps) {
  const paperTitle = featured?.title || 'Scalable Cloud Data Lake'
  const paperExcerpt =
    featured?.excerpt ||
    'How we helped Ford migrate to multi-cloud infrastructure, reducing costs by 35% while improving agility and innovation speed.'
  const paperHref = 'https://infoservices-website-assets.s3.us-east-1.amazonaws.com/whitepapers/scalable-cloud-data-lake.pdf'
  const paperImageSrc = '/legacy/images/figma-home/whitepaper-cover.png'
  const paperBadge = featured?.badge || 'Whitepaper'
  const paperCta = featured?.ctaLabel || 'Download Now'

  const firstBlog = sideCards[0]
  const secondBlog = sideCards[1]

  const blog1Title = 'How to Cut AWS AI Costs After Implementation'
  const blog1Excerpt =
    'AWS AI Cost Leaks Draining Your Budget After Implementation and the Structured Fixes for Each One'
  const blog1Href = 'https://www.infoservices.com/blogs/how-to-stop-wasting-money-on-aws-ai-cost-optimisation'
  const blog1Badge = firstBlog?.badge || 'Blog'
  const blog1Cta = 'Keep Reading →'

  const blog2Title = 'AWS Generative AI Implementation: What It Builds, What It Costs, and How Long It Takes'
  const blog2Excerpt = 'Seven Use Cases, Three Cost Tiers, Three Deployment Phases'
  const blog2Href = 'https://www.infoservices.com/blogs/aws-generative-ai-implementation-cost'
  const blog2Badge = secondBlog?.badge || 'Blog'
  const blog2Cta = 'Keep Reading →'

  return (
    <div className="py-4.5 insights-section" data-home-insights-section style={{ background: 'transparent' }}>
      <style suppressHydrationWarning>{`
        .insights-section {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
            position: relative;
            background: transparent !important;
            overflow: hidden;
        }
        .insights-section::before {
            content: '';
            position: absolute;
            top: -120px;
            right: -100px;
            width: 750px;
            height: 750px;
            background: radial-gradient(circle, rgba(67, 24, 115, 0.28) 0%, rgba(30, 58, 138, 0.15) 45%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 0;
        }
        .insights-section .insights-card {
            background: rgba(16, 20, 34, 0.88) !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            border-radius: 24px !important;
            padding: 30px 25px !important;
            min-height: 350px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.4s ease, border-color 0.4s ease;
            backdrop-filter: blur(12px);
        }
        .insights-section .insights-card:hover {
            transform: translateY(-5px);
            border-color: rgba(56, 189, 248, 0.45) !important;
            box-shadow: 0 18px 40px rgba(0, 0, 0, 0.48);
        }
        .insights-section .insights-pill-purple,
        .insights-section .insights-pill-blue {
            display: inline-flex;
            align-items: center;
            padding: 4px 14px;
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.04em;
            color: #38bdf8;
            border: 1px solid rgba(56, 189, 248, 0.45);
            border-radius: 9999px;
            background: rgba(15, 23, 42, 0.6);
            margin-bottom: 10px;
            width: fit-content;
        }
        .insights-section .insights-heading-main {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: clamp(2.3rem, 4.8vw, 3.3rem);
            font-weight: 600 !important;
            line-height: 1.12;
            letter-spacing: -0.035em;
            color: #ffffff !important;
            margin-bottom: 10px;
        }
        .insights-section .insights-subheading-lead {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 1.02rem;
            font-weight: 400;
            line-height: 1.48;
            letter-spacing: -0.005em;
            color: rgba(255, 255, 255, 0.72) !important;
            max-width: 650px;
            margin-bottom: 34px;
        }
        .insights-section .blog-card-title-styled {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 1.48rem !important; /* Perfect ~25px title */
            font-weight: 700 !important;
            line-height: 1.23;
            letter-spacing: -0.02em;
            color: #ffffff !important;
            margin-bottom: 14px;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .insights-section .blog-card-excerpt-styled {
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-size: 0.83rem !important; /* Perfect 13.5px description */
            font-weight: 400;
            line-height: 1.52;
            color: rgba(255, 255, 255, 0.62) !important;
            margin-bottom: 24px;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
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

        .insights-section .insights-inline-link {
            color: #38bdf8 !important;
            font-family: 'Plus Jakarta Sans', sans-serif !important;
            font-weight: 600;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            min-height: 42px; /* Matches Download Now button height for 100% equal baseline */
            gap: 6px;
            font-size: 0.92rem;
            margin-top: auto;
            transition: gap 0.25s ease;
        }
        .insights-section .insights-inline-link:hover { gap: 9px; color: #60a5fa !important; }
        
        .insights-section .large-book-wrapper {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
        }
        .insights-section .large-book-img {
            width: 100%;
            max-width: 178px;
            height: auto;
            max-height: 260px;
            object-fit: contain;
            border-radius: 7px;
            box-shadow: -12px 14px 32px rgba(0, 0, 0, 0.78), 0 5px 16px rgba(0,0,0,0.48);
            transition: transform 0.4s ease, box-shadow 0.4s ease;
        }
        .insights-section .insights-card:hover .large-book-img {
            transform: scale(1.03) rotateY(-3deg);
        }
      `}</style>
      <div className="container py-3.5 position-relative z-2">
        <div className="mb-3.5 text-start">
          <HomeSectionBadge className="mb-2.5">{eyebrow}</HomeSectionBadge>
          <h2 className="insights-heading-main mt-1" data-gsap="textReveal" data-gsap-delay="0.08">
            {title}
          </h2>
          {lead ? <p className="insights-subheading-lead">{lead}</p> : null}
        </div>

        <div className="row g-3.5 align-items-stretch">
          {/* Card 1: Whitepaper Featured */}
          <div className="col-lg-5 col-md-12 mb-3 mb-lg-0" style={{ flex: '0 0 44%', maxWidth: '44%' }}>
            <div
              className="card insights-card h-100 border-0 overflow-hidden shadow-lg p-3.5 d-flex flex-column justify-content-between"
              data-gsap="cardReveal"
              data-gsap-delay="0.08"
              data-gsap-hover="lift"
            >
              <div className="row g-2.5 align-items-center h-100">
                <div className="col-sm-5 col-6 text-center d-flex align-items-center justify-content-center h-100 p-0" style={{ flex: '0 0 45%', maxWidth: '45%' }}>
                  <div className="large-book-wrapper">
                    <img
                      src={paperImageSrc}
                      alt={paperTitle}
                      className="large-book-img"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="col-sm-7 col-6 d-flex flex-column justify-content-between h-100 py-1 ps-2" style={{ flex: '0 0 55%', maxWidth: '55%' }}>
                  <div>
                    <span className="insights-pill-purple">{paperBadge}</span>
                    <h3 className="fw-bold text-white mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '1.32rem', lineHeight: '1.25', letterSpacing: '-0.02em' }}>{paperTitle}</h3>
                    <p className="blog-card-excerpt-styled" style={{ marginBottom: '18px' }}>
                      {paperExcerpt}
                    </p>
                  </div>
                  <a href={paperHref} className="discovery-btn w-100">
                    <span className="cta-spacer" aria-hidden="true">{paperCta}</span>
                    <span className="cta-text-old">{paperCta}</span>
                    <span className="cta-text-new" aria-hidden="true">{paperCta}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Blog (Middle) */}
          <div className="col-lg-3.5 col-md-6 mb-3 mb-md-0" style={{ flex: '0 0 28%', maxWidth: '28%' }}>
            <div
              className="card insights-card h-100 border-0 overflow-hidden shadow-lg p-3.5 d-flex flex-column justify-content-between"
              data-gsap="cardReveal"
              data-gsap-delay="0.08"
              data-gsap-hover="lift"
            >
              <div className="d-flex flex-column">
                <span className="insights-pill-blue">{blog1Badge}</span>
                <h3 className="blog-card-title-styled">{blog1Title}</h3>
                <p className="blog-card-excerpt-styled">
                  {blog1Excerpt}
                </p>
              </div>
              <a href={blog1Href} className="insights-inline-link">
                {blog1Cta}
              </a>
            </div>
          </div>

          {/* Card 3: Blog (Right) */}
          <div className="col-lg-3.5 col-md-6 mb-3 mb-md-0" style={{ flex: '0 0 28%', maxWidth: '28%' }}>
            <div
              className="card insights-card h-100 border-0 overflow-hidden shadow-lg p-3.5 d-flex flex-column justify-content-between"
              data-gsap="cardReveal"
              data-gsap-delay="0.08"
              data-gsap-hover="lift"
            >
              <div className="d-flex flex-column">
                <span className="insights-pill-blue">{blog2Badge}</span>
                <h3 className="blog-card-title-styled">{blog2Title}</h3>
                <p className="blog-card-excerpt-styled">
                  {blog2Excerpt}
                </p>
              </div>
              <a href={blog2Href} className="insights-inline-link">
                {blog2Cta}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
