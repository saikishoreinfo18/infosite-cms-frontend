/**
 * Unique IP & Accelerators — left nav tabs switch content on click only (no scroll-sync).
 * Migrated from inline script in index.php (keeps admin HTML free of <script>).
 */
;(function () {
  const section = document.getElementById('unique-ip')
  if (!section) return
  const panels = section.querySelectorAll('.ip-showcase-panel')
  const navBtns = section.querySelectorAll('.ip-nav-btn[data-ip-target]')

  function setActivePanel(index) {
    panels.forEach((panel, i) => {
      const on = i === index
      panel.classList.toggle('active', on)
      panel.classList.remove('is-stacked')
      if (on) {
        const id = panel.getAttribute('data-ip')
        setActiveNav(id)
      }
    })
  }

  function setActiveNav(id) {
    navBtns.forEach((btn) => {
      const on = btn.getAttribute('data-ip-target') === id
      btn.classList.toggle('active', on)
      if (on) btn.setAttribute('aria-current', 'true')
      else btn.removeAttribute('aria-current')
    })
  }

  navBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault()
      const id = btn.getAttribute('data-ip-target')
      const targetPanel = document.getElementById('ip-panel-' + id)
      if (!targetPanel) return

      const index = Array.from(panels).indexOf(targetPanel)
      setActivePanel(index)
      if (typeof targetPanel.focus === 'function') {
        targetPanel.focus({ preventScroll: true })
      }
    })
  })

  setActivePanel(0)

  // Testimonials: enable desktop mouse drag for native horizontal track
  document.querySelectorAll('.testimonials-css-track').forEach((track) => {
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

  const videoModalEl = document.getElementById('homeVideoModal')
  const videoFrame = document.getElementById('homeVideoFrame')
  if (videoModalEl && videoFrame) {
    const closeVideoModal = () => {
      videoModalEl.classList.remove('is-open')
      videoModalEl.setAttribute('aria-hidden', 'true')
      videoFrame.setAttribute('src', '')
      document.body.style.overflow = ''
    }

    const openVideoModal = (url) => {
      videoFrame.setAttribute('src', url)
      videoModalEl.classList.add('is-open')
      videoModalEl.setAttribute('aria-hidden', 'false')
      document.body.style.overflow = 'hidden'
    }

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('.js-video-trigger')
      if (trigger) {
        event.preventDefault()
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
      if (event.key === 'Escape' && videoModalEl.classList.contains('is-open')) {
        closeVideoModal()
      }
    })
  }
})()
