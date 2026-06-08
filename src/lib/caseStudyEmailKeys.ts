/**
 * Maps CMS case study slugs to `caseStudyTitle` keys expected by the email API.
 * Keys come from legacy production HTML (`public/case-study/*.html`) and must match
 * entries in S3 `asset-mappings.json` — not the CMS display title.
 */
export const CASE_STUDY_EMAIL_KEYS: Record<string, string> = {
  'A-leading-IoT-Solution-Provider-scaled-their-vibration-based-sensor-analytics-solution':
    'KCF-casestudy',
  'accelerating-industrial-reliability-with-cloud-native-infrastructure':
    'accelerating-industrial-reliability-with-cloud-native-infrastructure',
  'ad-streaming-analytics': 'Ad-Streaming-Analytics',
  'agile-devops-framework': 'agile-devops-framework',
  'ai-interview-agent-for-smarter-hiring': 'ai-interview-agent',
  'Analytics-Solution-for-Leading-Automotive-Manufacturer': 'Hyundai-KinetIQ',
  'architecture-assessment': 'Architecture-Assessment',
  'cmms-integration-system': 'CMMS-Integration-System',
  'content-knowledge-graph': 'Content-Knowledge-Graph',
  'Content-Creation-for-Exam-Preparation-Apps': 'gentoo',
  'data-analytics-pipeline': 'Data-Quality-Pipeline',
  'data-quality-pipeline': 'Data-Quality-Pipeline',
  'DevOps-implementation-for-Genie-HealthCare': 'devops-implementation-for-genie-healthcare',
  'digital-marketing-gentoolabs': 'Gentoolabs',
  'digital-marketing-iguroo': 'Iguroo-Case-Study',
  'disney-metadata-platform-modernization':
    'accelerating-industrial-reliability-with-cloud-native-infrastructure',
  'dynamodb-stream-triggers': 'Dynamodb-Stream-Triggers',
  'Enhancing-real-time-business-impact-through-dynamic-decision-driven-workflows-with-LLM-powered-agents':
    'enhancing-real-time-business-impact',
  'Enhancing-Real-Time-Content-Decisions-for-Sports-Media-with-Databricks':
    'enhancing-real-time-content-decisions',
  'enterprise-data-platform-modernization-on-AWS-serverless':
    'enterprise-data-platform-modernization-on-aws-serverless',
  'Excellence-with-Goods-Tracking-Mobile-App': 'FleetUp-casestudy',
  'Faster-Mobile-Development-for-Food-Services-with-DevOps':
    'faster-mobile-development-for-food-services-with-devops',
  gcp: 'fordcasestudy',
  'iguroo-data-analytics': 'iguroo-data-analytics',
  'iguroo-devops': 'iguroo-devops',
  'IoT-platform-adoption-and-migration': 'Megansoft',
  'Looker-Powered-Analytics-Solution': 'HBO',
  'Mobile-Test-Automation-for-Leading-Machine-Health-Monitoring-Solutions-Provider':
    'quality-engineering',
  'Optimizing-Performance-for-Global-Leader-in-Visibility-an-Safety-Technologies':
    'clariance-technologies',
  'Personalized-Learning-Gets-Smarter-with-AI-powered-Solution': 'iguroo',
  'powering-iguroo-edtech-dream': 'Iguroo-Case-Study',
  'Revolutionizing-Quote': 'Healthcare-Enterprise',
  'Salesforce-Managed-Commerce-Cloud-Solutions': 'Retail-Company',
  'Salesforce-Managed-Services-for-Automotive-Infotainment': 'Auto-Manufacture-Case-Study',
  'Salesforce-Managed-Services-for-Premier-Flooring-Retailer': 'Flooring-Retailer',
  'Salesforce-Managed-SFRA-Solution': 'Consumer-Health',
  'scalable-devops-infrastructure': 'scalable-devops-infrastructure',
  'Software-defined-Vehicle-Infrastructure-for-an-Auto-Manufacturer': 'gmcasestudy',
  'Streamlining-Lead-to-Order-Process-with-Salesforce-Managed-Services': 'Telco-Company',
  'test-automation-framework-for-streaming-data':
    'Implementation-of-test-automation-framework-for-streaming-data',
  'The-KCF-Machine-Health-Platform': 'KCF-Machine-Health-Platform',
  'Transforming-Data-Engineering-with-Databricks-for-a-Leading-Media-and-Entertainment':
    'Transforming-Data-Engineering-with-Databricks',
  'Transforming-Exam-Preparation-with-Gentoo-Labs': 'gentoolabs',
}

const SLUG_LOOKUP = new Map(
  Object.entries(CASE_STUDY_EMAIL_KEYS).map(([slug, key]) => [slug.toLowerCase(), key]),
)

function basenameFromLegacyPath(legacyHtmlPath?: string | null) {
  if (!legacyHtmlPath) return ''
  return legacyHtmlPath
    .replace(/^\/case-study\//, '')
    .replace(/\.html$/i, '')
    .trim()
}

/** Resolve the email API `caseStudyTitle` from a CMS slug or legacy HTML path. */
export function resolveCaseStudyEmailKey(slug: string, legacyHtmlPath?: string | null): string {
  const trimmed = slug.trim()
  if (CASE_STUDY_EMAIL_KEYS[trimmed]) return CASE_STUDY_EMAIL_KEYS[trimmed]

  const lower = trimmed.toLowerCase()
  const fromSlug = SLUG_LOOKUP.get(lower)
  if (fromSlug) return fromSlug

  const legacyBase = basenameFromLegacyPath(legacyHtmlPath)
  if (legacyBase) {
    if (CASE_STUDY_EMAIL_KEYS[legacyBase]) return CASE_STUDY_EMAIL_KEYS[legacyBase]
    const fromLegacy = SLUG_LOOKUP.get(legacyBase.toLowerCase())
    if (fromLegacy) return fromLegacy
  }

  return trimmed
}
