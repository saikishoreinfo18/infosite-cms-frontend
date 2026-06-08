type Props = {
  status: 'idle' | 'success' | 'error'
  message?: string
}

export function FormFeedback({ status, message }: Props) {
  if (status === 'idle' || !message) return null

  const className =
    status === 'success'
      ? 'alert alert-success mt-3 mb-0 small'
      : 'alert alert-danger mt-3 mb-0 small'

  return (
    <div className={className} role="status" aria-live="polite">
      {message}
    </div>
  )
}
