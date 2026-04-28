import { getPayloadClient } from './legacyMigrationUtils'

type PayloadClient = Awaited<ReturnType<typeof getPayloadClient>>

function htmlBlock(label: string, html: string) {
  return {
    blockType: 'htmlEmbed' as const,
    label,
    blockName: label,
    html,
    fullBleed: true,
  }
}

const trustedBrands = [
  { name: 'Harrys', src: '/legacy/images/clients/harrys.png' },
  { name: 'HBO', src: '/legacy/images/clients/hbo.png' },
  { name: 'Ford', src: '/legacy/images/clients/ford.png' },
  { name: 'Canada Life', src: '/legacy/images/clients/canada-life.png' },
  { name: 'Kyndryl', src: '/legacy/images/clients/kyndryl.png' },
  { name: 'Databricks', src: '/legacy/images/assets/Databricks_Logo.png' },
  { name: 'SAP', src: '/legacy/images/assets/partner_sap.svg' },
  { name: 'Salesforce', src: '/legacy/images/assets/partner_salesforce.svg' },
]

const accelerators = [
  {
    title: 'Clair AI',
    tag: 'Enterprise Observability',
    body: 'Illuminates data ecosystems, detects anomalies, and helps teams heal pipelines before business impact.',
    href: '/ip-clair-ai',
    icon: 'bi-cloud-lightning-fill',
  },
  {
    title: 'AdContext IQ',
    tag: 'Campaign Intelligence',
    body: 'Real-time contextual intelligence for campaigns, creative, audience signals, and outcomes in one view.',
    href: '/ip-accelerators',
    icon: 'bi-bullseye',
  },
  {
    title: 'HIRA',
    tag: 'Human Intelligence',
    body: 'Recruitment assistant to screen, schedule, and synthesize candidate signals across hiring workflows.',
    href: '/ip-accelerators',
    icon: 'bi-person-check-fill',
  },
  {
    title: 'INAAS',
    tag: 'Network Analytics',
    body: 'Integrated network analytics as a service to observe, optimize, and orchestrate hybrid estates.',
    href: '/ip-accelerators',
    icon: 'bi-activity',
  },
  {
    title: 'INFOX',
    tag: 'Secure Exchange',
    body: 'Information exchange fabric for regulated industries to encrypt, route, and prove lineage.',
    href: '/ip-accelerators',
    icon: 'bi-shield-lock-fill',
  },
]

const proofStories = [
  {
    title: 'AI Interview Agent Cuts Workload',
    tag: 'HI Tech / Cost -40%',
    body: 'AI automation that autonomously screens candidates and simplifies operational workloads.',
    image: '/legacy/images/resources/case-study/impact_woman.png',
  },
  {
    title: 'Driving an Auto Giant Forward',
    tag: 'Automotive / Cloud Migration',
    body: 'Migrated to GCP with speed and accuracy while architecting scalable infrastructure.',
    image: '/legacy/images/resources/case-study/cloud-services.jpg',
  },
  {
    title: 'Reimagine Daily Care',
    tag: 'Healthcare / Connected Care',
    body: 'Smart medical workflows that simplify care, reduce risk, and improve visibility.',
    image: '/legacy/images/resources/case-study/Global-healthcaretechnology.jpg',
  },
  {
    title: 'Financial Services Modernization',
    tag: 'Fintech / Secure Platforms',
    body: 'Secure, data-driven platforms for regulated digital experiences and payment ecosystems.',
    image: '/legacy/images/resources/case-study/Major-financial-services.jpg',
  },
]

const industries = [
  ['Manufacturing', 'IoT, analytics, and cloud solutions to reduce downtime and enable Industry 4.0.', 'bi-gear-fill'],
  ['Media & Entertainment', 'Streaming, content discovery, and ad analytics with intelligent automation.', 'bi-play-btn-fill'],
  ['Automotive', 'Cloud migration, connected vehicle data, and supply-chain intelligence.', 'bi-car-front-fill'],
  ['Healthcare', 'Secure platforms for patient data, compliance, and AI-assisted care.', 'bi-heart-pulse'],
  ['Supply Chain & Retail', 'End-to-end visibility and demand forecasting powered by cloud and AI.', 'bi-box-seam-fill'],
  ['Fintech', 'Modern data stacks and secure digital experiences for payment platforms.', 'bi-bank2'],
]

const testimonials = [
  ['Our AI Agents Got Smarter', 'Info Services helped us build smart AI agents using Amazon Bedrock. From voice to email, they made it easy to launch fast and grow quickly.', 'SMARTOFAI'],
  ['Cloud Scale Without the Drag', 'Their teams met us where we were, legacy, risk, and all, and delivered a migration playbook we could actually run.', 'Enterprise Partner'],
  ['Data We Could Finally Trust', 'Governance, observability, and Gen AI came together in one roadmap, not three competing projects.', 'Data & Analytics Lead'],
  ['Security Baked Into Delivery', 'Zero-trust showed up in architecture reviews and sprint demos. We finally had security and speed on the same roadmap.', 'IT Director'],
]

const insightCards = [
  {
    type: 'Whitepaper',
    title: 'Scalable Cloud Data Lake',
    body: 'How cloud data foundations improve agility, lower cost, and unlock innovation speed.',
    href: '/whitepapers',
    cta: 'Download Now',
    image: '/legacy/images/resources/case-study/cloud-services.jpg',
  },
  {
    type: 'Blog',
    title: 'Generative AI for Enterprise',
    body: 'A strategic guide to transforming operations and customer experience.',
    href: '/blogs',
    cta: 'Keep Reading',
    image: '/legacy/images/resources/case-study/impact_woman.png',
  },
  {
    type: 'Blog',
    title: 'Enterprise AI Playbooks',
    body: 'Practical patterns for launching responsible AI with measurable ROI.',
    href: '/blogs',
    cta: 'Keep Reading',
    image: '/legacy/images/resources/case-study/Global-healthcaretechnology.jpg',
  },
  {
    type: 'Blog',
    title: 'Data Governance in Action',
    body: 'Frameworks for quality, lineage, and trust across modern data programs.',
    href: '/blogs',
    cta: 'Keep Reading',
    image: '/legacy/images/resources/case-study/Major-financial-services.jpg',
  },
]

function sectionHeader(kicker: string, title: string, body?: string, cta?: { label: string; href: string }) {
  return `
    <div class="home-v2-section-head">
      <div>
        <span class="home-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">${kicker}</span>
        <h2 class="home-v2-section-title" data-gsap="textReveal" data-gsap-delay="0.1">${title}</h2>
        ${body ? `<p class="home-v2-copy" data-gsap="fadeIn" data-gsap-delay="0.16">${body}</p>` : ''}
      </div>
      ${cta ? `<a href="${cta.href}" class="home-v2-btn home-v2-btn--ghost motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.18" data-gsap-hover="lift">${cta.label}<i class="bi bi-arrow-right"></i></a>` : ''}
    </div>`
}

function homeV2Html() {
  return `
<style>
  .home-v2 {
    --h2-bg: #030305;
    --h2-panel: #0a0a0f;
    --h2-panel-2: #101018;
    --h2-border: rgba(255,255,255,.105);
    --h2-muted: rgba(255,255,255,.62);
    --h2-soft: rgba(255,255,255,.08);
    --h2-blue: #3b96ff;
    --h2-cyan: #4efee3;
    --h2-purple: #9b4dff;
    background:
      radial-gradient(circle at 20% 0%, rgba(155,77,255,.16), transparent 30rem),
      radial-gradient(circle at 90% 8%, rgba(59,150,255,.14), transparent 34rem),
      var(--h2-bg);
    color: #fff;
    overflow: hidden;
  }
  .home-v2 * { box-sizing: border-box; }
  .home-v2 a { text-decoration: none; }
  .home-v2-section {
    position: relative;
    padding: clamp(5rem, 8vw, 8rem) 0;
    isolation: isolate;
  }
  .home-v2-section > .container {
    position: relative;
    z-index: 1;
  }
  .home-v2-section::before {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
  }
  .home-v2-section--grid::before {
    background-image:
      linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px);
    background-size: 74px 74px;
    mask-image: linear-gradient(180deg, transparent, #000 22%, #000 76%, transparent);
  }
  .home-v2-hero {
    min-height: calc(100svh - var(--site-header-height, 92px));
    position: relative;
    display: flex;
    align-items: center;
    overflow: hidden;
    isolation: isolate;
    padding-top: 0;
  }
  .home-v2-hero video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -4;
  }
  .home-v2-hero::before {
    content: "";
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 76% 22%, rgba(155,77,255,.35), transparent 25rem),
      radial-gradient(circle at 24% 74%, rgba(59,150,255,.2), transparent 26rem),
      linear-gradient(90deg, rgba(3,3,5,.98) 0%, rgba(3,3,5,.88) 48%, rgba(3,3,5,.52) 100%);
    z-index: -3;
  }
  .home-v2-hero::after {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
    background-size: 72px 72px;
    mask-image: linear-gradient(180deg, #000, transparent 88%);
    z-index: -2;
  }
  .home-v2-kicker {
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    gap: .5rem;
    color: #d8c4ff;
    font-size: .72rem;
    font-weight: 850;
    letter-spacing: .18em;
    text-transform: uppercase;
    line-height: 1.12;
    vertical-align: middle;
  }
  .home-v2-kicker::before {
    content: "";
    display: block;
    flex: 0 0 auto;
    width: .5rem;
    height: .5rem;
    border-radius: 999px;
    background: var(--h2-purple);
    box-shadow: 0 0 22px var(--h2-purple);
    transform: none;
  }
  .home-v2-hero-row {
    min-height: calc(100svh - var(--site-header-height, 92px) - 2.75rem);
    align-items: center;
  }
  .home-v2-hero-title {
    max-width: 720px;
    color: #fff;
    font-size: clamp(1.68rem, 3.85vw, 3.55rem);
    font-weight: 880;
    line-height: 1;
    letter-spacing: -.03em;
    margin-bottom: 1.25rem !important;
  }
  .home-v2-gradient-text {
    display: block;
    background: linear-gradient(90deg, #fff 0%, #83c5ff 26%, #a855f7 68%, #f0abfc 100%);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .home-v2-copy {
    color: var(--h2-muted);
    font-size: clamp(.93rem, .98vw, 1rem);
    line-height: 1.62;
    max-width: 620px;
  }
  .home-v2-panel {
    border: 1px solid var(--h2-border);
    background:
      linear-gradient(145deg, rgba(255,255,255,.09), rgba(255,255,255,.032)),
      rgba(10,10,15,.7);
    border-radius: 28px;
    box-shadow: 0 30px 90px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.08);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }
  .home-v2-visual {
    position: relative;
    min-height: 500px;
    margin-top: .5rem;
  }
  .home-v2-visual-orbit {
    position: absolute;
    inset: 6% 0 10% 6%;
    border-radius: 999px;
    background:
      radial-gradient(circle at 38% 32%, rgba(255,255,255,.75), transparent 7%),
      conic-gradient(from 140deg, rgba(59,150,255,.96), rgba(78,254,227,.22), rgba(155,77,255,.92), rgba(59,150,255,.96));
    box-shadow: 0 0 130px rgba(59,150,255,.24), inset 0 0 70px rgba(255,255,255,.12);
    opacity: .7;
  }
  .home-v2-float {
    position: absolute;
    border: 1px solid var(--h2-border);
    background: rgba(3,3,5,.72);
    border-radius: 22px;
    box-shadow: 0 22px 70px rgba(0,0,0,.42);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
  }
  .home-v2-float--a { top: 8%; left: 4%; width: min(260px, 50%); }
  .home-v2-float--b { right: 3%; bottom: 8%; width: min(315px, 56%); }
  .home-v2-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: .6rem;
    border-radius: 999px;
    padding: .78rem 1.18rem;
    font-weight: 800;
    color: #fff;
    border: 1px solid rgba(255,255,255,.16);
  }
  .home-v2-btn--primary {
    background: linear-gradient(90deg, var(--h2-blue), var(--h2-purple));
    box-shadow: 0 18px 44px rgba(59,150,255,.22);
  }
  .home-v2-btn--ghost {
    background: rgba(255,255,255,.045);
  }
  .home-v2-logo {
    min-height: 64px;
    border: 1px solid var(--h2-border);
    background: rgba(255,255,255,.045);
    border-radius: 18px;
    color: rgba(255,255,255,.78);
    font-weight: 850;
    letter-spacing: .02em;
  }
  .home-v2-logo img {
    max-width: 130px;
    max-height: 36px;
    width: auto;
    height: auto;
    object-fit: contain;
    filter: brightness(1.02);
  }
  .home-v2-logo-marquee {
    overflow: hidden;
    mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
    margin-top: clamp(1.4rem, 2.2vw, 2.1rem);
  }
  .home-v2-logo-track {
    display: flex;
    align-items: center;
    gap: .9rem;
    width: max-content;
    animation: homeV2LogoScroll 30s linear infinite;
  }
  .home-v2-logo-item {
    min-width: 170px;
  }
  @keyframes homeV2LogoScroll {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  .home-v2-section-head {
    display: flex;
    justify-content: space-between;
    gap: 2rem;
    align-items: end;
    margin-bottom: clamp(2.4rem, 5.8vw, 4.8rem);
  }
  .home-v2-section-title {
    max-width: 920px;
    color: #fff;
    font-size: clamp(1.65rem, 3.6vw, 3.35rem);
    font-weight: 850;
    line-height: 1.03;
    letter-spacing: -.034em;
    margin: 1.15rem 0 .4rem;
  }
  .home-v2-card {
    position: relative;
    z-index: 2;
    height: 100%;
    border: 1px solid var(--h2-border);
    border-radius: 28px;
    background:
      radial-gradient(circle at 90% 5%, rgba(155,77,255,.12), transparent 15rem),
      linear-gradient(145deg, rgba(255,255,255,.08), rgba(255,255,255,.028));
    box-shadow: 0 24px 70px rgba(0,0,0,.28);
    overflow: hidden;
  }
  .home-v2-ip-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 1rem;
  }
  .home-v2-ip-simple-card {
    grid-column: span 2;
    border: 1px solid rgba(255,255,255,.2);
    border-radius: 24px;
    background:
      radial-gradient(circle at 82% 12%, rgba(155,77,255,.2), transparent 45%),
      radial-gradient(circle at 12% 88%, rgba(59,150,255,.16), transparent 48%),
      linear-gradient(145deg, rgba(255,255,255,.1), rgba(255,255,255,.03)),
      rgba(12, 14, 24, .96);
    padding: 1.2rem 1.15rem;
    min-height: 260px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 22px 52px rgba(0,0,0,.33);
  }
  .home-v2-ip-simple-card--wide {
    grid-column: span 3;
  }
  .home-v2-ip-simple-card h3 {
    margin: .72rem 0 .5rem;
    font-size: 1.7rem;
    line-height: 1.14;
    color: #fff;
    font-weight: 820;
  }
  .home-v2-ip-simple-card p {
    margin: 0 0 .95rem;
    color: rgba(255,255,255,.64);
    font-size: .96rem;
    line-height: 1.55;
  }
  .home-v2-kicker--below {
    display: inline-flex;
    width: 100%;
    margin-top: .38rem;
    margin-bottom: .08rem;
  }
  .home-v2-industries-card {
    background:
      radial-gradient(circle at 75% 10%, rgba(106,58,208,.19), transparent 52%),
      linear-gradient(145deg, rgba(23,23,38,.96), rgba(12,12,20,.94));
    border: 1px solid rgba(160, 133, 255, .24);
  }
  .home-v2-card--image {
    min-height: 420px;
    background-size: cover;
    background-position: center;
  }
  .home-v2-card--image::before {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(0,0,0,.05), rgba(0,0,0,.84));
  }
  .home-v2-card-content {
    position: relative;
    z-index: 1;
  }
  .home-v2-icon {
    width: 3.15rem;
    height: 3.15rem;
    display: inline-grid;
    place-items: center;
    border-radius: 18px;
    color: #fff;
    background: linear-gradient(135deg, rgba(59,150,255,.25), rgba(155,77,255,.28));
    border: 1px solid rgba(255,255,255,.12);
  }
  .home-v2-metric {
    color: #fff;
    font-size: clamp(2rem, 4vw, 4.5rem);
    font-weight: 900;
    letter-spacing: -.06em;
    line-height: 1;
  }
  .home-v2-dark-band {
    background:
      radial-gradient(circle at 14% 18%, rgba(155,77,255,.17), transparent 28rem),
      radial-gradient(circle at 86% 0%, rgba(59,150,255,.13), transparent 28rem),
      linear-gradient(180deg, #050507 0%, #0d0b14 100%);
  }
  .home-v2-image-band {
    background: linear-gradient(180deg, #06060b 0%, #0f0f17 100%);
  }
  .home-v2-purple-band {
    background:
      radial-gradient(circle at 84% 20%, rgba(155,77,255,.25), transparent 28rem),
      linear-gradient(180deg, #07060d 0%, #11081d 100%);
  }
  .home-v2-blue-band {
    background:
      radial-gradient(circle at 18% 18%, rgba(59,150,255,.2), transparent 28rem),
      linear-gradient(180deg, #05070d 0%, #061525 100%);
  }
  .home-v2-join-panel {
    background:
      radial-gradient(circle at 86% 10%, rgba(59,150,255,.22), transparent 46%),
      radial-gradient(circle at 10% 90%, rgba(155,77,255,.18), transparent 46%),
      linear-gradient(150deg, rgba(255,255,255,.09), rgba(255,255,255,.03));
  }
  .home-v2-role-card {
    border: 1px solid var(--h2-border);
    border-radius: 20px;
    background: rgba(9, 10, 18, .82);
    padding: 1rem 1rem 1.05rem;
  }
  .home-v2-role-card h4 {
    font-size: 1rem;
    margin: .45rem 0 .35rem;
    color: #fff;
    font-weight: 800;
  }
  .home-v2-role-card p {
    font-size: .88rem;
    color: rgba(255,255,255,.62);
    margin: 0;
  }
  .home-v2-join-highlight {
    border: 1px solid rgba(255,255,255,.14);
    border-radius: 20px;
    background: rgba(8, 10, 17, .78);
    padding: 1rem;
  }
  .home-v2-join-highlight h4 {
    margin: .45rem 0 .3rem;
    color: #fff;
    font-size: 1rem;
    font-weight: 800;
  }
  .home-v2-join-highlight p {
    margin: 0;
    color: rgba(255,255,255,.62);
    font-size: .86rem;
  }
  .home-v2-testimonial {
    border: 1px solid var(--h2-border);
    border-radius: 24px;
    background: linear-gradient(145deg, rgba(255,255,255,.08), rgba(255,255,255,.026));
    box-shadow: 0 18px 48px rgba(0,0,0,.28);
  }
  .home-v2-testimonial .avatar {
    width: 46px;
    height: 46px;
    border-radius: 999px;
    background: linear-gradient(135deg, rgba(59,150,255,.3), rgba(155,77,255,.35));
    display: inline-grid;
    place-items: center;
    font-weight: 800;
    color: #fff;
  }
  .home-v2-stars {
    color: #f5ce6a;
    letter-spacing: .14em;
    font-size: .72rem;
  }
  .home-v2-card-media {
    min-height: 180px;
    border-radius: 22px;
    background-size: cover;
    background-position: center;
  }
  .home-v2-track {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(290px, 410px);
    gap: 1rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: .75rem;
  }
  .home-v2-track > * { scroll-snap-align: start; }
  @media (max-width: 991px) {
    .home-v2-section-head { display: block; }
    .home-v2-hero-title {
      font-size: clamp(1.78rem, 6.8vw, 3.05rem);
      line-height: 1;
      letter-spacing: -.03em;
    }
    .home-v2-hero {
      align-items: center;
      padding-top: 0;
    }
    .home-v2-hero-row {
      align-items: center;
    }
    .home-v2-visual { min-height: 420px; }
    .home-v2-logo-item { min-width: 145px; }
    .home-v2-ip-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .home-v2-ip-simple-card,
    .home-v2-ip-simple-card--wide { grid-column: span 1; min-height: 230px; }
  }
  @media (max-width: 640px) {
    .home-v2-hero-title {
      font-size: clamp(1.62rem, 9vw, 2.24rem);
      line-height: 1.02;
      letter-spacing: -.02em;
    }
    .home-v2-copy {
      font-size: .95rem;
      line-height: 1.58;
    }
    .home-v2-section-title {
      margin: .95rem 0 .35rem;
      font-size: clamp(1.34rem, 6.6vw, 2.02rem);
      line-height: 1.08;
    }
    .home-v2-ip-grid { grid-template-columns: 1fr; }
    .home-v2-ip-simple-card,
    .home-v2-ip-simple-card--wide { grid-column: span 1; min-height: auto; }
  }
</style>

<div class="home-v2">
  <section class="home-v2-hero">
    <video autoplay muted loop playsinline preload="auto" aria-hidden="true">
      <source src="/legacy/images/media/Banner1.mp4" type="video/mp4">
    </video>
    <div class="container py-5">
      <div class="row g-5 home-v2-hero-row">
        <div class="col-xl-7">
          <span class="home-v2-kicker mb-3" data-gsap="fadeIn" data-gsap-delay="0.05">Amplify your brand with cutting-edge digital intelligence</span>
          <h1 class="home-v2-hero-title mb-4" data-gsap="textReveal" data-gsap-delay="0.1">
            Engineering intelligent products, solutions & outcomes
            <span class="home-v2-gradient-text">with AI, Cloud & Platforms</span>
          </h1>
          <p class="home-v2-copy mb-4" data-gsap="fadeIn" data-gsap-delay="0.16">Info Services helps enterprises transform ambitious ideas into measurable outcomes through AI, cloud, digital, infrastructure, and security engineering.</p>
          <div class="d-flex flex-wrap gap-3">
            <a href="/services" class="home-v2-btn home-v2-btn--primary motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.22" data-gsap-hover="lift">Explore Services<i class="bi bi-arrow-right"></i></a>
            <a href="/contact" class="home-v2-btn home-v2-btn--ghost motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.28" data-gsap-hover="lift">Start a Conversation</a>
          </div>
        </div>
        <div class="col-xl-5">
          <div class="home-v2-visual" data-gsap="scaleIn" data-gsap-delay="0.14">
            <div class="home-v2-visual-orbit"></div>
            <div class="home-v2-float home-v2-float--a p-4" data-gsap="cardReveal" data-gsap-delay="0.2">
              <span class="home-v2-kicker">AI Signal</span>
              <div class="home-v2-metric mt-3" data-gsap="countUp">40%</div>
              <p class="text-white-50 small mb-0">Cost reduction through intelligent automation</p>
            </div>
            <div class="home-v2-float home-v2-float--b p-4" data-gsap="cardReveal" data-gsap-delay="0.28">
              <span class="home-v2-kicker">Delivery Velocity</span>
              <div class="row g-3 mt-2">
                <div class="col-6"><span class="h2 text-white fw-bold d-block" data-gsap="countUp">3.5x</span><span class="text-white-50 small">Speed</span></div>
                <div class="col-6"><span class="h2 text-white fw-bold d-block" data-gsap="countUp">99.9%</span><span class="text-white-50 small">SLA</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="home-v2-logo-marquee pb-5" aria-label="Trusted by">
        <div class="home-v2-logo-track">
        ${[...trustedBrands, ...trustedBrands]
          .map(
            (brand, idx) => `
              <div class="home-v2-logo-item d-flex">
                <div class="home-v2-logo partner-logo-card w-100 d-flex align-items-center justify-content-center px-3 text-center" data-gsap="scaleIn" data-gsap-delay="${Math.min(idx * 0.02, 0.24)}" data-gsap-hover="lift">
                  <img src="${brand.src}" alt="${brand.name}" loading="lazy">
                </div>
              </div>`,
          )
          .join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-dark-band home-v2-section--grid">
    <div class="container">
      <div class="row g-4 align-items-stretch">
        <div class="col-lg-5">
          <div class="home-v2-panel p-4 p-lg-5 h-100" data-gsap="cardReveal" data-gsap-delay="0.08">
            <span class="home-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">AI answer engine</span>
            <h2 class="home-v2-section-title" data-gsap="textReveal" data-gsap-delay="0.1">Have tech questions? Our AI answer engine can help.</h2>
            <p class="home-v2-copy" data-gsap="fadeIn" data-gsap-delay="0.16">The existing homepage introduces this moment. Here it becomes a strategic command center for modernization conversations.</p>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="home-v2-panel p-4 p-lg-5 h-100" data-gsap="scaleIn" data-gsap-delay="0.12">
            <div class="row g-4">
              ${[
                ['AI adoption roadmap', 'From idea to governed rollout.'],
                ['Cloud modernization', 'Migration, platform, and operating model.'],
                ['Data engineering', 'Lakehouse, lineage, quality, and analytics.'],
                ['Accelerator fit', 'Find reusable IP for your problem space.'],
              ]
                .map(
                  ([title, body], idx) => `
                    <div class="col-md-6">
                      <article class="home-v2-card p-4" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.05, 0.22)}" data-gsap-hover="lift">
                        <div class="home-v2-icon mb-3"><i class="bi bi-stars"></i></div>
                        <h3 class="text-white h5 fw-bold">${title}</h3>
                        <p class="text-white-50 small mb-0">${body}</p>
                      </article>
                    </div>`,
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-purple-band">
    <div class="container">
      ${sectionHeader('Unique IP & Accelerators', 'Simple. Modern. Built to scale outcomes.', 'Clean 5-card layout with strict alignment, consistent spacing, and no blank slots on desktop.', { label: 'Explore All IP', href: '/ip-accelerators' })}
      <div class="home-v2-ip-grid">
        ${accelerators
          .map(
            (item, idx) => `
              <article class="home-v2-ip-simple-card ${idx >= 3 ? 'home-v2-ip-simple-card--wide' : ''}" data-gsap="cardReveal" data-gsap-delay="${Math.min(0.08 + idx * 0.04, 0.24)}" data-gsap-hover="lift">
                <div>
                  <div class="home-v2-icon mb-3" data-gsap="scaleIn" data-gsap-delay="0.05"><i class="bi ${item.icon}"></i></div>
                  <span class="home-v2-kicker home-v2-kicker--below">${item.tag}</span>
                  <h3 data-gsap="textReveal" data-gsap-delay="0.1">${item.title}</h3>
                  <p data-gsap="fadeIn" data-gsap-delay="0.16">${item.body}</p>
                </div>
                <a href="${item.href}" class="home-v2-btn home-v2-btn--ghost motion-cta-button align-self-start" data-gsap="scaleIn" data-gsap-delay="0.2" data-gsap-hover="lift">Explore<i class="bi bi-arrow-right"></i></a>
              </article>`,
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-image-band">
    <div class="container">
      ${sectionHeader('Impact That Matters', 'Case studies as a living proof wall.', 'The existing homepage proof points are reimagined with cinematic cards and stronger narrative hierarchy.', { label: 'View Case Studies', href: '/case-studies' })}
      <div class="row g-4">
        <div class="col-lg-6 d-flex">
          <article class="home-v2-card home-v2-card--image w-100" style="background-image: url('${proofStories[0].image}');" data-gsap="cardReveal" data-gsap-delay="0.08" data-gsap-hover="lift">
            <div class="home-v2-card-content p-4 p-lg-5 mt-auto position-absolute bottom-0 start-0 end-0">
              <span class="home-v2-kicker">${proofStories[0].tag}</span>
              <h3 class="text-white fw-bold h2 mt-3" data-gsap="textReveal" data-gsap-delay="0.1">${proofStories[0].title}</h3>
              <p class="text-white-50" data-gsap="fadeIn" data-gsap-delay="0.16">${proofStories[0].body}</p>
            </div>
          </article>
        </div>
        <div class="col-lg-6">
          <div class="d-flex flex-column gap-4">
            ${proofStories
              .slice(1)
              .map(
                (story, idx) => `
                  <article class="home-v2-card p-3 p-md-4 d-flex gap-3 align-items-center" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.06, 0.24)}" data-gsap-hover="lift">
                    <div class="home-v2-card-media flex-shrink-0" style="width: 155px; background-image: linear-gradient(180deg, transparent, rgba(0,0,0,.78)), url('${story.image}');"></div>
                    <div>
                      <span class="home-v2-kicker">${story.tag}</span>
                      <h3 class="text-white h5 fw-bold mt-2">${story.title}</h3>
                      <p class="text-white-50 small mb-0">${story.body}</p>
                    </div>
                  </article>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-blue-band">
    <div class="container">
      <div class="row g-5 align-items-center">
        <div class="col-lg-5">
          <span class="home-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">Tech Partners</span>
          <h2 class="home-v2-section-title" data-gsap="textReveal" data-gsap-delay="0.1">Core of cloud excellence.</h2>
          <p class="home-v2-copy" data-gsap="fadeIn" data-gsap-delay="0.16">Build, innovate, and scale with confidence across Databricks, SAP, Salesforce, and modern cloud ecosystems.</p>
          <a href="/technology" class="home-v2-btn home-v2-btn--ghost motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.22" data-gsap-hover="lift">Explore Technology<i class="bi bi-arrow-right"></i></a>
        </div>
        <div class="col-lg-7">
          <div class="row g-3">
            ${[
              { name: 'Databricks', src: '/legacy/images/assets/Databricks_Logo.png' },
              { name: 'SAP', src: '/legacy/images/assets/partner_sap.svg' },
              { name: 'Salesforce', src: '/legacy/images/assets/partner_salesforce.svg' },
              { name: 'HBO', src: '/legacy/images/clients/hbo.png' },
              { name: 'Ford', src: '/legacy/images/clients/ford.png' },
              { name: 'Kyndryl', src: '/legacy/images/clients/kyndryl.png' },
              { name: 'Harrys', src: '/legacy/images/clients/harrys.png' },
              { name: 'Canada Life', src: '/legacy/images/clients/canada-life.png' },
            ]
              .map(
                (partner, idx) => `
                  <div class="col-6 col-md-3 d-flex">
                    <div class="home-v2-logo partner-logo-card w-100 d-flex align-items-center justify-content-center px-3 text-center" data-gsap="scaleIn" data-gsap-delay="${Math.min(idx * 0.035, 0.24)}" data-gsap-hover="lift">
                      <img src="${partner.src}" alt="${partner.name}" loading="lazy">
                    </div>
                  </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-dark-band home-v2-section--grid">
    <div class="container">
      ${sectionHeader('Industries', 'AI-driven solutions across core industries.', 'Optimize operations, reduce risks, and unlock real-time decision intelligence across sectors.', { label: 'Explore Industries', href: '/industries' })}
      <div class="row g-4">
        ${industries
          .map(
            ([title, body, icon], idx) => `
              <div class="col-lg-4 col-md-6 d-flex">
                <article class="home-v2-card home-v2-industries-card p-4 w-100" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.04, 0.24)}" data-gsap-hover="lift">
                  <div class="home-v2-icon mb-4" data-gsap="scaleIn" data-gsap-delay="0.05"><i class="bi ${icon}"></i></div>
                  <h3 class="h4 fw-bold text-white" data-gsap="textReveal" data-gsap-delay="0.1">${title}</h3>
                  <p class="text-white-50 small mb-0" data-gsap="fadeIn" data-gsap-delay="0.16">${body}</p>
                </article>
              </div>`,
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-purple-band">
    <div class="container">
      ${sectionHeader('Insights & Resources', 'Perspective for AI, cloud, and digital transformation.', 'The existing homepage resources are reworked into dark editorial cards with stronger content hierarchy.', { label: 'Read Insights', href: '/blogs' })}
      <div class="row g-4">
        ${insightCards
          .map(
            (item, idx) => `
              <div class="col-lg-6 d-flex">
                <article class="home-v2-card p-3 p-md-4 w-100 d-flex gap-3 align-items-center" data-gsap="cardReveal" data-gsap-delay="${0.08 + idx * 0.05}" data-gsap-hover="lift">
                  <div class="home-v2-card-media flex-shrink-0" style="width: 165px; background-image: linear-gradient(180deg, transparent, rgba(0,0,0,.78)), url('${item.image}');"></div>
                  <div>
                    <span class="home-v2-kicker">${item.type}</span>
                    <h3 class="text-white h4 fw-bold mt-2">${item.title}</h3>
                    <p class="text-white-50 small mb-3">${item.body}</p>
                    <a href="${item.href}" class="home-v2-btn home-v2-btn--ghost motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.16" data-gsap-hover="lift">${item.cta}<i class="bi bi-arrow-right"></i></a>
                  </div>
                </article>
              </div>`,
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-dark-band">
    <div class="container">
      ${sectionHeader('Testimonials', 'Hear it from our clients.', undefined, { label: 'Proof Points', href: '/case-studies' })}
      <div class="home-v2-track">
        ${testimonials
          .map(
            ([title, quote, name], idx) => `
              <article class="home-v2-testimonial testimonial-quote-card h-100 p-4" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.05, 0.24)}" data-gsap-hover="lift">
                <div class="home-v2-stars mb-2">★★★★★</div>
                <h3 class="h5 fw-bold text-white">${title}</h3>
                <p class="text-white-50 small">${quote}</p>
                <div class="d-flex align-items-center gap-2 mt-3">
                  <span class="avatar">${name.slice(0, 1)}</span>
                  <strong class="text-white">${name}</strong>
                </div>
              </article>`,
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="home-v2-section home-v2-blue-band">
    <div class="container">
      <div class="home-v2-panel home-v2-join-panel p-4 p-lg-5" data-gsap="cardReveal" data-gsap-delay="0.08">
        <div class="row g-5 align-items-center">
          <div class="col-lg-6">
            <span class="home-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">Join Our Team</span>
            <h2 class="home-v2-section-title" data-gsap="textReveal" data-gsap-delay="0.1">Build bold digital products with teams that ship fast.</h2>
            <p class="home-v2-copy" data-gsap="fadeIn" data-gsap-delay="0.16">Join engineers, architects, and strategists solving enterprise challenges in AI, cloud, and platform modernization.</p>
            <div class="d-flex flex-wrap gap-3 mt-2">
              <a href="/careers" class="home-v2-btn home-v2-btn--primary motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.22" data-gsap-hover="lift">Explore Careers</a>
              <a href="/contact" class="home-v2-btn home-v2-btn--ghost motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.27" data-gsap-hover="lift">Talk to Hiring Team</a>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="row g-3 mb-3">
              ${[
                ['Product Ownership', 'Small autonomous teams with direct impact and clear accountability.', 'bi-lightning-charge'],
                ['Continuous Learning', 'Mentorship, certification tracks, and practical innovation time.', 'bi-mortarboard'],
              ]
                .map(
                  ([title, copy, icon], idx) => `
                    <div class="col-md-6 d-flex">
                      <article class="home-v2-join-highlight w-100" data-gsap="cardReveal" data-gsap-delay="${Math.min(idx * 0.07, 0.18)}" data-gsap-hover="lift">
                        <span class="home-v2-icon"><i class="bi ${icon}"></i></span>
                        <h4>${title}</h4>
                        <p>${copy}</p>
                      </article>
                    </div>`,
                )
                .join('')}
            </div>
            <div class="row g-3">
              ${[
                ['4.8/5', 'Glassdoor Rating'],
                ['500+', 'Talented Professionals'],
                ['6', 'Global Offices'],
                ['20+', 'Open Positions'],
              ]
                .map(
                  ([metric, label], idx) => `
                    <div class="col-6 d-flex">
                      <div class="home-v2-card p-3 text-center w-100" data-gsap="scaleIn" data-gsap-delay="${Math.min(idx * 0.05, 0.22)}">
                        <span class="home-v2-metric d-block" data-gsap="countUp">${metric}</span>
                        <span class="text-white-50 small">${label}</span>
                      </div>
                    </div>`,
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="home-v2-section" style="background: linear-gradient(135deg, rgba(59,150,255,.18), rgba(155,77,255,.2)), #02040a;">
    <div class="container">
      <div class="home-v2-panel p-4 p-lg-5 text-center" data-gsap="cardReveal" data-gsap-delay="0.08">
        <span class="home-v2-kicker" data-gsap="fadeIn" data-gsap-delay="0.05">Start a Conversation</span>
        <h2 class="home-v2-section-title mx-auto" data-gsap="textReveal" data-gsap-delay="0.1">Ready to accelerate your digital transformation?</h2>
        <p class="home-v2-copy mx-auto" data-gsap="fadeIn" data-gsap-delay="0.16">Our experts are here to help you navigate AI, cloud, data, infrastructure, and security transformation with a roadmap grounded in business impact.</p>
        <div class="d-flex flex-wrap gap-3 justify-content-center mt-4">
          <a href="/contact" class="home-v2-btn home-v2-btn--primary motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.22" data-gsap-hover="lift">Contact Us</a>
          <a href="/services" class="home-v2-btn home-v2-btn--ghost motion-cta-button" data-gsap="scaleIn" data-gsap-delay="0.28" data-gsap-hover="lift">Explore Services</a>
        </div>
      </div>
    </div>
  </section>
</div>`
}

async function upsertHomeV2(payload: PayloadClient) {
  const existing = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: 'home-v2',
      },
    },
    limit: 1,
  })

  const pageData = {
    title: 'Home V2',
    slug: 'home-v2',
    hero: {
      type: 'none',
      title: 'Home V2',
      description: 'Alternative homepage concept for Info Services.',
    },
    layout: [htmlBlock('Home V2 Dark Homepage', homeV2Html())],
    meta: {
      title: 'Home V2 | Info Services',
      description:
        'A dark, premium alternative homepage for Info Services showcasing AI, cloud, data, digital, infrastructure, and security transformation.',
    },
    _status: 'published',
  }

  if (existing.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: existing.docs[0].id,
      data: pageData,
      overrideAccess: true,
    })
    console.log('Updated /home-v2 page')
    return
  }

  await payload.create({
    collection: 'pages',
    data: pageData,
    draft: true,
    overrideAccess: true,
  })
  console.log('Created /home-v2 page')
}

async function run() {
  const payload = await getPayloadClient()
  await upsertHomeV2(payload)
  process.exit(0)
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
