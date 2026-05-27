import { notFound } from 'next/navigation'

/**
 * Legacy `/services` archive — removed (see `services/_backup-services-archive.tsx`).
 * Use `/capabilities` and `/capability/*` instead.
 */
export default function ServicesArchivePage() {
  notFound()
}
