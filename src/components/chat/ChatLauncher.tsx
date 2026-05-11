'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useChat } from './ChatProvider'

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

  return (
    <button
      type="button"
      className="chat-launcher"
      onClick={open}
      aria-label={hasHistory ? 'Reopen Info Services AI chat' : 'Open Info Services AI chat'}
    >
      <span className="chat-launcher-icon" aria-hidden="true">
        <i className="bi bi-chat-dots-fill" />
      </span>
      <span className="chat-launcher-label">Ask AI</span>
      {hasHistory ? <span className="chat-launcher-badge" aria-hidden="true" /> : null}
    </button>
  )
}
