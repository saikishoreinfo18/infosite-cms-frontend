'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { useChat } from './ChatProvider'
import type { ChatMessage } from './types'

const URL_RE = /(https?:\/\/[^\s)]+|www\.[^\s)]+)/gi
const BOLD_RE = /\*\*([^*]+)\*\*/g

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

function formatInline(text: string) {
  if (!BOLD_RE.test(text)) return linkify(text)
  BOLD_RE.lastIndex = 0
  const nodes: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = BOLD_RE.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(<span key={key++}>{linkify(text.slice(last, match.index))}</span>)
    }
    nodes.push(
      <strong key={key++} className="chat-strong">
        {linkify(match[1])}
      </strong>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) {
    nodes.push(<span key={key++}>{linkify(text.slice(last))}</span>)
  }
  return nodes.length ? nodes : linkify(text)
}

function formatLines(text: string) {
  return text.split(/\n+/).map((line, idx, arr) => (
    <span key={idx}>
      {formatInline(line)}
      {idx < arr.length - 1 ? <br /> : null}
    </span>
  ))
}

function MessageLine({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <div
      className={`chat-msg chat-msg-${isUser ? 'user' : 'assistant'}`}
      data-error={message.error ? 'true' : undefined}
    >
      <div className="chat-msg-text">{formatLines(message.text)}</div>
    </div>
  )
}

function GeneratingState() {
  return (
    <div className="chat-modal-generating" aria-live="polite" aria-busy="true">
      <div className="chat-modal-spinner" aria-hidden="true" />
      <p className="chat-modal-generating-title">Generating response…</p>
      <p className="chat-modal-generating-sub">
        Fetching details from the Info Services assistant.
      </p>
    </div>
  )
}

function GearIcon() {
  return (
    <div
      className="chat-input-icon-wrap figma-search-icon-wrap d-flex align-items-center justify-content-center flex-shrink-0"
      aria-hidden="true"
    >
      <div className="position-relative d-flex align-items-center justify-content-center figma-gear-stack">
        <i className="bi bi-gear-fill position-absolute figma-gear-icon" />
        <i className="bi bi-cloud-fill position-absolute z-1 figma-cloud-icon" />
      </div>
    </div>
  )
}

export function ChatModal() {
  const { messages, isOpen, isSending, close, send, retry, error } = useChat()
  const [draft, setDraft] = useState('')
  const [mounted, setMounted] = useState(false)
  const transcriptRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const titleId = useId()

  const hasConversation = messages.length > 0 || isSending
  const hasAssistantReply = messages.some((m) => m.role === 'assistant')
  const showFullPageGenerating = isSending && !hasAssistantReply
  const lastMessage = messages[messages.length - 1]
  const showRetry = !isSending && lastMessage?.error === true

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined
    const originalOverflow = document.body.style.overflow
    document.body.classList.add('chat-modal-open')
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
      document.body.classList.remove('chat-modal-open')
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(focusTimer)
    }
  }, [isOpen, close])

  useEffect(() => {
    if (!isOpen || !hasConversation) return
    const node = transcriptRef.current
    if (!node) return
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' })
  }, [messages, isSending, isOpen, hasConversation])

  if (!mounted || !isOpen) return null

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const value = draft.trim()
    if (!value || isSending) return
    setDraft('')
    send(value)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  return createPortal(
    <div
      className="chat-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className={`chat-modal-panel${hasConversation ? '' : ' chat-modal-panel--idle'}`}
      >
        <div className="container d-flex flex-column flex-grow-1 min-h-0 h-100">
          <header className="chat-modal-topbar d-flex justify-content-end flex-shrink-0">
            <span className="visually-hidden" id={titleId}>
              Info Services AI search
            </span>
            <button
              type="button"
              className="chat-modal-close"
              aria-label="Close chat"
              onClick={close}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </header>

        {hasConversation ? (
          <div className="chat-modal-body">
            {showFullPageGenerating ? (
              <GeneratingState />
            ) : (
              <div
                className="chat-modal-transcript px-3 px-md-4 py-2 pb-4"
                ref={transcriptRef}
              >
                {messages.map((m) => (
                  <MessageLine key={m.id} message={m} />
                ))}
                {isSending && hasAssistantReply ? <GeneratingState /> : null}
                {showRetry ? (
                  <div className="chat-modal-retry-wrap">
                    <button type="button" className="chat-retry-btn" onClick={retry}>
                      <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Retry last
                      message
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ) : null}

        <form
          className={`chat-modal-form${hasConversation ? '' : ' chat-modal-form--idle'}`}
          onSubmit={handleSubmit}
        >
          <label htmlFor={`${titleId}-input`} className="visually-hidden">
            Ask a question or initiate a search
          </label>
          <div className="chat-modal-input-wrap figma-ai-search-input-wrap d-flex align-items-center">
            <GearIcon />
            <input
              ref={inputRef}
              id={`${titleId}-input`}
              type="text"
              className="form-control border-0 shadow-none py-2 flex-grow-1 rounded-0 figma-search-field chat-modal-field"
              placeholder="Please ask a question or initiate a search"
              value={draft}
              disabled={isSending}
              onChange={(e) => setDraft(e.target.value)}
              autoComplete="off"
            />
            <button
              type="submit"
              className="btn d-flex align-items-center justify-content-center flex-shrink-0 me-1 figma-search-btn chat-modal-submit"
              disabled={isSending || !draft.trim()}
              aria-label="Send message"
            >
              <i className="bi bi-search figma-search-icon-mag" aria-hidden="true" />
            </button>
          </div>
          {error ? (
            <p className="chat-modal-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>
        </div>
      </div>
    </div>,
    document.body,
  )
}
