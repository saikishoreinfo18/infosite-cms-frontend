/**
 * Services landing (industry pills) + service detail / Databricks implementation tabs.
 * Migrated from inline scripts in services.php, service-detail.php, databricks.php.
 */
;(function () {
  function wireIndustryTabs() {
    const tabBtns = document.querySelectorAll('.industry-tab-btn')
    const contentPanes = document.querySelectorAll('.industry-content-pane')
    if (!tabBtns.length || !contentPanes.length) return

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const industryId = btn.getAttribute('data-industry-id')
        tabBtns.forEach((b) => b.classList.remove('active'))
        btn.classList.add('active')
        contentPanes.forEach((pane) => {
          pane.classList.remove('active')
          if (pane.id === 'industry-' + industryId) {
            pane.classList.add('active')
          }
        })
      })
    })

    const hash = window.location.hash
    if (hash && hash.startsWith('#industry-')) {
      const id = hash.replace('#industry-', '')
      const match = Array.from(tabBtns).find((b) => b.getAttribute('data-industry-id') === id)
      if (match) match.click()
    }
  }

  function wireImplTabs(root) {
    const tabBtns = root.querySelectorAll('.service-stream-btn[data-impl-index]')
    const panes = root.querySelectorAll('.impl-pane[data-impl-index]')
    if (!tabBtns.length || !panes.length) return

    function activateImpl(index) {
      const idx = String(index)
      tabBtns.forEach((btn) => {
        const on = btn.getAttribute('data-impl-index') === idx
        btn.classList.toggle('active', on)
        btn.setAttribute('aria-selected', on ? 'true' : 'false')
      })
      panes.forEach((pane) => {
        const on = pane.getAttribute('data-impl-index') === idx
        pane.classList.toggle('active', on)
      })
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateImpl(btn.getAttribute('data-impl-index'))
      })
    })
  }

  function wireServiceDetailIndustryTabs() {
    const sections = document.querySelectorAll('.sd-industries-section')
    if (!sections.length) return

    const industryCopy = {
      healthcare: {
        title: 'Healthcare modernization with secure intelligence',
        summary:
          'Deliver patient-centric innovation with compliant, data-driven workflows designed for care outcomes and operational efficiency.',
        icon: 'bi-heart-pulse',
        bullets: [
          'Patient-centric AI workflows that improve outcomes while reducing operational burden.',
          'Compliance-ready architecture with HIPAA-first security and governance controls.',
          'Interoperability patterns that connect EHR, claims, and care management systems.',
          'Accelerated rollout with measurable clinical and business KPIs.',
        ],
      },
      automotive: {
        title: 'Automotive platforms for connected operations',
        summary:
          'Scale engineering and factory intelligence with resilient platforms, analytics, and automation built for speed and reliability.',
        icon: 'bi-car-front-fill',
        bullets: [
          'Connected-vehicle analytics and AI copilots for engineering and service teams.',
          'Factory modernization initiatives across quality, predictive maintenance, and uptime.',
          'Supply-chain visibility with event-driven orchestration and forecast intelligence.',
          'Cloud-native platform engineering for faster product innovation cycles.',
        ],
      },
      fintech: {
        title: 'Fintech innovation with trust, speed, and control',
        summary:
          'Strengthen digital financial experiences while protecting transactions through scalable governance and real-time intelligence.',
        icon: 'bi-bank',
        bullets: [
          'Risk-aware automation and real-time fraud detection at transaction scale.',
          'Modern data platforms for regulatory reporting and audit-ready controls.',
          'Customer 360 + intelligent servicing for faster, personalized financial experiences.',
          'Secure-by-design delivery aligned to banking and payments compliance standards.',
        ],
      },
      retail: {
        title: 'Supply chain and retail optimization at scale',
        summary:
          'Unify demand, fulfillment, and customer insights to improve margins and deliver seamless omnichannel operations.',
        icon: 'bi-truck',
        bullets: [
          'Demand forecasting and inventory optimization across omnichannel operations.',
          'Personalization and recommendation engines that lift conversion and retention.',
          'Store and fulfillment analytics for margin, speed, and customer satisfaction.',
          'Composable commerce foundations for rapid campaign and catalog changes.',
        ],
      },
      manufacturing: {
        title: 'Manufacturing transformation with AI + IoT',
        summary:
          'Build smarter production ecosystems through predictive operations, quality automation, and scalable industrial data foundations.',
        icon: 'bi-gear-fill',
        bullets: [
          'Industrial IoT and digital twin patterns for production efficiency.',
          'AI-driven quality inspection and anomaly detection across lines.',
          'Planning and procurement optimization using unified operational data.',
          'Scalable platform governance from pilot plants to global rollouts.',
        ],
      },
      media: {
        title: 'Media platforms engineered for engagement',
        summary:
          'Accelerate audience growth and content performance with cloud-native media operations and data-informed monetization.',
        icon: 'bi-play-btn-fill',
        bullets: [
          'Audience intelligence and content optimization with AI-powered insights.',
          'Cloud media pipelines for ingest, processing, and distribution at scale.',
          'Ad-tech and mar-tech integration with privacy-aware measurement.',
          'Resilient platform operations for high-traffic live and VOD experiences.',
        ],
      },
    }

    function inferIndustryId(card) {
      const attrId = card.getAttribute('data-industry-id')
      if (attrId) return attrId
      const href = card.getAttribute('href') || ''
      const hashId = href.includes('#industry-') ? href.split('#industry-')[1] : ''
      return hashId || ''
    }

    function renderPanel(root, id, data) {
      if (!root || !data) return
      root.innerHTML = `
        <div class="sd-industry-tab-panel">
          <div class="sd-industry-panel-copy">
            <span class="sd-pane-tag">Industry blueprint</span>
            <h3 class="sd-pane-title">${data.title}</h3>
            <p class="sd-pane-lead">${data.summary}</p>
            <div class="row g-4">
              <div class="col-lg-6">
                <ul class="sd-bullet-list">
                  ${data.bullets
                    .slice(0, 2)
                    .map((item) => `<li><span class="sd-bullet-dot"></span>${item}</li>`)
                    .join('')}
                </ul>
              </div>
              <div class="col-lg-6">
                <ul class="sd-bullet-list">
                  ${data.bullets
                    .slice(2, 4)
                    .map((item) => `<li><span class="sd-bullet-dot"></span>${item}</li>`)
                    .join('')}
                </ul>
              </div>
            </div>
          </div>
          <aside class="sd-industry-panel-visual">
            <img src="/legacy/images/page-bg.svg" alt="" loading="lazy" />
            <div class="sd-industry-panel-badge">
              <i class="bi ${data.icon}" aria-hidden="true"></i>
              <span>${id === 'media' ? 'Media & Ent.' : id.charAt(0).toUpperCase() + id.slice(1)}</span>
            </div>
          </aside>
        </div>
      `
    }

    sections.forEach((section) => {
      const cards = Array.from(section.querySelectorAll('.sd-industry-card'))
      const bulletRoot = section.querySelector('.sd-industry-bullets')
      if (!cards.length || !bulletRoot) return

      function activateIndustry(id) {
        cards.forEach((card) => {
          const on = inferIndustryId(card) === id
          card.classList.toggle('active', on)
          card.setAttribute('aria-selected', on ? 'true' : 'false')
          card.setAttribute('tabindex', on ? '0' : '-1')
        })

        const copy = industryCopy[id]
        if (!copy) return
        renderPanel(bulletRoot, id, copy)
      }

      cards.forEach((card, idx) => {
        card.setAttribute('role', 'tab')
        card.setAttribute('aria-selected', idx === 0 ? 'true' : 'false')
        card.setAttribute('tabindex', idx === 0 ? '0' : '-1')

        card.addEventListener('click', (e) => {
          e.preventDefault()
          const id = inferIndustryId(card)
          if (!id) return
          activateIndustry(id)
        })
      })

      const firstId = inferIndustryId(cards[0])
      if (firstId) activateIndustry(firstId)
    })
  }

  function normalizeDatabricksCtaSection() {
    const section = document.querySelector('.page-databricks .databricks-cta-section')
    if (!section) return

    const row = section.querySelector('.row.g-5')
    if (!row) return

    const cols = row.querySelectorAll(':scope > .col-lg-6')
    if (!cols.length) return

    // Keep the location/content column full-width and remove the embedded form column.
    const left = cols[0]
    left.classList.remove('col-lg-6')
    left.classList.add('col-lg-12')

    if (cols[1]) cols[1].remove()
  }

  function upgradeDatabricksPage() {
    if (!document.body.classList.contains('page-databricks')) return

    const roots = document.querySelectorAll('.html-embed-root > section')
    roots.forEach((section) => {
      if (section.querySelector('.db-case-card')) section.classList.add('db-upgraded-cases')
      if (section.querySelector('.custom-faq-dark')) section.classList.add('db-upgraded-faq')
      if (section.querySelector('.db-insight-card')) section.classList.add('db-upgraded-insights')
      if (section.querySelector('.db-tcard')) section.classList.add('db-upgraded-testimonials')
      if (section.id === 'db-enterprise-services') section.classList.add('db-upgraded-services')
      if (section.querySelector('.cert-grid')) section.classList.add('db-upgraded-certs')
    })
  }

  function addDatabricksImageFallbacks() {
    if (!document.body.classList.contains('page-databricks')) return
    const fallbackSrc = '/legacy/images/placeholders/mega-card-placeholder.svg'
    const imgs = document.querySelectorAll('.page-databricks .html-embed-root img')
    imgs.forEach((img) => {
      if (!(img instanceof HTMLImageElement)) return
      const applyFallback = () => {
        if (img.dataset.fallbackApplied === 'true') return
        img.dataset.fallbackApplied = 'true'
        img.src = fallbackSrc
      }

      img.addEventListener('error', applyFallback)
      if (img.complete && img.naturalWidth === 0) {
        applyFallback()
      }
    })
  }

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn)
    } else {
      fn()
    }
  }

  function wireTimelineScrollFill() {
    var timeline = document.querySelector('.sd-timeline')
    var fill = timeline && timeline.querySelector('.sd-tl-line-fill')
    var items = timeline ? Array.from(timeline.querySelectorAll('.sd-tl-item')) : []
    if (!timeline || !fill || !items.length) return

    // Keep migrated pages readable even before scroll/animation kicks in.
    items.forEach(function (item, idx) {
      item.classList.add('sd-tl-item--visible')
      var dot = item.querySelector('.sd-tl-dot')
      var card = item.querySelector('.sd-tl-card')
      if (idx === 0) {
        if (dot) dot.classList.add('active')
        if (card) card.classList.add('active')
      }
    })

    function update() {
      var rect = timeline.getBoundingClientRect()
      var winH = window.innerHeight

      // Progress 0→1 as section scrolls from entering-bottom to leaving-top
      var progress = Math.max(0, Math.min(1, (winH - rect.top) / rect.height))
      fill.style.height = progress * 100 + '%'

      // Reveal each item when the line visually reaches its dot
      items.forEach(function (item) {
        var axis = item.querySelector('.sd-tl-axis')
        if (!axis) return
        var axisRect = axis.getBoundingClientRect()
        var tlRect = timeline.getBoundingClientRect()
        // dot's centre Y relative to timeline top, as a fraction of timeline height
        var dotFraction = (axisRect.top + axisRect.height / 2 - tlRect.top) / tlRect.height
        if (progress >= dotFraction - 0.03) {
          item.classList.add('sd-tl-item--visible')
          var dot = item.querySelector('.sd-tl-dot')
          var card = item.querySelector('.sd-tl-card')
          if (dot) dot.classList.add('active')
          if (card) card.classList.add('active')
        }
      })
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    update()
  }

  onReady(function () {
    wireIndustryTabs()
    document.querySelectorAll('.section-enterprise-services, #db-enterprise-services').forEach(wireImplTabs)
    wireServiceDetailIndustryTabs()
    normalizeDatabricksCtaSection()
    upgradeDatabricksPage()
    addDatabricksImageFallbacks()
    wireTimelineScrollFill()
  })
})()
