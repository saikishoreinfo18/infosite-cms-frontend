/**
 * Unique IP & Accelerators — left nav tabs switch content on click only (no scroll-sync).
 * Uses document-level delegation so clicks keep working after CMS HTML re-injection / client nav.
 */
;(function () {
  function getSection() {
    return document.getElementById('unique-ip')
  }

  function setActiveNav(section, id) {
    section.querySelectorAll('.ip-nav-btn[data-ip-target]').forEach((btn) => {
      const on = btn.getAttribute('data-ip-target') === id
      btn.classList.toggle('active', on)
      if (on) btn.setAttribute('aria-current', 'true')
      else btn.removeAttribute('aria-current')
    })
  }

  function setActivePanel(section, index) {
    const panels = section.querySelectorAll('.ip-showcase-panel')
    panels.forEach((panel, i) => {
      const on = i === index
      panel.classList.toggle('active', on)
      panel.classList.remove('is-stacked')
      panel.setAttribute('aria-hidden', on ? 'false' : 'true')
      panel.style.display = on ? 'block' : 'none'
      if (on) {
        const id = panel.getAttribute('data-ip')
        if (id) setActiveNav(section, id)
      }
    })
  }

  function activateByTarget(section, targetId) {
    const targetPanel = document.getElementById('ip-panel-' + targetId)
    if (!targetPanel || !section.contains(targetPanel)) return false

    const panels = section.querySelectorAll('.ip-showcase-panel')
    const index = Array.from(panels).indexOf(targetPanel)
    if (index < 0) return false

    setActivePanel(section, index)
    if (typeof targetPanel.focus === 'function') {
      targetPanel.focus({ preventScroll: true })
    }
    return true
  }

  function initUniqueIp() {
    const section = getSection()
    if (!section) return

    const panels = section.querySelectorAll('.ip-showcase-panel')
    if (!panels.length) return

    let activeIndex = Array.from(panels).findIndex((panel) => panel.classList.contains('active'))
    if (activeIndex < 0) activeIndex = 0
    setActivePanel(section, activeIndex)
  }

  function onDocumentClick(event) {
    const btn = event.target.closest('#unique-ip .ip-nav-btn[data-ip-target]')
    if (!btn) return

    const section = getSection()
    if (!section || !section.contains(btn)) return

    event.preventDefault()
    event.stopPropagation()

    const targetId = btn.getAttribute('data-ip-target')
    if (targetId) activateByTarget(section, targetId)
  }

  if (!document.documentElement.dataset.uniqueIpBound) {
    document.documentElement.dataset.uniqueIpBound = '1'
    document.addEventListener('click', onDocumentClick, true)
    document.addEventListener('site-content-ready', initUniqueIp)
  }

  initUniqueIp()
  window.initUniqueIp = initUniqueIp

  // Testimonials: enable desktop mouse drag for native horizontal track
  document.querySelectorAll('.testimonials-css-track').forEach((track) => {
    if (track.dataset.dragBound === '1') return
    track.dataset.dragBound = '1'

    let isDown = false
    let startX = 0
    let scrollStart = 0
    let rafId = 0
    let targetScroll = 0

    const onPointerDown = (event) => {
      if (event.pointerType === 'touch') return
      isDown = true
      startX = event.clientX
      scrollStart = track.scrollLeft
      targetScroll = scrollStart
      track.classList.add('is-dragging')
      track.setPointerCapture?.(event.pointerId)
      event.preventDefault()
    }

    const animateScroll = () => {
      if (!isDown) return
      track.scrollLeft += (targetScroll - track.scrollLeft) * 0.22
      rafId = requestAnimationFrame(animateScroll)
    }

    const onPointerMove = (event) => {
      if (!isDown) return
      const dx = event.clientX - startX
      targetScroll = scrollStart - dx * 1.05
      if (!rafId) rafId = requestAnimationFrame(animateScroll)
    }

    const endDrag = () => {
      isDown = false
      track.classList.remove('is-dragging')
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    track.addEventListener('pointerdown', onPointerDown)
    track.addEventListener('pointermove', onPointerMove)
    track.addEventListener('pointerup', endDrag)
    track.addEventListener('pointercancel', endDrag)
    track.addEventListener('pointerleave', endDrag)
  })

  function ensureVideoModalInBody() {
    const modal = document.getElementById('homeVideoModal')
    if (!modal) return
    if (modal.parentElement !== document.body) {
      document.body.appendChild(modal)
    }
  }

  function enhanceYouTubeEmbed(url) {
    if (!url || !/youtube|youtu\.be/i.test(url)) return url
    let embed = String(url).trim()
    try {
      if (/youtu\.be\//i.test(embed)) {
        const id = embed.split('youtu.be/')[1]?.split(/[?&#]/)[0]
        if (id) embed = `https://www.youtube-nocookie.com/embed/${id}`
      } else if (/youtube\.com\/watch/i.test(embed)) {
        const id = new URL(embed).searchParams.get('v')
        if (id) embed = `https://www.youtube-nocookie.com/embed/${id}`
      } else {
        embed = embed
          .replace(/^https?:\/\/(www\.)?youtube\.com\/embed/i, 'https://www.youtube-nocookie.com/embed')
          .replace(/^https?:\/\/(www\.)?youtube-nocookie\.com\/embed/i, 'https://www.youtube-nocookie.com/embed')
      }
      const parsed = new URL(embed)
      parsed.searchParams.set('autoplay', '1')
      parsed.searchParams.set('rel', '0')
      parsed.searchParams.set('modestbranding', '1')
      parsed.searchParams.set('iv_load_policy', '3')
      parsed.searchParams.set('playsinline', '1')
      parsed.searchParams.set('origin', window.location.origin)
      return parsed.toString()
    } catch {
      return embed
    }
  }

  function getVideoModalNodes() {
    return {
      modal: document.getElementById('homeVideoModal'),
      frame: document.getElementById('homeVideoFrame'),
    }
  }

  function closeVideoModal() {
    const { modal, frame } = getVideoModalNodes()
    if (!modal || !frame) return
    modal.classList.remove('is-open')
    modal.setAttribute('aria-hidden', 'true')
    frame.removeAttribute('src')
    document.body.style.overflow = ''
  }

  function openVideoModal(url) {
    const { modal, frame } = getVideoModalNodes()
    if (!modal || !frame) return
    ensureVideoModalInBody()
    frame.setAttribute('src', enhanceYouTubeEmbed(url))
    modal.classList.add('is-open')
    modal.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
  }

  if (!document.documentElement.dataset.homeVideoBound) {
    document.documentElement.dataset.homeVideoBound = '1'

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('.js-video-trigger')
      if (trigger) {
        event.preventDefault()
        event.stopPropagation()
        const videoUrl = trigger.getAttribute('data-video-url')
        if (videoUrl) openVideoModal(videoUrl)
        return
      }

      if (event.target.closest('.js-home-video-close')) {
        event.preventDefault()
        closeVideoModal()
      }
    })

    document.addEventListener('keydown', (event) => {
      const { modal } = getVideoModalNodes()
      if (event.key === 'Escape' && modal?.classList.contains('is-open')) {
        closeVideoModal()
      }
    })
  }
})()
