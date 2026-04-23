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
})()
