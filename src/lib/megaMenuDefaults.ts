import { resolveMediaURL } from '@/lib/mediaUrl'
import { resolvePublicAssetUrl } from '@/lib/s3PublicUrl'

export type MegaMenuLink = { label: string; href: string }
export type MegaMenuGroup = { title: string; links: MegaMenuLink[] }
export type MegaMenuCapabilityColumn = { groups: MegaMenuGroup[] }

export type MegaMenuAccelerator = {
  label: string
  href: string
  image?: string | null
  imagePath?: string | null
}

export type MegaMenuPartner = {
  title: string
  href: string
  image?: string | null
  imagePath?: string | null
  isSvg?: boolean | null
}

export type MegaMenuData = {
  capabilitiesTitle?: string | null
  acceleratorsTitle?: string | null
  partnersTitle?: string | null
  capabilityColumns?: MegaMenuCapabilityColumn[] | null
  accelerators?: MegaMenuAccelerator[] | null
  partners?: MegaMenuPartner[] | null
}

export type ResolvedMegaMenu = {
  capabilitiesTitle: string
  acceleratorsTitle: string
  partnersTitle: string
  capabilityColumns: MegaMenuCapabilityColumn[]
  accelerators: Array<{ label: string; href: string; image?: string }>
  partners: Array<{ title: string; href: string; image: string; isSvg?: boolean }>
}

export const DEFAULT_MEGA_MENU: MegaMenuData = {
  capabilitiesTitle: 'Capabilities',
  acceleratorsTitle: 'AI Accelerators',
  partnersTitle: 'Partnered With',
  capabilityColumns: [
    {
      groups: [
        {
          title: 'AI, Data & Intelligence',
          links: [
            { label: 'AI & ML Engineering', href: '/capability/ai-and-ml-services' },
            { label: 'Data & Analytics Engineering', href: '/capability/data-engineering-analytics' },
            { label: 'Intelligent Operations', href: '/capability/xops' },
          ],
        },
        {
          title: 'Enterprise Business Systems',
          links: [
            { label: 'SAP', href: '/technology/sap' },
            { label: 'ServiceNow', href: '/technology/servicenow' },
            { label: 'Salesforce', href: '/capability/salesforce' },
          ],
        },
        {
          title: 'Strategy & Transformation',
          links: [{ label: 'IT Strategy & Advisory', href: '/capabilities' }],
        },
      ],
    },
    {
      groups: [
        {
          title: 'Cloud & Engineering Platforms',
          links: [
            { label: 'Cloud Native Engineering', href: '/capability/cloud-native' },
            { label: 'Application Modernization', href: '/capability/cloud-migration-services' },
            { label: 'Digital Manufacturing', href: '/capabilities' },
          ],
        },
        {
          title: 'Run, Secure & Scale',
          links: [
            { label: 'Managed Services', href: '/capability/managed-service-providers' },
            { label: 'Cyber Security', href: '/capability/cybersecurity' },
            { label: 'Global Capability Centers', href: '/capability/gcc' },
          ],
        },
      ],
    },
  ],
  accelerators: [
    { label: 'Clair AI', href: '/ip-clair-ai', imagePath: '/figma-images/menu-logos/clair.png' },
    { label: 'AdContext IQ', href: '/ip-accelerators', imagePath: '/figma-images/menu-logos/adcontext.png' },
    { label: 'INFOX', href: '/ip-accelerators', imagePath: '/figma-images/menu-logos/INFOX.png' },
    { label: 'HIRA', href: '/ip-accelerators', imagePath: '/figma-images/menu-logos/HIRA.png' },
    { label: 'Alert IQ', href: '/ip-accelerators', imagePath: '/figma-images/menu-logos/AlertIQ.png' },
  ],
  partners: [
    { title: 'AWS Partner', href: '/technology/aws', imagePath: '/figma-images/menu-logos/aws.png' },
    { title: 'Azure Partner', href: '/technology/azure', imagePath: '/figma-images/menu-logos/azure.png' },
    { title: 'Google Cloud Partner', href: '/technology/gcp', imagePath: '/figma-images/menu-logos/gcp.png' },
    { title: 'Databricks Partner', href: '/technology/databricks', imagePath: '/figma-images/menu-logos/databricks.png' },
    { title: 'SAP', href: '/technology/sap', imagePath: '/figma-images/menu-logos/SAP.png' },
    { title: 'ServiceNow', href: '/technology/servicenow', imagePath: '/figma-images/menu-logos/ServiceNow.png' },
    { title: 'Salesforce', href: '/capability/salesforce', imagePath: '/figma-images/menu-logos/Salesforce.png' },
  ],
}

function resolveMenuImage(
  imagePath?: string | null,
  image?: unknown,
  fallback = '/legacy/images/services-industries/services/Cloud-Native-Engineering.jpg',
): string {
  const uploaded = resolveMediaURL(image as { url?: string | null } | string | number | null | undefined)
  if (uploaded) return uploaded
  const path = (imagePath || '').trim()
  if (path) return resolvePublicAssetUrl(path)
  return resolvePublicAssetUrl(fallback)
}

function normalizeCapabilityColumns(columns: MegaMenuCapabilityColumn[] | null | undefined): MegaMenuCapabilityColumn[] {
  if (!Array.isArray(columns) || columns.length === 0) {
    return DEFAULT_MEGA_MENU.capabilityColumns || []
  }

  return columns
    .map((column) => ({
      groups: (column.groups || [])
        .map((group) => ({
          title: String(group.title || '').trim(),
          links: (group.links || [])
            .map((link) => ({
              label: String(link.label || '').trim(),
              href: String(link.href || '').trim(),
            }))
            .filter((link) => link.label && link.href),
        }))
        .filter((group) => group.title && group.links.length > 0),
    }))
    .filter((column) => column.groups.length > 0)
}

export function resolveMegaMenu(data?: MegaMenuData | null): ResolvedMegaMenu {
  const source = data || DEFAULT_MEGA_MENU

  const capabilityColumns = normalizeCapabilityColumns(source.capabilityColumns)
  const acceleratorsSource =
    Array.isArray(source.accelerators) && source.accelerators.length > 0
      ? source.accelerators
      : DEFAULT_MEGA_MENU.accelerators || []
  const partnersSource =
    Array.isArray(source.partners) && source.partners.length > 0 ? source.partners : DEFAULT_MEGA_MENU.partners || []

  return {
    capabilitiesTitle: source.capabilitiesTitle?.trim() || DEFAULT_MEGA_MENU.capabilitiesTitle || 'Capabilities',
    acceleratorsTitle: source.acceleratorsTitle?.trim() || DEFAULT_MEGA_MENU.acceleratorsTitle || 'AI Accelerators',
    partnersTitle: source.partnersTitle?.trim() || DEFAULT_MEGA_MENU.partnersTitle || 'Partnered With',
    capabilityColumns,
    accelerators: acceleratorsSource
      .map((item) => ({
        label: String(item.label || '').trim(),
        href: String(item.href || '').trim(),
        image: resolveMenuImage(item.imagePath, item.image),
      }))
      .filter((item) => item.label && item.href),
    partners: partnersSource
      .map((item) => ({
        title: String(item.title || '').trim(),
        href: String(item.href || '').trim(),
        image: resolveMenuImage(item.imagePath, item.image, '/figma-images/menu-logos/aws.png'),
        isSvg: Boolean(item.isSvg),
      }))
      .filter((item) => item.title && item.href && item.image),
  }
}
