'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useChat } from './ChatProvider'
import type { ChatMessage } from './types'

const GREETING_TEXT =
  'Hi! Ask me anything about Info Services — capabilities, products, case studies.'

function formatLines(text: string) {
  return text.split(/\n+/).map((line, idx, arr) => (
    <span key={idx}>
      {linkify(line)}
      {idx < arr.length - 1 ? <br /> : null}
    </span>
  ))
}

const URL_RE = /(https?:\/\/[^\s)]+|www\.[^\s)]+)/gi

function linkify(input: string) {
  const parts = input.split(URL_RE)
  if (parts.length === 1) return input
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      const href = part.startsWith('http') ? part : `https://${part}`
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="chat-link"
        >
          {part}
        </a>
      )
    }
    return part
  })
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <div
      className={`chat-row chat-row-${isUser ? 'user' : 'assistant'}`}
      data-error={message.error ? 'true' : undefined}
    >
      {!isUser ? (
        <div className="chat-avatar" aria-hidden="true">
          <i className="bi bi-stars" />
        </div>
      ) : null}
      <div className="chat-bubble">
        <div className="chat-bubble-text">{formatLines(message.text)}</div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="chat-row chat-row-assistant" aria-live="polite" aria-label="Assistant is typing">
      <div className="chat-avatar" aria-hidden="true">
        <i className="bi bi-stars" />
      </div>
      <div className="chat-bubble chat-bubble-typing">
        <span className="chat-typing-dot" />
        <span className="chat-typing-dot" />
        <span className="chat-typing-dot" />
      </div>
    </div>
  )
}

export function ChatModal() {
  const { messages, isOpen, isSending, close, send, retry, reset, error } = useChat()
  const [draft, setDraft] = useState('')
  const [mounted, setMounted] = useState(false)
  const transcriptRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const titleId = useId()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    window.addEventListener('keydown', onKey)
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 30)

    return () => {
      document.body.style.overflow = original
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(focusTimer)
    }
  }, [isOpen, close])

  useEffect(() => {
    if (!isOpen) return
    const node = transcriptRef.current
    if (!node) return
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' })
  }, [messages, isSending, isOpen])

  const visibleMessages = useMemo<ChatMessage[]>(() => {
    if (messages.length > 0) return messages
    return [
      {
        id: 'greet',
        role: 'assistant',
        text: GREETING_TEXT,
        createdAt: 0,
      },
    ]
  }, [messages])

  if (!mounted || !isOpen) return null

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const value = draft.trim()
    if (!value || isSending) return
    setDraft('')
    send(value)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      const form = (e.currentTarget.closest('form') as HTMLFormElement | null) ?? null
      form?.requestSubmit()
    }
  }

  const lastMessage = messages[messages.length - 1]
  const showRetry = !isSending && lastMessage?.error === true

  return createPortal(
    <div
      className="chat-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="chat-modal-backdrop"
        aria-label="Close chat"
        onClick={close}
      />
      <div className="chat-modal-panel" ref={dialogRef}>
        <header className="chat-modal-header">
          <div className="chat-modal-heading">
            <span className="chat-modal-icon" aria-hidden="true">
              <i className="bi bi-stars" />
            </span>
            <div className="chat-modal-heading-text">
              <h2 id={titleId} className="chat-modal-title">
                Ask Info Services AI
              </h2>
              <p className="chat-modal-subtitle">
                Capabilities, products, case studies — ask anything.
              </p>
            </div>
          </div>
          <div className="chat-modal-actions">
            <button
              type="button"
              className="chat-modal-clear"
              onClick={reset}
              disabled={messages.length === 0}
            >
              <i className="bi bi-arrow-counterclockwise" aria-hidden="true" /> New chat
            </button>
            <button
              type="button"
              className="chat-modal-close"
              aria-label="Close chat"
              onClick={close}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="chat-modal-transcript" ref={transcriptRef}>
          {visibleMessages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          {isSending ? <TypingIndicator /> : null}
          {showRetry ? (
            <div className="chat-row chat-row-retry">
              <button type="button" className="chat-retry-btn" onClick={retry}>
                <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Retry last message
              </button>
            </div>
          ) : null}
        </div>

        <form className="chat-modal-form" onSubmit={handleSubmit}>
          <label htmlFor={`${titleId}-input`} className="visually-hidden">
            Type your message
          </label>
          <textarea
            ref={inputRef}
            id={`${titleId}-input`}
            className="chat-modal-input"
            placeholder="Ask a question…"
            rows={1}
            value={draft}
            disabled={isSending}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="submit"
            className="chat-modal-send"
            disabled={isSending || !draft.trim()}
            aria-label="Send message"
          >
            <i className="bi bi-send-fill" aria-hidden="true" />
          </button>
        </form>
        {error ? (
          <div className="chat-modal-footer-note" role="status">
            {error}
          </div>
        ) : (
          <div className="chat-modal-footer-note chat-modal-footer-hint">
            Press <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for newline
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
