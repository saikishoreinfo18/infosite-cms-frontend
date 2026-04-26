# Image & photography brief for graphic team

**Audience:** Designers, photographers, and brand producers replacing placeholder and stock imagery across the Info Services marketing site (Payload / Next.js).

**Scope:** This inventory is built from **all image and video paths referenced in code and seed content** (homepage HTML, services landing, IP accelerators, who we are, archives, CMS fallbacks, and header assets). Some files may not be present in the repo zip but are still expected paths in production.

---

## 1. Global visual theme (match all new photography)

Use this as a **single art direction** so new assets feel cohesive with the UI (dark “Figma” homepage, glass panels, blue primary, violet accents).

| Dimension | Direction |
|-----------|-----------|
| **Mood** | Enterprise technology, confident calm, innovation without gimmicks. Cinematic, low-key, premium B2B. |
| **Palette** | Deep navy / near-black bases (`#02040a`–`#05070d`), cool highlights. Accent blues (`#0d6efd`, `#3B96FF`, sky `#60a5fa`) and restrained purple/violet glows (`#8b5cf6`, soft blue-violet gradients). Avoid warm orange-heavy grading unless intentional for a specific industry story. |
| **Lighting** | Soft rim light, subtle volumetric haze, controlled contrast. No flat fluorescent “stock office” look. |
| **Subjects** | Real engineering contexts: data centers (clean aisles, LED cool tone), cloud/infra abstraction, diverse teams at monitors (screens readable or tastefully blurred), hands on keyboards, whiteboard/architecture sketches, factory floor with sensors/HMI, clinical settings with privacy respected, finance ops (no fake cash props). |
| **Avoid** | Clip-art robots, glowing brains, handshake clichés, oversaturated “AI” particles, cheesy superhero poses, all-male monoculture. |
| **Technical** | Prefer **16:9** for heroes and cards where noted; **~3:2 or 4:3** acceptable for square tiles. Export **WebP** or optimized **JPEG** (photos) and **SVG** for logos/diagrams. Minimum **1600px** on the long edge for hero art; **1200px+** for card thumbnails. |

**Keywords (global):** *dark mode enterprise UI, cool blue cinematic lighting, subtle purple accent glow, glass morphism compatible backgrounds, high-end IT consulting, cloud data platform, responsible AI, digital transformation, precision engineering, secure operations.*

---

## 2. Must-replace generators & code placeholders

These are **not final brand assets** — replace with commissioned or licensed photography/illustration, then hand off paths to dev to swap in CMS or code.

| Asset / URL pattern | Where it appears | Replacement brief |
|---------------------|------------------|-------------------|
| **`https://placehold.co/600x400/060a18/3B96FF?text=…`** | Services long-scroll: **parallax cards** for each capability (AI & ML, Cloud Native, BI, Data Engineering, Salesforce, QE, Mobility, Cyber Security) — `serviceReferenceContent.ts` | **Eight** distinct **600×400** (or larger, same ratio) images — one per service. Match label theme: e.g. ML → neural/data pipeline abstraction; Cyber → SOC / zero-trust architecture mood; Salesforce → CRM workflow / customer 360 (no Salesforce trademark violation in scene). |
| **`/legacy/images/placeholders/mega-card-placeholder.svg`** | Mega menu accelerator thumbnails (if image missing), services archive case cards without hero image, `dynamicInnerSections` case-study HTML, `service-tabs.js` tab fallback | Generic **card thumbnail**: replace with a **small branded pattern** or **abstract gradient tile** OR ensure every nav/CMS row has a real image so this never shows. |
| **`/legacy/images/placeholders/mega-partner-placeholder.svg`** | Partner slots (if used) | Partner **logo** artwork from brand guidelines — not a photo. |
| **`https://images.unsplash.com/photo-…`** | **Seed / demo** content: `legacy-content.ts` (blog posts, case studies, whitepapers), `LiveCaseStudy.tsx` **final fallback** when no hero | Replace every Unsplash URL with **brand-owned** or **licensed** equivalents per row in §5. Keep aspect ratio **16:9** for blog/whitepaper cards. |
| **`/figma-images/menu-logos/*.png`** | **Site header** mega menu: Clair, AdContext IQ, INFOX, HIRA, INAAS, Alert IQ; AWS, Azure, GCP, Databricks, SAP, ServiceNow, Salesforce | **Official product/partner logos** (vector preferred). Repo currently has **no** `public/figma-images/` folder — these paths **need real files** or a path update. |

---

## 3. Decorative / structural assets (usually keep, not “photo”)

| Path | Role | Notes |
|------|------|--------|
| `/legacy/images/page-bg.svg` | Global page texture / parallax layer | SVG pattern — design may **refine** for brand consistency; not a photograph. |
| `/legacy/images/bg-gradient.svg` | Section gradients (e.g. AI search strip) | Same as above. |
| `/legacy/brand/info-services-wordmark.svg` | Footer / brand | Logo lockup — marketing owns source file. |

---

## 4. Video loops (motion)

| Path | Where | Brief |
|------|-------|--------|
| `/legacy/images/media/Banner1.mp4` | Home hero, inner-page hero default, blogs archive hero, multiple marketing seeds | **Abstract** slow loop: particle grid, light streaks, data flow — **cool blue/violet**, no readable third-party UI, 10–20s seamless loop, compressed for web. |
| `/legacy/images/media/Banner1-1.mp4` | Alternate hero in some marketing seeds | Second variant or **trim** of same family for A/B or page variety. |

---

## 5. Inventory by page / section

Each row: **context on site** → **current reference path(s)** → **keywords & style** for the replacement shot or illustration.

### 5.1 Home (`/` — `home-from-index.html` + `page-index-v5.css`)

| Section | Image / BG | Keywords & style |
|---------|------------|------------------|
| **Unique IP / accelerator tabs** — Clair AI | `…/case-study/impact_woman.png` | *Professional woman at workstation, analytics dashboard context, thoughtful expression, shallow depth of field, cool screen glow on face — authentic leadership in tech.* |
| **Tab / card** (generic / AdContext) | `…/instant_insights.png` | *Real-time analytics: multi-monitor ops, charts with blue palette, speed/clarity metaphor, no fake “hacker” aesthetic.* |
| **AdContext IQ** | `…/cloud-services.jpg` | *Cloud-native platform: server room + abstract overlay, connectivity, enterprise scale — cool teal-blue.* |
| **HIRA** | `…/global-data-center.jpg` | *Hyperscale data hall, symmetry, aisle lights, sense of reliability and global reach.* |
| **INAAS** | `…/Global-healthcaretechnology.jpg` | *Healthcare technology: clinical workflow + secure devices, HIPAA-safe vibe, calm trustworthy.* |
| **INFOX** | `…/Major-financial-services.jpg` | *Capital markets / banking ops: refined office or trading floor atmosphere (no logos on screens), precision and compliance.* |
| **Impact story** — large panel | Same as Clair (`impact_woman.png`) | Match **Clair** row — editorial portrait + workspace. |
| **Impact stories** — small tiles | `Global-healthcaretechnology.jpg`, `Major-financial-services.jpg` | **Healthcare** and **finance** variants as above; ensure **two distinct** crops if reused. |
| **Case / content card cover** | `cloud-services.jpg` | *Automotive / enterprise cloud* story — modern manufacturing or connected vehicle lab tone. |
| **Partner row** | `Databricks_Logo.png`, `partner_sap.svg`, `partner_salesforce.svg` | **Vendor-provided** logo SVG/PNG per partner brand rules. |
| **Client / testimonial logos** | `clients/harrys.png`, `hbo.png`, `ford.png`, `canada-life.png`, `kyndryl.png` | **Official client marks** — legal clearance required; not generic photography. |
| **Industry strip (CSS backgrounds)** | `resources/manufacturing.png`, `media.png`, `automotive.png`, `healthcare.png`, `suply.png` (typo in filename: supply chain), `fintech.png` | **Six** vertical/industry mood panels: factory robotics, broadcast/streaming, vehicle design/engineering, hospital/lab, logistics port/warehouse, fintech security/LED abstract. Style: **darkened photographic base** with **subtle blue lift** so text overlays read. |

### 5.2 Services archive & long-scroll (`/services`)

| Section | Image / source | Keywords & style |
|---------|----------------|------------------|
| Parallax stack (8 services) | `placehold.co/…` per slug (§2) | One **strong visual metaphor** per pillar; consistent **frame and margin** so layout does not jump. |
| Parallax fallback | `/legacy/images/resources/isometric_ai_ml.png` | *Isometric illustration*: pipelines, models, cloud — **align angle and palette** with site blues/purples. |
| Industry tabs (Media, Mfg, Healthcare, Auto, Retail, Fintech) | `v5_media.png`, `Manufacturing-Industrial-1.jpg`, `Healthcare-Life_Sciences-1.jpg`, `v5_automotive.png`, `Retail-Consumer_Goods-1.jpg`, `v5_fintech.png` | Each industry: **hero-grade** image matching tab copy (audience, factory, patient tech, vehicle tech, shelf/fulfillment, secure payments). |
| Landing case trio | `Healthcare-Life_Sciences-2.jpg`, `Retail-Consumer_Goods-2.jpg`, `Manufacturing-Industrial-3.jpg` | **Pharma migration**, **retail personalization**, **IoT predictive maintenance** — three clearly different environments. |
| Horizontal case strip | `Global-healthcaretechnology.jpg`, `Major-financial-services.jpg`, `cloud-services.jpg` | Quick-scan **three** industries; high contrast for small height. |
| Insight / blog strip | `cloud-services.jpg`, `impact_woman.png`, `instant_insights.png` | **RAG/audit**, **Snowflake/warehouse metaphor** (abstract data lake), **real-time ML inference** (edge/server glow). |
| Databricks case rows | `instant_insights.png`, `Major-financial-services.jpg`, `cloud-services.jpg` | **LLM workflow**, **media data engineering**, **content analytics** — differentiate from generic cloud photo. |
| Decorative parallax layer | `page-bg.svg` | Optional refresh with design. |

### 5.3 Service detail pages (`/services/[slug]`)

Dynamic from CMS; imagery is **per-service hero** and embedded blocks. Use §1 art direction and **service-specific** keywords from that service’s title (AI, cloud, BI, etc.).

### 5.4 IP & Accelerators (`/ip-accelerators` — `ip-accelerators-body.html`)

| Block | Images | Keywords & style |
|-------|--------|------------------|
| Industry impact cards | `Healthcare-Life_Sciences-1.jpg`, `Financial-Services-1.jpg`, `Manufacturing-Industrial-1.jpg`, `Retail-Consumer_Goods-1.jpg`, `Manufacturing-Industrial-2.jpg`, `Insurance.jpg` | Full-bleed **card backgrounds**: patient-centric tech, banking trust, heavy industry, retail omnichannel, industrial secondary angle, **insurance** risk/analytics calm aesthetic. |
| Use cases | `Healthcare-Life_Sciences-2.jpg`, `Manufacturing-Industrial-3.jpg`, `Financial-Services-2.jpg` | **Operational** angles — not same crop as hero cards. |
| Insights | `Public-Sector-1.jpg`, `Retail-Consumer_Goods-2.jpg`, `Energy.jpg`, `Government.jpg` | **Civic / energy / public sector** — infrastructure, turbines or substation (abstract), government digital services (neutral, dignified). |

### 5.5 Who we are (`/about-us` — `who-we-are-part-a.html`)

| Image | Keywords & style |
|-------|------------------|
| `misc/who-we-are-intro.png` | *Diverse engineering team collaboration, modern office or hybrid war room, authentic candid — **team intro** hero.* |
| `intelligent-autonomy.png` | *Conceptual still: autonomous systems, robotics + software, futuristic but **tasteful** — match purple/blue glow from homepage cards.* |

### 5.6 Case studies

| Context | Images | Keywords & style |
|---------|--------|------------------|
| **Archive cards** | CMS `heroImage` or `legacyImageUrl` or fallback `mega-card-placeholder.svg` | Each published case: **unique** 16:9 hero; industry-appropriate (see §1). |
| **Seed demos** | Unsplash URLs in `legacy-content.ts` | Replace with **approved** case imagery or abstract industry placeholders until real case art exists. |
| **Disney metadata case** (seed) | `images/resources/case-study/global-data-center.jpg` (resolved under `/legacy/…`) | *Media metadata at scale*: server + content pipeline mood, **cool** grading. |
| **Live preview fallback** | Unsplash `photo-1553877522-43269d4ea984` | **Global default** — replace by ensuring every case has `heroImage` **or** set a **branded** default in code after assets exist. |

### 5.7 Blogs (`/blogs` and posts)

| Context | Images | Keywords & style |
|---------|--------|------------------|
| **Featured / cards** | CMS feature image or `legacyImageUrl` | Thought leadership: **editorial** tech photography or abstract data viz — match article vertical (banking, retail, ops). |
| **No image** | CSS gradient placeholder only | N/A — optional **default branded** illustration for empty states. |
| **Seed posts** | Three Unsplash URLs (team collaboration, team meeting, dashboards) | Swap for **licensed** images aligned to each headline (bank ops, retail NPS, manufacturing order-to-cash). |

### 5.8 Whitepapers (`/whitepapers`)

| Seed topic | Unsplash (temporary) | Keywords & style |
|------------|---------------------|------------------|
| Gen AI + MDM | `photo-1677442136019-21780ecad995` | *Abstract AI + structured data*: nodes, graphs, **governance** feeling — not sci-fi. |
| 7 R’s modernization | `photo-1451187580459-43490279c0fa` | *Earth / global connectivity* metaphor for **cloud migration** — or replace with **application architecture** abstract. |
| Email automation | `photo-1551288049-bebda4e38f71` | *Analytics dashboards*, automation flow — **cool blue** dashboards. |

### 5.9 Marketing / leadership reference content

| Asset | Notes |
|-------|--------|
| `https://www.infoservices.com/.../raghavanambassador.png` | **Executive portrait** — use current approved headshot; host on your CDN when migrating off legacy domain. |

### 5.10 Dynamic inner sections (CMS-driven HTML)

Case study and industry carousels built in `dynamicInnerSections.ts` use the same **`mega-card-placeholder.svg`** and **`page-bg.svg`** rules as above.

---

## 6. Duplicate reuse map (same file, many placements)

When commissioning, decide whether **intentional reuse** is acceptable or **unique crops** are needed.

| File | Used for (high level) |
|------|------------------------|
| `cloud-services.jpg` | Multiple IP tabs, case cards, insight rows, services strips — **high reuse**; consider **retiring** in favor of distinct assets per slot. |
| `instant_insights.png` | Multiple accelerators + insights — **split into 2–3** unique visuals. |
| `global-data-center.jpg` | HIRA + INAAS tabs + extras — **different crops** or new shots. |
| `Major-financial-services.jpg` | INFOX + finance tiles — same note. |
| `partner_sap.svg` / `partner_salesforce.svg` | Repeated partner grid — **OK** as logos; fix **duplicate SAP slots** in markup if not intentional. |

---

## 7. Handoff checklist for dev / CMS

1. Export final filenames (kebab-case) and **alt text** per WCAG (describe content, not “image1”).  
2. For **Payload Media**, upload and attach **`heroImage` / feature image** so placeholders and Unsplash seeds are unused in production.  
3. Replace **`serviceImageBySlug`** entries in code with `/media/...` URLs after upload, or drive from CMS.  
4. Add **`public/figma-images/menu-logos/`** (or change paths) so header logos resolve.  
5. Confirm **`/legacy/images/resources/...`** paths on server match this doc or update imports.  

---

*Generated from repository scan: TSX/HTML/CSS/seed files under `payload-site/` as of internal audit. Re-run search for `placehold`, `unsplash`, `mega-card-placeholder`, `/legacy/images/`, `/figma-images/` after content changes.*
