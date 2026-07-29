import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

import {
  revalidateBlogAuthor,
  revalidateBlogPost,
  revalidateBlogTag,
  revalidateCaseStudy,
  revalidateEntireSite,
  revalidateHomePage,
  revalidateMediaAssets,
  revalidatePageBySlug,
  revalidateSiteLayout,
  revalidateWhitepaper,
} from '@/lib/revalidateSite'

type SlugDoc = { slug?: string | null }

export const revalidateLayoutGlobalHook: GlobalAfterChangeHook = async () => {
  // Navigation/footer affect every page — invalidate layout + main indexes.
  revalidateEntireSite()
}

export const revalidateHomeGlobalHook: GlobalAfterChangeHook = async () => {
  revalidateHomePage()
  revalidateSiteLayout()
}

export const revalidatePageHook: CollectionAfterChangeHook = async ({ context, doc }) => {
  if (context.skipRevalidate) return

  revalidatePageBySlug((doc as SlugDoc)?.slug)
  revalidateHomePage()
}

export const revalidatePageDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  revalidatePageBySlug((doc as SlugDoc)?.slug)
  revalidateHomePage()
}

export const revalidateBlogPostHook: CollectionAfterChangeHook = async ({ doc, previousDoc }) => {
  revalidateBlogPost((doc as SlugDoc)?.slug)
  const prevSlug = (previousDoc as SlugDoc | undefined)?.slug
  const nextSlug = (doc as SlugDoc)?.slug
  if (prevSlug && nextSlug && prevSlug !== nextSlug) {
    revalidateBlogPost(prevSlug)
  }
}

export const revalidateBlogPostDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  revalidateBlogPost((doc as SlugDoc)?.slug)
}

export const revalidateBlogTagHook: CollectionAfterChangeHook = async ({ doc }) => {
  revalidateBlogTag((doc as SlugDoc)?.slug)
}

export const revalidateBlogTagDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  revalidateBlogTag((doc as SlugDoc)?.slug)
}

export const revalidateBlogAuthorHook: CollectionAfterChangeHook = async ({ doc }) => {
  revalidateBlogAuthor((doc as SlugDoc)?.slug)
}

export const revalidateBlogAuthorDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  revalidateBlogAuthor((doc as SlugDoc)?.slug)
}

export const revalidateCaseStudyHook: CollectionAfterChangeHook = async ({ context, doc }) => {
  if (context.skipRevalidate) return
  revalidateCaseStudy((doc as SlugDoc)?.slug)
}

export const revalidateCaseStudyDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  revalidateCaseStudy((doc as SlugDoc)?.slug)
}

export const revalidateWhitepaperHook: CollectionAfterChangeHook = async ({ doc }) => {
  revalidateWhitepaper((doc as SlugDoc)?.slug)
}

export const revalidateWhitepaperDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  revalidateWhitepaper((doc as SlugDoc)?.slug)
}

export const revalidateMediaHook: CollectionAfterChangeHook = async () => {
  revalidateEntireSite()
  revalidateMediaAssets()
}

export const revalidateMediaDeleteHook: CollectionAfterDeleteHook = async () => {
  revalidateEntireSite()
  revalidateMediaAssets()
}
