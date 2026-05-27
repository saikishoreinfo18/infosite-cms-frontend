'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useChat } from './ChatProvider'

const STRIP_FIELD_SELECTOR = '.figma-search-strip .figma-search-field'

function focusHomeSearchStrip(): boolean {
  if (typeof document === 'undefined') return false
  const field = document.querySelector(STRIP_FIELD_SELECTOR) as HTMLInputElement | null
  if (!field) return false
  field.scrollIntoView({ behavior: 'smooth', block: 'center' })
  field.focus()
  return true
}

export function ChatLauncher() {
  const { isOpen, open, messages } = useChat()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null
  if (isOpen) return null
  if (pathname?.startsWith('/admin')) return null

  const hasHistory = messages.length > 0

  const handleClick = () => {
    if (hasHistory) {
      open()
      return
    }
    if (!focusHomeSearchStrip()) {
      open()
    }
  }

  return (
    <button
      type="button"
      className="chat-launcher"
      onClick={handleClick}
      aria-label={hasHistory ? 'Reopen Info Services AI chat' : 'Open Info Services AI search'}
    >
      <span className="chat-launcher-icon" aria-hidden="true">
        <i className="bi bi-chat-dots-fill" />
      </span>
      <span className="chat-launcher-label">Ask AI</span>
      {hasHistory ? <span className="chat-launcher-badge" aria-hidden="true" /> : null}
    </button>
  )
}
