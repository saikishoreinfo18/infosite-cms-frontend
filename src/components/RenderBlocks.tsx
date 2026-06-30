'use client'

import { HtmlEmbedClient } from '@/components/HtmlEmbedClient'
import { LexicalContent } from '@/components/LexicalContent'
import { CapabilityPortfolio } from '@/components/site/CapabilityPortfolio'
import { InnerPageHero } from '@/components/site/InnerPageHero'
import { getHtmlEmbedMarkup } from '@/lib/blockHtml'
import { resolveAssetUrl, resolveMediaURL } from '@/lib/mediaUrl'
import { publicMediaUrl } from '@/lib/publicAssetPath'

type Block = Record<string, any> & { blockType?: string; id?: string | null }

function keyOf(block: Block, index: number) {
  return block.id || `${block.blockType || 'block'}-${index}`
}

function isAiSearchBlock(block: Block): boolean {
  if (block.blockType === 'aiSearchStrip') return true
  if (block.blockType === 'htmlEmbed') {
    const markup = getHtmlEmbedMarkup(block.html)
    return /figma-search-strip/i.test(markup)
  }
  return false
}

function stripMarkup(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function getLexicalHtmlEmbedHtml(data: unknown): unknown {
  if (!data || typeof data !== 'object') return null

  const root = (data as { root?: { children?: unknown[] } }).root
  const children = Array.isArray(root?.children) ? root.children : []
  if (children.length !== 1) return null

  const child = children[0] as { fields?: { blockType?: unknown; html?: unknown }; type?: unknown }
  if (child?.type !== 'block' || child.fields?.blockType !== 'lexicalHtmlEmbed') return null

  return child.fields.html
}

function TrustedByContent({ block }: { block: Block }) {
  const logos = (block.logos || []) as { label?: string }[]
  const items = logos.length ? [...logos, ...logos] : logos
  return (
    <section className="hero-trusted-by theme-v2-section text-white">
      <div className="container-fluid px-0">
        <p className="trusted-text px-4 px-md-5 mb-0 text-white-50" data-gsap="fadeIn" data-gsap-delay="0.05">
          {block.eyebrow || 'Trusted by'}
        </p>
        <div className="trusted-scroll-container">
          <div className="trusted-logos-track py-3 d-flex align-items-center px-3" aria-hidden="true">
            {items.map((row, i) => (
              <span key={`${row.label}-${i}`} className="fw-bold text-white opacity-75">
                {row.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function RenderBlocks({
  blocks,
  aiSearchEnabled = false,
}: {
  blocks?: Block[] | null
  aiSearchEnabled?: boolean
}) {
  if (!blocks?.length) return null

  return (
    <>
      {blocks.map((block, index) => {
        if (!aiSearchEnabled && isAiSearchBlock(block)) {
          return null
        }
        // Skip trustedByMarquee blocks that were already embedded inside a preceding hero
        if (block.blockType === 'trustedByMarquee' && index > 0 && blocks[index - 1]?.blockType === 'hero') {
          return null
        }
        switch (block.blockType) {
          case 'trustedByMarquee':
            return <TrustedByContent key={keyOf(block, index)} block={block} />
          case 'aiSearchStrip':
            return (
              <section
                key={keyOf(block, index)}
                className="figma-search-strip py-5 position-relative z-3"
                style={{ backgroundColor: '#ffffff' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={publicMediaUrl('/legacy/images/bg-gradient.svg')}
                  alt=""
                  aria-hidden
                  className="figma-search-strip-bg"
                  loading="lazy"
                  decoding="async"
                />
                <div className="container py-4 py-md-5 text-center position-relative figma-search-inner">
                  <h2 className="fw-normal mb-4 px-2 figma-search-heading text-dark" data-gsap="textReveal" data-gsap-delay="0.08">
                    {(block.heading || '').split('\n').map((line: string, li: number) => (
                      <span key={li}>
                        {li > 0 ? <br /> : null}
                        {line}
                      </span>
                    ))}
                  </h2>
                  <form
                    className="figma-ai-search-input-wrap d-flex align-items-center mx-auto"
                    style={{ maxWidth: 720 }}
                    data-gsap="scaleIn"
                    data-gsap-delay="0.16"
                    role="search"
                    action="#"
                  >
                    <div className="figma-search-icon-wrap d-flex align-items-center justify-content-center flex-shrink-0 me-2">
                      <div
                        className="position-relative d-flex align-items-center justify-content-center figma-gear-stack"
                        style={{ width: 32, height: 32 }}
                      >
                        <i className="bi bi-gear-fill position-absolute figma-gear-icon text-secondary" style={{ fontSize: 32 }} />
                        <i
                          className="bi bi-cloud-fill position-absolute z-1 figma-cloud-icon text-primary"
                          style={{ fontSize: '0.72rem', marginTop: 1 }}
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      name="prompt"
                      className="form-control border-0 shadow-none py-2 flex-grow-1 rounded-0 figma-search-field"
                      placeholder={block.placeholder || 'Ask a question'}
                      aria-label="AI search"
                      autoComplete="off"
                    />
                    <div className="d-flex align-items-center px-2">
                      <div className="vr figma-search-vr" />
                    </div>
                    <button
                      type="submit"
                      className="btn d-flex align-items-center justify-content-center flex-shrink-0 me-1 figma-search-btn"
                      aria-label="Search"
                    >
                      <i className="bi bi-search figma-search-icon-mag" />
                    </button>
                  </form>
                </div>
              </section>
            )
          case 'capabilityPortfolio':
            return (
              <CapabilityPortfolio
                key={keyOf(block, index)}
                eyebrow={block.eyebrow}
                title={block.title}
                cards={block.cards}
              />
            )
          case 'htmlEmbed':
            return (
              <div
                key={keyOf(block, index)}
                className={block.fullBleed === false ? 'container py-2' : 'html-embed-fullbleed'}
              >
                <HtmlEmbedClient html={getHtmlEmbedMarkup(block.html)} className="html-embed-root" />
              </div>
            )
          case 'hero': {
            const nextBlock = index + 1 < blocks.length ? blocks[index + 1] : null
            const trustedByBlock = nextBlock?.blockType === 'trustedByMarquee' ? nextBlock : null
            const cleanTitle = stripMarkup(block.title)
            const cleanHighlight = stripMarkup(block.highlight)
            const cleanSubtitle = stripMarkup(block.subtitle)
            const backgroundType: 'video' | 'image' = block.backgroundType === 'image' ? 'image' : 'video'
            const videoUploadUrl = (block.backgroundVideoFile && typeof block.backgroundVideoFile === 'object' && (block.backgroundVideoFile as any).url) || null
            const imageUploadUrl = (block.backgroundImage && typeof block.backgroundImage === 'object' && (block.backgroundImage as any).url) || null
            const imageUploadAlt = (block.backgroundImage && typeof block.backgroundImage === 'object' && (block.backgroundImage as any).alt) || null
            const videoSrc = resolveAssetUrl(
              videoUploadUrl || (typeof block.backgroundVideo === 'string' ? block.backgroundVideo : null),
            )
            const imageSrc = resolveAssetUrl(
              imageUploadUrl || (typeof block.backgroundImageUrl === 'string' ? block.backgroundImageUrl : null),
            )
            return (
              <InnerPageHero
                key={keyOf(block, index)}
                overlay={block.overlay === 'default' ? 'default' : 'v5'}
                breadcrumbs={block.breadcrumbs}
                tag={block.eyebrow}
                title={cleanTitle}
                titleHtml={false}
                titleClass={block.heroTitleClass}
                highlight={cleanHighlight}
                subtitle={cleanSubtitle}
                subtitleHtml={false}
                metaHtml={block.metaHtml}
                backgroundType={backgroundType}
                video={videoSrc}
                image={imageSrc}
                imageAlt={imageUploadAlt}
                ctas={block.ctas}
                trustedBySlot={trustedByBlock ? <TrustedByContent block={trustedByBlock} /> : undefined}
              />
            )
          }
          case 'richText':
            {
              const html = getLexicalHtmlEmbedHtml(block.content)
              if (html) {
                return (
                  <div
                    key={keyOf(block, index)}
                    className={block.fullBleed === false ? 'container py-2' : 'html-embed-fullbleed'}
                  >
                    <HtmlEmbedClient html={getHtmlEmbedMarkup(html)} className="html-embed-root" />
                  </div>
                )
              }
            }
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container prose-block">
                  <LexicalContent data={block.content} />
                </div>
              </section>
            )
          case 'cardGrid':
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container">
                  {block.eyebrow ? <p className="eyebrow theme-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">{block.eyebrow}</p> : null}
                  <h2 className="text-white theme-v2-title" data-gsap="textReveal" data-gsap-delay="0.1">{block.title}</h2>
                  <div className="card-grid theme-v2-card-grid">
                    {(block.cards || []).map((card: any, cardIndex: number) => (
                      <article
                        key={`${card.title}-${cardIndex}`}
                        className="card-panel theme-v2-card"
                        data-gsap="cardReveal"
                        data-gsap-delay={String(Math.min(cardIndex * 0.06, 0.3))}
                        data-gsap-hover="lift"
                      >
                        {card.label ? <p className="eyebrow theme-v2-kicker">{card.label}</p> : null}
                        <h3 className="text-white theme-v2-title">{card.title}</h3>
                        {card.description ? <p className="text-white-50 theme-v2-copy">{card.description}</p> : null}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )
          case 'ctaSection':
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container card-panel theme-v2-card" data-gsap="cardReveal" data-gsap-delay="0.08">
                  {block.eyebrow ? <p className="eyebrow theme-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">{block.eyebrow}</p> : null}
                  <h2 className="text-white theme-v2-title" data-gsap="textReveal" data-gsap-delay="0.1">{block.title}</h2>
                  {block.body ? <p className="text-white-50 theme-v2-copy">{block.body}</p> : null}
                </div>
              </section>
            )
          case 'faq':
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container">
                  {block.title ? <h2 className="text-white theme-v2-title" data-gsap="textReveal" data-gsap-delay="0.08">{block.title}</h2> : null}
                  <div className="faq-list theme-v2-card-grid">
                    {(block.items || []).map((item: any, itemIndex: number) => (
                      <article
                        key={`${item.question}-${itemIndex}`}
                        className="card-panel theme-v2-card"
                        data-gsap="cardReveal"
                        data-gsap-delay={String(Math.min(itemIndex * 0.06, 0.3))}
                      >
                        <h3 className="text-white theme-v2-title">{item.question}</h3>
                        <p className="text-white-50 theme-v2-copy">{item.answer}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )
          case 'testimonialRow':
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container">
                  {block.title ? <h2 className="text-white theme-v2-title" data-gsap="textReveal" data-gsap-delay="0.08">{block.title}</h2> : null}
                  <div className="card-grid theme-v2-card-grid">
                    {(block.items || []).map((item: any, itemIndex: number) => (
                      <article
                        key={`${item.name}-${itemIndex}`}
                        className="card-panel theme-v2-card"
                        data-gsap="cardReveal"
                        data-gsap-delay={String(Math.min(itemIndex * 0.06, 0.3))}
                      >
                        <p className="text-white-50">"{item.quote}"</p>
                        <strong className="text-white">{item.name}</strong>
                        {item.role ? <p className="text-white-50">{item.role}</p> : null}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )
          case 'logoGrid':
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container">
                  {block.title ? <h2 className="text-white theme-v2-title" data-gsap="textReveal" data-gsap-delay="0.08">{block.title}</h2> : null}
                  <div className="logo-grid sd-partners-row">
                    {(block.items || []).map((item: any, itemIndex: number) => {
                      const logoUrl = resolveMediaURL(item.logo)
                      return (
                        <div
                          key={`${item.name}-${itemIndex}`}
                          className="card-panel theme-v2-card text-white partner-logo-card"
                          data-gsap="scaleIn"
                          data-gsap-delay={String(Math.min(itemIndex * 0.04, 0.24))}
                        >
                          {logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={logoUrl} alt={item.name || 'Partner logo'} className="partner-logo-card__img" loading="lazy" />
                          ) : (
                            item.name
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
          case 'tabbedServices':
            return (
              <section key={keyOf(block, index)} className="section theme-v2-section text-white">
                <div className="container">
                  <h2 className="text-white theme-v2-title" data-gsap="textReveal" data-gsap-delay="0.08">{block.title}</h2>
                  <div className="card-grid theme-v2-card-grid">
                    {(block.tabs || []).map((tab: any, tabIndex: number) => (
                      <article
                        key={`${tab.label}-${tabIndex}`}
                        className="card-panel theme-v2-card"
                        data-gsap="cardReveal"
                        data-gsap-delay={String(Math.min(tabIndex * 0.06, 0.3))}
                        data-gsap-hover="lift"
                      >
                        <p className="eyebrow theme-v2-kicker">{tab.label}</p>
                        <h3 className="text-white theme-v2-title">{tab.title}</h3>
                        <p className="text-white-50 theme-v2-copy">{tab.body}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )
          default:
            return null
        }
      })}
    </>
  )
}
