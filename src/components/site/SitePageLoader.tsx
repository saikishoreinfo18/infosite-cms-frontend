'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

const STATUS_LINES = [
  'Preparing your experience',
  'Loading content',
  'Aligning layout',
  'Almost ready',
]

const MIN_VISIBLE_MS = 450
const MAX_WAIT_MS = 10000
const POLL_MS = 48

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function isMainContentReady(): boolean {
  const main = document.querySelector('main')
  if (!main) return true

  const embeds = main.querySelectorAll<HTMLElement>('.html-embed-root')
  if (!embeds.length) return main.childElementCount > 0

  return Array.from(embeds).every((node) => node.innerHTML.trim().length > 0)
}

export function SitePageLoader() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(true)
  const [progress, setProgress] = useState(8)
  const [statusIndex, setStatusIndex] = useState(0)
  const [exiting, setExiting] = useState(false)
  const runId = useRef(0)
  const shownAt = useRef(0)
  const finishingRef = useRef(false)

  const finish = useCallback(() => {
    if (finishingRef.current) return
    finishingRef.current = true
    setProgress(100)
    setExiting(true)
    window.setTimeout(() => {
      setVisible(false)
      setExiting(false)
      finishingRef.current = false
      document.body.classList.remove('site-page-loading')
      document.body.classList.add('site-page-loaded')
      window.dispatchEvent(new CustomEvent('site-page-ready'))
    }, prefersReducedMotion() ? 0 : 320)
  }, [])

  const dismissEarly = useCallback(() => {
    finish()
  }, [finish])

  useEffect(() => {
    const id = ++runId.current
    shownAt.current = Date.now()
    finishingRef.current = false
    setVisible(true)
    setExiting(false)
    setProgress(8)
    setStatusIndex(0)
    document.body.classList.add('site-page-loading')
    document.body.classList.remove('site-page-loaded')

    let cancelled = false
    let raf = 0
    let progressTimer = 0
    let statusTimer = 0
    let maxTimer = 0

    const bumpProgress = (value: number) => {
      setProgress((prev) => Math.min(96, Math.max(prev, value)))
    }

    const tryFinish = () => {
      if (cancelled || id !== runId.current) return
      const elapsed = Date.now() - shownAt.current
      if (!isMainContentReady() || elapsed < MIN_VISIBLE_MS) return
      finish()
    }

    const onContentReady = () => {
      bumpProgress(72)
      tryFinish()
    }

    const onLoad = () => {
      bumpProgress(88)
      tryFinish()
    }

    document.addEventListener('site-content-ready', onContentReady)
    window.addEventListener('load', onLoad)

    const poll = () => {
      if (cancelled || id !== runId.current) return
      if (isMainContentReady()) bumpProgress(64)
      tryFinish()
      if (!cancelled && id === runId.current) {
        window.setTimeout(poll, POLL_MS)
      }
    }
    poll()

    progressTimer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev
        return prev + (prev < 40 ? 2.4 : prev < 70 ? 1.1 : 0.35)
      })
    }, 120)

    statusTimer = window.setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_LINES.length)
    }, 1400)

    maxTimer = window.setTimeout(() => {
      if (!cancelled && id === runId.current) finish()
    }, MAX_WAIT_MS)

    raf = window.requestAnimationFrame(() => bumpProgress(18))

    return () => {
      cancelled = true
      document.removeEventListener('site-content-ready', onContentReady)
      window.removeEventListener('load', onLoad)
      window.cancelAnimationFrame(raf)
      window.clearInterval(progressTimer)
      window.clearInterval(statusTimer)
      window.clearTimeout(maxTimer)
    }
  }, [pathname, finish])

  if (!visible) return null

  const status = STATUS_LINES[statusIndex]
  const pct = Math.round(progress)

  return (
    <div
      className={`site-page-loader${exiting ? ' site-page-loader--exit' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy={!exiting}
      aria-label={`Loading page, ${pct} percent`}
      onClick={dismissEarly}
      onKeyDown={(e) => {
        if (e.key === 'Escape') dismissEarly()
      }}
      tabIndex={-1}
    >
      <div className="site-page-loader__panel">
        <div className="site-page-loader__ring" aria-hidden="true">
          <svg viewBox="0 0 120 120" className="site-page-loader__svg">
            <defs>
              <linearGradient id="site-loader-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b96ff" />
                <stop offset="100%" stopColor="#9b4dff" />
              </linearGradient>
            </defs>
            <circle className="site-page-loader__track" cx="60" cy="60" r="52" />
            <circle
              className="site-page-loader__arc"
              cx="60"
              cy="60"
              r="52"
              style={{ strokeDashoffset: `${326.7 * (1 - progress / 100)}` }}
            />
          </svg>
          <span className="site-page-loader__pct">{pct}%</span>
          <span className="site-page-loader__orb" />
        </div>
        <p className="site-page-loader__brand">Info Services</p>
        <p className="site-page-loader__status">{status}</p>
        <p className="site-page-loader__hint">Tap anywhere to continue</p>
      </div>
    </div>
  )
}
