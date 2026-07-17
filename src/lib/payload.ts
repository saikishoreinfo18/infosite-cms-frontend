import { getPayload } from 'payload'

import config from '@/payload.config'

let payloadPromise: ReturnType<typeof getPayload> | null = null

/** Shared Payload client. Resets after init failure so a transient DB blip cannot poison the process. */
export const getPayloadClient = () => {
  if (!payloadPromise) {
    payloadPromise = getPayload({ config }).catch((error) => {
      payloadPromise = null
      throw error
    })
  }

  return payloadPromise
}
