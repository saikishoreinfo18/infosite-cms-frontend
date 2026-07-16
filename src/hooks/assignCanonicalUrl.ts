import type { CollectionBeforeChangeHook, GlobalBeforeChangeHook } from 'payload'

type DocumentWithSeo = {
  slug?: string
  seo?: { canonicalUrl?: string | null } | null
}

function hasValue(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function applyCanonicalDefault(
  data: DocumentWithSeo,
  originalDoc: DocumentWithSeo | undefined,
  getRoute: (slug: string | undefined) => string,
): DocumentWithSeo {
  const nextRoute = getRoute(typeof data.slug === 'string' ? data.slug : originalDoc?.slug)
  const previousRoute = getRoute(originalDoc?.slug)
  const currentSeo = data.seo ?? originalDoc?.seo ?? {}
  const currentCanonical = currentSeo.canonicalUrl

  // Blank values are generated. A generated value follows slug changes, while a
  // different value is an editor override and must never be replaced.
  if (!hasValue(currentCanonical) || currentCanonical === previousRoute) {
    return { ...data, seo: { ...currentSeo, canonicalUrl: nextRoute } }
  }

  return data
}

export function assignCollectionCanonicalUrl(getRoute: (slug: string | undefined) => string): CollectionBeforeChangeHook {
  return ({ data, originalDoc }) => applyCanonicalDefault(data as DocumentWithSeo, originalDoc as DocumentWithSeo, getRoute) as never
}

export const assignHomeCanonicalUrl: GlobalBeforeChangeHook = ({ data, originalDoc }) =>
  applyCanonicalDefault(data as DocumentWithSeo, originalDoc as DocumentWithSeo, () => '/') as never
