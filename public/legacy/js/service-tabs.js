/**
 * Services landing (industry pills) + service detail / Databricks implementation tabs.
 * Migrated from inline scripts in services.php, service-detail.php, databricks.php.
 */
;(function () {
  function withBasePath(path) {
    var p = String(path || '')
    if (!p || p.indexOf('/') !== 0) return p
    var pathname = (window.location && window.location.pathname) || ''
    var base = pathname.indexOf('/v2') === 0 ? '/v2' : ''
    if (!base) return p
    if (p === base || p.indexOf(base + '/') === 0) return p
    return base + p
  }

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

  function iconClassForTitle(title) {
    var t = String(title || '').toLowerCase()
    if (!t) return 'bi-cpu-fill'
    if (t.includes('data') || t.includes('analytics') || t.includes('insight') || t.includes('lake')) return 'bi-bar-chart-line-fill'
    if (t.includes('cloud') || t.includes('infrastructure') || t.includes('platform')) return 'bi-cloud-fill'
    if (t.includes('security') || t.includes('risk') || t.includes('compliance') || t.includes('governance')) return 'bi-shield-lock-fill'
    if (t.includes('ai') || t.includes('ml') || t.includes('genai') || t.includes('automation')) return 'bi-robot'
    if (t.includes('mobile') || t.includes('app')) return 'bi-phone-fill'
    if (t.includes('web') || t.includes('digital') || t.includes('experience') || t.includes('ui') || t.includes('ux')) return 'bi-window-stack'
    if (t.includes('devops') || t.includes('delivery') || t.includes('engineering')) return 'bi-gear-wide-connected'
    if (t.includes('integration') || t.includes('api')) return 'bi-diagram-3-fill'
    if (t.includes('network')) return 'bi-diagram-3'
    return 'bi-cpu-fill'
  }

  function normalizeServiceStreamIcons() {
    var roots = document.querySelectorAll('.sd-timeline')
    if (!roots.length) return

    roots.forEach(function (timeline) {
      var items = timeline.querySelectorAll('.sd-tl-item')
      items.forEach(function (item) {
        var titleEl = item.querySelector('.sd-pane-title')
        var iconWrap = item.querySelector('.service-stream-btn i.bi')
        if (!titleEl || !iconWrap) return

        var nextIcon = iconClassForTitle(titleEl.textContent || '')
        Array.from(iconWrap.classList).forEach(function (cls) {
          if (cls.indexOf('bi-') === 0) iconWrap.classList.remove(cls)
        })
        iconWrap.classList.add('bi', nextIcon)
      })
    })
  }

  function wireServiceDetailIndustryTabs() {
    // Upgrade legacy 2×2 article cards (prod/UAT htmlEmbed) into interactive tab + blueprint UI.
    upgradeLegacyIndustryArticleSections()

    const sections = document.querySelectorAll('.sd-industries-section:not([data-industry-wired])')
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

    const industryImageById = {
      media: withBasePath('/legacy/images/services-industries/industries/Media-and-Ent.jpg'),
      manufacturing: withBasePath('/legacy/images/services-industries/industries/Manufacturing.jpg'),
      healthcare: withBasePath('/legacy/images/services-industries/industries/Healthcare.jpg'),
      automotive: withBasePath('/legacy/images/services-industries/industries/Automotive.jpg'),
      retail: withBasePath('/legacy/images/services-industries/industries/Supply-Chain.jpg'),
      fintech: withBasePath('/legacy/images/services-industries/industries/Fintech.jpg'),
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
      const visual = industryImageById[id] || withBasePath('/legacy/images/services-industries/industries/Media-and-Ent.jpg')
      const label = id === 'media' ? 'Media & Ent.' : id.charAt(0).toUpperCase() + id.slice(1)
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
            <img src="${visual}" alt="${label}" loading="lazy" />
            <div class="sd-industry-panel-badge">
              <i class="bi ${data.icon}" aria-hidden="true"></i>
              <span>${label}</span>
            </div>
          </aside>
        </div>
      `
    }

    sections.forEach((section) => {
      section.setAttribute('data-industry-wired', '1')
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

  /** Convert flat article industry grids into interactive tab cards + blueprint panel. */
  function upgradeLegacyIndustryArticleSections() {
    const catalog = [
      { id: 'media', label: 'Media & Ent.', icon: 'bi-play-btn-fill', match: /media|entertain/i },
      { id: 'manufacturing', label: 'Manufacturing', icon: 'bi-gear-fill', match: /manuf/i },
      { id: 'healthcare', label: 'Healthcare', icon: 'bi-heart-pulse', match: /health/i },
      { id: 'automotive', label: 'Automotive', icon: 'bi-car-front-fill', match: /auto/i },
      { id: 'retail', label: 'Supply Chain', icon: 'bi-truck', match: /retail|supply/i },
      { id: 'fintech', label: 'Fintech', icon: 'bi-bank', match: /fintech|financ|bank/i },
    ]

    document.querySelectorAll('.sd-industries-section:not([data-industry-upgraded])').forEach(function (section) {
      if (section.querySelector('.sd-industry-grid') && section.querySelector('.sd-industry-bullets')) {
        section.setAttribute('data-industry-upgraded', '1')
        return
      }

      const articles = Array.from(section.querySelectorAll('article.sd-industry-card'))
      if (!articles.length) {
        section.setAttribute('data-industry-upgraded', '1')
        return
      }

      const eyebrow =
        (section.querySelector('.sd-eyebrow') && section.querySelector('.sd-eyebrow').textContent.trim()) ||
        'Industry Focus'
      const title =
        (section.querySelector('.sd-section-title') && section.querySelector('.sd-section-title').textContent.trim()) ||
        'Tailored Solutions'

      const chosen = []
      const seen = {}
      articles.forEach(function (article) {
        const tag =
          (article.querySelector('.sd-industry-tag') && article.querySelector('.sd-industry-tag').textContent) ||
          (article.querySelector('.sd-industry-title') && article.querySelector('.sd-industry-title').textContent) ||
          ''
        const hit = catalog.find(function (entry) {
          return entry.match.test(tag)
        })
        if (hit && !seen[hit.id]) {
          seen[hit.id] = true
          chosen.push(hit)
        }
      })
      catalog.forEach(function (entry) {
        if (chosen.length >= 6) return
        if (!seen[entry.id]) {
          seen[entry.id] = true
          chosen.push(entry)
        }
      })

      const cardsHtml = chosen
        .map(function (entry, idx) {
          return (
            '<button type="button" data-industry-id="' +
            entry.id +
            '" class="sd-industry-card" data-gsap="scaleIn" data-gsap-delay="' +
            Math.min(idx * 0.04, 0.24) +
            '" data-gsap-hover="lift">' +
            '<div class="sd-industry-icon-box"><i class="bi ' +
            entry.icon +
            '" aria-hidden="true"></i></div>' +
            '<span class="sd-industry-name">' +
            entry.label +
            '</span></button>'
          )
        })
        .join('')

      section.innerHTML =
        '<div class="container position-relative z-1">' +
        '<div class="row align-items-end sd-section-header mb-4">' +
        '<div class="col-lg-7">' +
        '<span class="sd-eyebrow" data-gsap="fadeIn" data-gsap-delay="0.05">' +
        eyebrow +
        '</span>' +
        '<h2 class="sd-section-title mb-0" data-gsap="textReveal" data-gsap-delay="0.1">' +
        title +
        '</h2>' +
        '</div>' +
        '<div class="col-lg-5 text-lg-end mt-3 mt-lg-0">' +
        '<a href="/industries" class="v5-btn-outline text-decoration-none motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">' +
        '<span class="v5-btn-label">Explore All Industries</span> <i class="bi bi-arrow-right ms-2"></i>' +
        '</a></div></div>' +
        '<div class="sd-industry-grid">' +
        cardsHtml +
        '</div>' +
        '<div class="sd-industry-bullets"></div>' +
        '</div>'

      section.removeAttribute('data-industry-wired')
      section.setAttribute('data-industry-upgraded', '1')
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
    const fallbackSrc = withBasePath('/legacy/images/placeholders/mega-card-placeholder.svg')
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

  function normalizeTimelineMarkup() {
    var timelines = document.querySelectorAll('.sd-timeline')
    if (!timelines.length) return

    timelines.forEach(function (timeline) {
      var items = timeline.querySelectorAll('.sd-tl-item')
      items.forEach(function (item) {
        var axis = item.querySelector('.sd-tl-axis')
        var card = item.querySelector('.sd-tl-card')
        if (!axis || !card) return

        // Legacy timeline structure alternates empty placeholders and wastes card space.
        // Normalize every row to: [axis][card] so CSS can render full-width cards.
        var directChildren = Array.from(item.children)
        var hasLegacySlots = directChildren.length > 2 || item.querySelector('.sd-tl-empty')
        if (!hasLegacySlots) return

        directChildren.forEach(function (child) {
          if (child !== axis && child !== card) child.remove()
        })
        if (axis.parentElement !== item) item.appendChild(axis)
        if (card.parentElement !== item) item.appendChild(card)

        if (item.firstElementChild !== axis) item.insertBefore(axis, item.firstElementChild)
        if (axis.nextElementSibling !== card) item.insertBefore(card, axis.nextElementSibling)

        item.classList.add('sd-tl-item--normalized')
      })
    })
  }

  /** Rail + step panels (.sd-approach-v2): main page scroll drives the active service.
   *  The shell is sticky while this section scrolls, and each scroll segment maps to one rail item. */
  function wireApproachV2(root) {
    if (!root || !root.classList || !root.classList.contains('sd-approach-v2')) return
    if (root.getAttribute('data-v2-wired') === '1') return

    var railBtns = root.querySelectorAll('.sd-approach-v2-rail-btn[data-v2-step]')
    var stepHeads = root.querySelectorAll('.sd-approach-v2-stephead[data-v2-stephead]')

    if (railBtns.length && stepHeads.length) {
      root.setAttribute('data-v2-wired', '1')
      root.style.setProperty('--sd-v2-step-count', String(stepHeads.length))
      var lastActive = null
      var rafPending = false
      var programmaticUntil = 0

      function setActive(index) {
        var idx = String(index)
        if (idx === lastActive) return
        lastActive = idx
        railBtns.forEach(function (btn) {
          var on = btn.getAttribute('data-v2-step') === idx
          btn.classList.toggle('active', on)
          if (on) btn.setAttribute('aria-current', 'step')
          else btn.removeAttribute('aria-current')
        })
        stepHeads.forEach(function (head) {
          head.classList.toggle('active', head.getAttribute('data-v2-stephead') === idx)
        })

        var activeHead = root.querySelector('.sd-approach-v2-stephead.active')
        if (activeHead) {
          activeHead.querySelectorAll('[data-gsap]').forEach(function (el) {
            el.style.opacity = '1'
            el.style.visibility = 'visible'
            el.style.transform = 'none'
            el.style.clipPath = 'none'
          })
        }

        // Smoothly scroll the left rail box-by-box so the active box is perfectly visible
        var activeRail = root.querySelector('.sd-approach-v2-rail-btn.active')
        var railScroll = root.querySelector('.sd-approach-v2-rail-scroll')
        if (activeRail && railScroll) {
          var btnTop = activeRail.offsetTop
          var btnHeight = activeRail.offsetHeight
          var viewHeight = railScroll.clientHeight
          var maxScroll = railScroll.scrollHeight - viewHeight
          
          if (maxScroll > 0) {
            // Target scrolling so the active button sits nicely in the upper-middle of the view
            var targetScroll = btnTop - (viewHeight / 2) + (btnHeight / 2)
            targetScroll = Math.max(0, Math.min(maxScroll, targetScroll))
            railScroll.scrollTo({ top: targetScroll, behavior: 'smooth' })
          }
        }
      }

      function scrollRange() {
        var rootTop = root.getBoundingClientRect().top + window.pageYOffset
        var max = rootTop + root.offsetHeight - window.innerHeight
        return {
          start: rootTop,
          end: Math.max(rootTop + 1, max),
        }
      }

      function scrollToIndex(index) {
        var range = scrollRange()
        var idx = Math.max(0, Math.min(stepHeads.length - 1, Number(index) || 0))
        var progress = stepHeads.length <= 1 ? 0 : idx / (stepHeads.length - 1)
        programmaticUntil = Date.now() + 900
        setActive(String(idx))
        window.scrollTo({
          top: range.start + progress * (range.end - range.start),
          behavior: 'smooth',
        })
      }

      function updateFromPageScroll() {
        var rect = root.getBoundingClientRect()
        var inSection = rect.top <= window.innerHeight * 0.35 && rect.bottom >= window.innerHeight * 0.55
        if (!inSection) return

        var range = scrollRange()
        var span = range.end - range.start
        if (span <= 0) return
        var progress = (window.pageYOffset - range.start) / span
        progress = Math.max(0, Math.min(1, progress))

        if (Date.now() < programmaticUntil) return

        var n = stepHeads.length
        var idx = '0'
        if (n > 1) {
            idx = String(Math.min(n - 1, Math.floor(progress * n)))
        }
        setActive(idx)
      }

      function onScroll() {
        if (rafPending) return
        rafPending = true
        window.requestAnimationFrame(function () {
          rafPending = false
          updateFromPageScroll()
        })
      }

      railBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          scrollToIndex(btn.getAttribute('data-v2-step'))
        })
      })

      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
      setActive('0')
      updateFromPageScroll()
    }

    var tabBtns = root.querySelectorAll('.sd-approach-v2-tab[data-v2-tab]')
    var tabPanels = root.querySelectorAll('.sd-approach-v2-tabpanel[data-v2-tabpanel]')
    if (tabBtns.length && tabPanels.length) {
      function activateTab(id) {
        tabBtns.forEach(function (t) {
          var on = t.getAttribute('data-v2-tab') === id
          t.classList.toggle('active', on)
          t.setAttribute('aria-selected', on ? 'true' : 'false')
        })
        tabPanels.forEach(function (p) {
          var on = p.getAttribute('data-v2-tabpanel') === id
          p.classList.toggle('active', on)
          if (on) p.removeAttribute('hidden')
          else p.setAttribute('hidden', 'hidden')
        })
      }

      tabBtns.forEach(function (t) {
        t.addEventListener('click', function () {
          activateTab(t.getAttribute('data-v2-tab'))
        })
      })

      var firstTab = tabBtns[0] && tabBtns[0].getAttribute('data-v2-tab')
      if (firstTab) activateTab(firstTab)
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

    var raf = null
    var targetProgress = 0
    var currentProgress = 0

    function applyProgress(progress) {
      fill.style.height = progress * 100 + '%'
      items.forEach(function (item) {
        var axis = item.querySelector('.sd-tl-axis')
        if (!axis) return
        var axisRect = axis.getBoundingClientRect()
        var tlRect = timeline.getBoundingClientRect()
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

    function animate() {
      var delta = targetProgress - currentProgress
      currentProgress += delta * 0.18
      if (Math.abs(delta) < 0.001) {
        currentProgress = targetProgress
      }

      applyProgress(currentProgress)

      if (Math.abs(targetProgress - currentProgress) >= 0.001) {
        raf = window.requestAnimationFrame(animate)
      } else {
        raf = null
      }
    }

    function update() {
      var rect = timeline.getBoundingClientRect()
      var winH = window.innerHeight

      // Progress 0→1 as section scrolls from entering-bottom to leaving-top
      targetProgress = Math.max(0, Math.min(1, (winH - rect.top) / rect.height))
      if (!raf) raf = window.requestAnimationFrame(animate)
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    update()
  }

  function initServiceTabs() {
    normalizeTimelineMarkup()
    wireIndustryTabs()
    document.querySelectorAll('.section-enterprise-services, #db-enterprise-services').forEach(function (el) {
      if (el.getAttribute('data-impl-wired') === '1') return
      el.setAttribute('data-impl-wired', '1')
      wireImplTabs(el)
    })
    wireServiceDetailIndustryTabs()
    normalizeDatabricksCtaSection()
    upgradeDatabricksPage()
    addDatabricksImageFallbacks()
    normalizeServiceStreamIcons()
    wireTimelineScrollFill()
    document.querySelectorAll('.sd-approach-v2').forEach(wireApproachV2)
  }

  onReady(function () {
    initServiceTabs()
  })

  document.addEventListener('site-content-ready', function () {
    initServiceTabs()
  })
})()
