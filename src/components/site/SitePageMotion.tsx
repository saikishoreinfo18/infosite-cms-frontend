'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const MAX_REVEALS = 72
const MAX_COUNTERS = 24
const MAX_HOVERS = 48
const OBSERVER_OPTIONS = { root: null, rootMargin: '0px 0px -28% 0px', threshold: 0.08 }

type MotionType = 'fadeIn' | 'textReveal' | 'cardReveal' | 'scaleIn' | 'countUp'

let gsapPromise: Promise<typeof import('gsap').default> | null = null

function loadGsap() {
  if (!gsapPromise) gsapPromise = import('gsap').then((m) => m.default)
  return gsapPromise
}

function isEligiblePath(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/blogs' || path.startsWith('/blogs/tag/') || path.startsWith('/blogs/author/')) return true
  if (path.startsWith('/blogs/')) return false

  if (path === '/case-studies') return true
  if (path.startsWith('/case-studies/')) return false

  if (path === '/whitepapers') return true
  if (path.startsWith('/whitepapers/')) return false

  return true
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function readNumber(el: HTMLElement, attr: string, fallback: number) {
  const raw = el.getAttribute(attr)
  if (!raw) return fallback
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) ? parsed : fallback
}

function parseMetric(raw: string) {
  const text = raw.replace(/\u200b|\ufeff/g, '').trim()
  const match = text.match(/^(\D*?)([-+]?[\d,]*\.?\d+)(.*)$/)
  if (!match) return null

  const numeric = match[2].replace(/,/g, '')
  const end = Number.parseFloat(numeric)
  if (!Number.isFinite(end)) return null

  const dot = numeric.indexOf('.')
  return {
    prefix: match[1] || '',
    end,
    suffix: match[3] || '',
    decimals: dot === -1 ? 0 : numeric.slice(dot + 1).length,
  }
}

function formatMetric(value: number, decimals: number, end: number) {
  if (Number.isInteger(end) && decimals === 0) return String(Math.round(value))
  return value.toFixed(Math.min(decimals, 3))
}

function isShell(el: HTMLElement) {
  return el.tagName === 'MAIN' || el.tagName === 'SECTION'
}

function isUnsafeRevealTarget(el: HTMLElement) {
  if (el.closest('.sd-approach-v2-stephead:not(.active)')) return true

  if (
    el.classList.contains('html-embed-fullbleed') ||
    el.classList.contains('html-embed-root') ||
    el.classList.contains('cms-page-content') ||
    el.classList.contains('legacy-main-body') ||
    el.classList.contains('prose-block')
  ) {
    return true
  }

  const rect = el.getBoundingClientRect()
  if (rect.height > window.innerHeight * 0.82) return true

  return el.querySelectorAll('[data-gsap]').length > 8
}

function isButtonLike(el: HTMLElement) {
  return (
    el.matches('a, button') &&
    (el.classList.contains('v5-btn-primary') ||
      el.classList.contains('v5-btn-outline') ||
      el.classList.contains('v5-btn-sm') ||
      el.classList.contains('motion-cta-button'))
  )
}

function pushUnique(list: HTMLElement[], seen: Set<HTMLElement>, el: HTMLElement) {
  if (seen.has(el) || isShell(el) || isUnsafeRevealTarget(el)) return
  if (el.dataset.gsapState === 'done') return
  if (el.offsetWidth < 2 && el.offsetHeight < 2) return
  seen.add(el)
  list.push(el)
}

function hasAnimatedAncestor(el: HTMLElement) {
  if (isButtonLike(el)) return false
  const ancestor = el.parentElement?.closest<HTMLElement>('[data-gsap]')
  if (!ancestor || ancestor === el) return false
  const ancestorType = ancestor.getAttribute('data-gsap')
  return ancestorType !== 'countUp'
}

function enhanceOutlineButtons(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.v5-btn-outline').forEach((btn) => {
    if (btn.dataset.v5OutlineEnhanced === '1') return

    const existingOld = btn.querySelector<HTMLElement>('.v5-btn-label-old')
    const existingFill = btn.querySelector<HTMLElement>('.v5-btn-label-fill')
    if (existingOld && existingFill) {
      btn.dataset.v5OutlineEnhanced = '1'
      return
    }

    const rawTextNodes = Array.from(btn.childNodes).filter(
      (n): n is Text => n.nodeType === Node.TEXT_NODE && Boolean(n.textContent?.trim()),
    )
    const rawLabel = rawTextNodes
      .map((n) => n.textContent || '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()

    const existingSpanLabel = btn.querySelector<HTMLElement>(
      'span.v5-btn-label, span:not(.v5-btn-label-fill):not(.v5-btn-label-old)',
    )
    const fallbackLabel = existingSpanLabel?.textContent?.trim() || ''
    const label = rawLabel || fallbackLabel
    if (!label) return

    rawTextNodes.forEach((n) => n.remove())

    const old = existingSpanLabel || document.createElement('span')
    old.className = 'v5-btn-label-old'
    old.textContent = label

    if (!existingSpanLabel) {
      const firstIcon = btn.querySelector<HTMLElement>('i, svg, .bi')
      if (firstIcon && firstIcon.parentElement === btn) btn.insertBefore(old, firstIcon)
      else btn.insertBefore(old, btn.firstChild)
    }

    if (!existingFill) {
      const fill = document.createElement('span')
      fill.className = 'v5-btn-label-fill'
      fill.textContent = label
      fill.setAttribute('aria-hidden', 'true')
      btn.appendChild(fill)
    }

    btn.dataset.v5OutlineEnhanced = '1'
  })
}

function collectTargets(root: HTMLElement) {
  const reveal: HTMLElement[] = []
  const counters: HTMLElement[] = []
  const hover: HTMLElement[] = []
  const seenReveal = new Set<HTMLElement>()
  const seenCounters = new Set<HTMLElement>()
  const seenHover = new Set<HTMLElement>()

  root.querySelectorAll<HTMLElement>('[data-gsap]').forEach((el) => {
    const type = (el.getAttribute('data-gsap') || '').trim()
    if (type === 'countUp') pushUnique(counters, seenCounters, el)
    else if (!hasAnimatedAncestor(el)) pushUnique(reveal, seenReveal, el)
  })

  root.querySelectorAll<HTMLElement>('[data-gsap-hover="lift"]').forEach((el) => {
    if (hover.length >= MAX_HOVERS) return
    pushUnique(hover, seenHover, el)
  })

  return {
    reveal: reveal.slice(0, MAX_REVEALS),
    counters: counters.slice(0, MAX_COUNTERS),
    hover,
  }
}

function motionTypeFor(el: HTMLElement): MotionType {
  const explicit = el.getAttribute('data-gsap') as MotionType | null
  return explicit || 'fadeIn'
}

function initialVars(type: MotionType) {
  if (type === 'textReveal') {
    return { autoAlpha: 0, y: 12, clipPath: 'inset(0 0 18% 0)', willChange: 'opacity, transform, clip-path' }
  }

  if (type === 'scaleIn') {
    return { autoAlpha: 0, y: 8, scale: 0.985, willChange: 'opacity, transform' }
  }

  if (type === 'cardReveal') {
    return { autoAlpha: 0, y: 14, scale: 0.992, willChange: 'opacity, transform' }
  }

  return { autoAlpha: 0, y: 10, willChange: 'opacity, transform' }
}

function finalVars(type: MotionType, duration: number, delay: number) {
  const base = {
    autoAlpha: 1,
    y: 0,
    scale: 1,
    duration,
    delay,
    ease: 'power3.out',
    force3D: true,
    overwrite: 'auto' as const,
    clearProps: type === 'textReveal' ? 'willChange,clipPath' : 'willChange',
  }

  if (type === 'textReveal') return { ...base, clipPath: 'inset(0 0 0% 0)' }
  return base
}

function isInsideTriggerZone(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  return rect.top < window.innerHeight * 0.72 && rect.bottom > window.innerHeight * 0.05
}

export function SitePageMotion() {
  const pathname = usePathname()

  useEffect(() => {
    if (!isEligiblePath(pathname) || prefersReducedMotion()) return

    let cancelled = false
    const cleanups: Array<() => void> = []
    let rescanId: number | undefined
    let wiring = false
    const wiredReveal = new WeakSet<HTMLElement>()
    const wiredCounters = new WeakSet<HTMLElement>()
    const wiredHover = new WeakSet<HTMLElement>()

    const dispose = () => {
      while (cleanups.length) cleanups.pop()?.()
    }

    const wire = () => {
      if (cancelled || wiring) return
      wiring = true

      void loadGsap().then((gsap) => {
        wiring = false
        if (cancelled) return

        const bodyRoot = document.body
        if (bodyRoot) enhanceOutlineButtons(bodyRoot)

        const root = document.querySelector<HTMLElement>('main')
        if (!root) return

        const targets = collectTargets(root)
        const reveal = targets.reveal.filter((el) => {
          if (wiredReveal.has(el)) return false
          wiredReveal.add(el)
          return true
        })
        const counters = targets.counters.filter((el) => {
          if (wiredCounters.has(el)) return false
          wiredCounters.add(el)
          return true
        })
        const hover = targets.hover.filter((el) => {
          if (wiredHover.has(el)) return false
          wiredHover.add(el)
          return true
        })

        reveal.forEach((el) => gsap.set(el, initialVars(motionTypeFor(el))))

        const revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return
              revealObserver.unobserve(entry.target)

              const el = entry.target
              const type = motionTypeFor(el)
              const delay = readNumber(el, 'data-gsap-delay', 0)
              const duration = readNumber(el, 'data-gsap-duration', type === 'textReveal' ? 0.54 : 0.56)

              gsap.to(el, {
                ...finalVars(type, duration, delay),
                onComplete: () => {
                  el.dataset.gsapState = 'done'
                },
              })
            })
          },
          OBSERVER_OPTIONS,
        )

        const counterObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return
              counterObserver.unobserve(entry.target)

              const el = entry.target
              const parsed = parseMetric(el.textContent || '')
              if (!parsed) return

              const original = el.textContent || ''
              const proxy = { value: 0 }
              let lastWrite = 0
              const delay = readNumber(el, 'data-gsap-delay', 0)
              const duration = Math.min(readNumber(el, 'data-gsap-duration', 0.85), 0.95)

              gsap.fromTo(
                proxy,
                { value: 0 },
                {
                  value: parsed.end,
                  duration,
                  delay,
                  ease: 'power2.out',
                  onUpdate: () => {
                    const now = performance.now()
                    if (now - lastWrite < 70 && proxy.value < parsed.end * 0.995) return
                    lastWrite = now
                    el.textContent = `${parsed.prefix}${formatMetric(proxy.value, parsed.decimals, parsed.end)}${parsed.suffix}`
                  },
                  onComplete: () => {
                    el.textContent = original
                  },
                },
              )
            })
          },
          OBSERVER_OPTIONS,
        )

        reveal.forEach((el) => {
          revealObserver.observe(el)
          if (isInsideTriggerZone(el)) {
            requestAnimationFrame(() => {
              if (!wiredReveal.has(el) || el.dataset.gsapState === 'done') return
              revealObserver.unobserve(el)
              const type = motionTypeFor(el)
              const delay = readNumber(el, 'data-gsap-delay', 0)
              const duration = readNumber(el, 'data-gsap-duration', type === 'textReveal' ? 0.54 : 0.56)
              gsap.to(el, {
                ...finalVars(type, duration, delay),
                onComplete: () => {
                  el.dataset.gsapState = 'done'
                },
              })
            })
          }
        })
        counters.forEach((el) => counterObserver.observe(el))

        hover.forEach((card) => {
          const media = card.querySelector<HTMLElement>('img, .parallax-visual-container, .sd-industry-icon-box')
          const enter = () => {
            gsap.to(card, { y: -2, duration: 0.24, ease: 'power3.out', force3D: true, overwrite: 'auto' })
            if (media) gsap.to(media, { scale: 1.01, duration: 0.3, ease: 'power3.out', overwrite: 'auto' })
          }
          const leave = () => {
            gsap.to(card, { y: 0, duration: 0.28, ease: 'power3.out', force3D: true, overwrite: 'auto' })
            if (media) gsap.to(media, { scale: 1, duration: 0.3, ease: 'power3.out', overwrite: 'auto' })
          }

          card.addEventListener('mouseenter', enter)
          card.addEventListener('mouseleave', leave)
          card.addEventListener('focusin', enter)
          card.addEventListener('focusout', leave)
          cleanups.push(() => {
            gsap.killTweensOf(card)
            if (media) gsap.killTweensOf(media)
            card.removeEventListener('mouseenter', enter)
            card.removeEventListener('mouseleave', leave)
            card.removeEventListener('focusin', enter)
            card.removeEventListener('focusout', leave)
          })
        })

        cleanups.push(() => {
          revealObserver.disconnect()
          counterObserver.disconnect()
          gsap.killTweensOf([...reveal, ...counters])
        })
      })
    }

    const scheduleRescan = () => {
      if (rescanId !== undefined) window.clearTimeout(rescanId)
      rescanId = window.setTimeout(() => {
        rescanId = undefined
        wire()
      }, 220)
    }

    document.addEventListener('site-content-ready', scheduleRescan)
    document.addEventListener('site-page-ready', scheduleRescan)
    const bootId = window.setTimeout(wire, 0)

    return () => {
      cancelled = true
      window.clearTimeout(bootId)
      if (rescanId !== undefined) window.clearTimeout(rescanId)
      document.removeEventListener('site-content-ready', scheduleRescan)
      document.removeEventListener('site-page-ready', scheduleRescan)
      dispose()
    }
  }, [pathname])

  return null
}
