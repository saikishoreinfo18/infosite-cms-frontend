import { notFound } from 'next/navigation'

/**
 * Legacy `/services/*` detail routes — removed (Payload `services` collection deleted).
 * Use `/capability/*` pages in the `pages` collection.
 */
export default function ServiceDetailPage() {
  notFound()
}
