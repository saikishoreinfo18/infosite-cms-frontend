'use client'

import { useEffect } from 'react'

import { useChat } from './ChatProvider'

const STRIP_SELECTOR = '.figma-search-strip'
const FIELD_SELECTOR = '.figma-search-field, input[type="text"], textarea'
const TRIGGER_SELECTOR = '.figma-search-btn, button'

function findStrip(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest(STRIP_SELECTOR) as HTMLElement | null
}

function readPrompt(strip: HTMLElement, hint?: HTMLElement | null): string {
  if (hint instanceof HTMLInputElement || hint instanceof HTMLTextAreaElement) {
    if (hint.value) return hint.value
  }
  const field = strip.querySelector(FIELD_SELECTOR) as
    | HTMLInputElement
    | HTMLTextAreaElement
    | null
  return (field?.value || '').toString()
}

export function AiSearchStripBridge() {
  const { openWith, open } = useChat()

  useEffect(() => {
    if (typeof document === 'undefined') return undefined

    const onSubmit = (event: Event) => {
      const strip = findStrip(event.target)
      if (!strip) return
      event.preventDefault()
      const value = readPrompt(strip)
      if (value.trim()) openWith(value)
      else open()
    }

    const onClick = (event: MouseEvent) => {
      const strip = findStrip(event.target)
      if (!strip) return
      const target = event.target as HTMLElement
      const trigger = target.closest(TRIGGER_SELECTOR)
      const field = target.closest(FIELD_SELECTOR)
      if (!trigger && !field) return
      event.preventDefault()
      const value = readPrompt(strip, trigger as HTMLElement | null)
      if (value.trim()) openWith(value)
      else open()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return
      const strip = findStrip(event.target)
      if (!strip) return
      const target = event.target as HTMLElement | null
      if (
        !(target instanceof HTMLInputElement) &&
        !(target instanceof HTMLTextAreaElement)
      ) {
        return
      }
      event.preventDefault()
      const value = readPrompt(strip, target)
      if (value.trim()) openWith(value)
      else open()
    }

    document.addEventListener('submit', onSubmit, true)
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKeyDown, true)

    return () => {
      document.removeEventListener('submit', onSubmit, true)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [open, openWith])

  return null
}
