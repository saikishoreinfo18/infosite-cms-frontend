export type ChatRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  id: string
  role: ChatRole
  text: string
  createdAt: number
  /** True when the message represents an upstream/network failure. */
  error?: boolean
}

export interface ChatContextValue {
  messages: ChatMessage[]
  isOpen: boolean
  isSending: boolean
  error: string | null
  open: () => void
  close: () => void
  toggle: () => void
  /** Open the modal and immediately send the prompt (used by the home strip). */
  openWith: (prompt: string) => void
  send: (prompt: string) => void
  /** Re-send the last user message (used by the error-bubble retry button). */
  retry: () => void
  reset: () => void
}
