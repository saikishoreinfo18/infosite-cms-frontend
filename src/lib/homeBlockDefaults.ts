/** Default structured home layout — mirrors home-from-index.html (Figma index). */
export function getDefaultHomeStructuredLayout(): Record<string, unknown>[] {
  return [
    {
      blockType: 'homeHero',
      title: 'Engineering Intelligent Products, Solutions & Business Outcomes with',
      titleAccent: 'AI, Cloud & Enterprise Platforms',
      backgroundVideoUrl: '/legacy/images/media/Banner1.mp4',
      trustedByEyebrow: 'Trusted by',
      logos: [
        { alt: 'Katalon', imageUrl: '/figma-images/home-logos/Katalon-logo-16.png' },
        { alt: 'ADP', imageUrl: '/figma-images/home-logos/g3346.png' },
        { alt: 'Canada Life', imageUrl: '/figma-images/home-logos/Group%2061.png' },
        { alt: 'KCF Technologies', imageUrl: '/figma-images/home-logos/Group%2062.png' },
        { alt: 'Cisco', imageUrl: '/figma-images/home-logos/Group%2063.png' },
      ],
    },
    {
      blockType: 'homeAiSearch',
      heading: 'Have tech questions?\nOur AI answer engine can help',
      placeholder: 'Please ask a question or initiate a search',
    },
    {
      blockType: 'homeUniqueIp',
      title: 'Unique IP & Accelerators',
      lead: 'Driving business transformation with deeper insights and faster time-to-market.',
      accelerators: [
        {
          key: 'clairai',
          label: 'ClairAI',
          description:
            'Clair AI detects data issues before they become business problems - natively, intelligently, and within your cloud environment.',
          externalHref: 'https://clairai.infoservices.com/',
          mainImageUrl: '/legacy/images/figma-home/clair-main.jpg',
          sideImageUrl: '/legacy/images/figma-home/clair-top.jpg',
          logoImageUrl: '/legacy/images/figma-home/clair-logo.svg',
          videoUrl: 'https://www.youtube-nocookie.com/embed/yNVobEMOVbk',
          panelShell: 'soft',
          challenges: [
            { point: 'Alert Fatigue & False Positives' },
            { point: 'Silent Data Failures' },
            { point: 'Add-On Expenses' },
            { point: 'No Compliance-Ready Observability' },
          ],
          capabilities: [
            { point: 'AI-Native Anomaly Detection' },
            { point: 'Intelligent Root Cause Analysis' },
            { point: 'Smart Alerting' },
            { point: 'VPC-Native Deployment on AWS, GCP, Azure' },
          ],
        },
        {
          key: 'adcontextiq',
          label: 'AdContextIQ',
          description:
            'An AI-powered contextual intelligence that transforms multimedia content into precise ad placements, accelerating monetization for Media & Entertainment.',
          externalHref: '/ip-accelerators',
          mainImageUrl: '/legacy/images/figma-home/clair-main.jpg',
          sideImageUrl: '/legacy/images/resources/case-study/instant_insights.png',
          videoUrl: 'https://www.youtube-nocookie.com/embed/SWDkWcJEms8',
          panelShell: 'standard',
          brandTitle: 'AdContext',
          brandBadge: 'IQ',
          challenges: [
            { point: 'Evolving privacy regulations' },
            { point: 'Restrictive platform changes' },
            { point: 'Poor brand safety' },
            { point: 'Limited contextual understanding' },
          ],
          capabilities: [
            { point: 'Scene Intelligence' },
            { point: 'Speech Understanding' },
            { point: 'Contextual Matching' },
            { point: 'Delta-based Storage' },
          ],
        },
      ],
    },
    {
      blockType: 'homeImpactResources',
      eyebrow: 'RESOURCES',
      title: 'Impact That Matters',
      contentSource: 'auto',
    },
    {
      blockType: 'homePartnerShowcase',
      title: 'Partners',
      lead: 'We collaborate with leading technology providers to deliver secure, scalable solutions tailored to your business needs.',
      ctaLabel: 'Explore Partnerships',
      ctaHref: '/technology',
      logos: [
        { alt: 'AWS', imageUrl: '/figma-images/partner-logos/AWS.png' },
        { alt: 'Google Cloud', imageUrl: '/figma-images/partner-logos/Google%20Cloud.png' },
        { alt: 'Microsoft Azure', imageUrl: '/figma-images/partner-logos/Microsoft%20Azure.png' },
        { alt: 'Databricks', imageUrl: '/figma-images/partner-logos/Databricks.png' },
        { alt: 'Snowflake', imageUrl: '/figma-images/partner-logos/Snowflake.png' },
        { alt: 'Salesforce', imageUrl: '/figma-images/partner-logos/Salesforce.png' },
      ],
    },
    {
      blockType: 'homeIndustriesShowcase',
      title: 'Industries',
      lead: 'Delivering AI-driven solutions across industries to optimize operations, reduce risks, and unlock real-time decision intelligence.',
      industries: [
        {
          name: 'Manufacturing',
          description: 'IoT, analytics, and cloud solutions to reduce downtime and enable Industry 4.0.',
          iconUrl: '/figma-images/industries-icons/Manufacturing.png',
        },
        {
          name: 'Media & Entertainment',
          description: 'Streaming, content discovery, and ad analytics with intelligent automation.',
          iconUrl: '/figma-images/industries-icons/Media%20%26%20Entertainment.png',
        },
        {
          name: 'Automotive',
          description: 'Cloud migration, connected vehicle data, and supply-chain intelligence.',
          iconUrl: '/figma-images/industries-icons/Automotive.png',
        },
        {
          name: 'Healthcare',
          description: 'Secure platforms for patient data, compliance, and AI-assisted care.',
          iconUrl: '/figma-images/industries-icons/Healthcare.png',
        },
        {
          name: 'Supply Chain & Retail',
          description: 'End-to-end visibility and demand forecasting powered by cloud and AI.',
          iconUrl: '/figma-images/industries-icons/Supply%20Chain%20%26%20Retail.png',
        },
        {
          name: 'Fintech',
          description: 'Modern data stacks and secure digital experiences for payment platforms.',
          iconUrl: '/figma-images/industries-icons/Fintech.png',
        },
      ],
    },
    {
      blockType: 'homeInsightsStrip',
      eyebrow: 'INSIGHTS & RESOURCES',
      title: 'Latest Insights & Resources',
      lead: 'Explore our expert insights on AI, Cloud, and Digital Transformation',
      contentSource: 'auto',
    },
    {
      blockType: 'homeTestimonials',
      eyebrow: 'TESTIMONIALS',
      title: 'Hear it from our Clients',
      items: [
        {
          quoteTitle: 'Our AI Agents Got Smarter',
          quote:
            'Info Services helped us build smart AI agents using Amazon Bedrock. From voice to email, they made it easy to launch fast and grow quickly. Alex, Vera, Eva, and Clara are already making a big impact.',
          author: 'SMARTOFAI',
          avatarUrl: '/legacy/images/clients/harrys.png',
        },
        {
          quoteTitle: 'Cloud Scale Without the Drag',
          quote:
            'Their teams met us where we were—legacy, risk, and all—and delivered a migration playbook we could actually run. Uptime and velocity both improved within the first quarter.',
          author: 'Enterprise Partner',
          avatarUrl: '/legacy/images/clients/hbo.png',
        },
        {
          quoteTitle: 'Data We Could Finally Trust',
          quote:
            'Governance, observability, and Gen AI came together in one roadmap—not three competing projects. Our analysts spend time on decisions, not data cleanup.',
          author: 'Data & Analytics Lead',
          avatarUrl: '/legacy/images/clients/harrys.png',
        },
        {
          quoteTitle: 'Faster Time to Production',
          quote:
            'We went from proof-of-concept to production-grade AI in months, not years. The accelerator IP and delivery discipline made the difference.',
          author: 'Program Lead, Cloud',
          avatarUrl: '/legacy/images/clients/kyndryl.png',
        },
      ],
    },
    {
      blockType: 'homeJoinTeam',
      eyebrow: 'JOIN OUR TEAM',
      title: 'Build the',
      titleHighlight: 'Future',
      body: 'Join a team of innovators, builders, and problem-solvers transforming businesses with AI, Cloud, and cutting-edge technology.',
      ctaLabel: 'Get Started',
      ctaHref: '/careers',
      stats: [
        {
          value: '4.8/5',
          label: 'Glassdoor Rating',
          iconUrl: '/figma-images/join-team-images/glassdoor-rating.png',
          alt: 'Glassdoor Rating',
        },
        {
          value: '500+',
          label: 'Talented Professionals',
          iconUrl: '/figma-images/join-team-images/talented-professionals.png',
          alt: 'Talented Professionals',
        },
        {
          value: '7',
          label: 'Global Offices',
          iconUrl: '/figma-images/join-team-images/global-offices.png',
          alt: 'Global Offices',
        },
        {
          value: '20+',
          label: 'Open Positions',
          iconUrl: '/figma-images/join-team-images/open-positions.png',
          alt: 'Open Positions',
        },
      ],
    },
  ]
}
