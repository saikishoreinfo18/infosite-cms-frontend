'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import type { ChatContextValue, ChatMessage } from './types'

const STORAGE_KEY = 'is.chat.v1'
const STORAGE_VERSION = 2

const ChatContext = createContext<ChatContextValue | null>(null)

interface PersistedState {
  v: number
  messages: ChatMessage[]
  updatedAt: number
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function loadFromStorage(): ChatMessage[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as PersistedState
    if (!parsed || parsed.v !== STORAGE_VERSION || !Array.isArray(parsed.messages)) {
      return []
    }
    return parsed.messages.filter(
      (m): m is ChatMessage =>
        !!m &&
        m.id !== 'greet' &&
        typeof m.id === 'string' &&
        typeof m.text === 'string' &&
        typeof m.role === 'string',
    )
  } catch {
    return []
  }
}

function saveToStorage(messages: ChatMessage[]) {
  if (typeof window === 'undefined') return
  try {
    const payload: PersistedState = { v: STORAGE_VERSION, messages, updatedAt: Date.now() }
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /** Storage may be full or unavailable (private mode). Silently ignore. */
  }
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const inFlight = useRef<AbortController | null>(null)

  useEffect(() => {
    setMessages(loadFromStorage())
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    saveToStorage(messages)
  }, [messages, hydrated])

  useEffect(() => {
    return () => {
      inFlight.current?.abort()
    }
  }, [])

  const performSend = useCallback(async (prompt: string) => {
    const trimmed = prompt.trim()
    if (!trimmed) return

    inFlight.current?.abort()
    const controller = new AbortController()
    inFlight.current = controller

    const userMessage: ChatMessage = {
      id: newId(),
      role: 'user',
      text: trimmed,
      createdAt: Date.now(),
    }
    setMessages((prev) => [...prev, userMessage])
    setIsSending(true)
    setError(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed }),
        signal: controller.signal,
      })

      const data = (await res.json().catch(() => null)) as
        | { reply?: string; error?: string }
        | null

      if (!res.ok || !data || typeof data.reply !== 'string') {
        const errMsg = data?.error || 'Something went wrong, please try again.'
        setError(errMsg)
        setMessages((prev) => [
          ...prev,
          {
            id: newId(),
            role: 'assistant',
            text: errMsg,
            createdAt: Date.now(),
            error: true,
          },
        ])
        return
      }

      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: 'assistant',
          text: data.reply || '',
          createdAt: Date.now(),
        },
      ])
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return
      const errMsg = 'Network error. Please check your connection and try again.'
      setError(errMsg)
      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: 'assistant',
          text: errMsg,
          createdAt: Date.now(),
          error: true,
        },
      ])
    } finally {
      if (inFlight.current === controller) {
        inFlight.current = null
        setIsSending(false)
      }
    }
  }, [])

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((v) => !v), [])

  const send = useCallback(
    (prompt: string) => {
      void performSend(prompt)
    },
    [performSend],
  )

  const openWith = useCallback(
    (prompt: string) => {
      setIsOpen(true)
      const trimmed = prompt.trim()
      if (trimmed) {
        void performSend(trimmed)
      }
    },
    [performSend],
  )

  const retry = useCallback(() => {
    setMessages((prev) => {
      let lastUserIndex = -1
      for (let i = prev.length - 1; i >= 0; i -= 1) {
        if (prev[i]?.role === 'user') {
          lastUserIndex = i
          break
        }
      }
      if (lastUserIndex === -1) return prev
      const lastPrompt = prev[lastUserIndex]?.text
      const trimmed = prev.slice(0, lastUserIndex)
      if (lastPrompt) {
        queueMicrotask(() => {
          void performSend(lastPrompt)
        })
      }
      return trimmed
    })
  }, [performSend])

  const reset = useCallback(() => {
    inFlight.current?.abort()
    inFlight.current = null
    setMessages([])
    setError(null)
    setIsSending(false)
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY)
      } catch {
        /** ignore */
      }
    }
  }, [])

  const value = useMemo<ChatContextValue>(
    () => ({
      messages,
      isOpen,
      isSending,
      error,
      open,
      close,
      toggle,
      send,
      openWith,
      retry,
      reset,
    }),
    [messages, isOpen, isSending, error, open, close, toggle, send, openWith, retry, reset],
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext)
  if (!ctx) {
    throw new Error('useChat must be used inside <ChatProvider>')
  }
  return ctx
}

export function useOptionalChat(): ChatContextValue | null {
  return useContext(ChatContext)
}
