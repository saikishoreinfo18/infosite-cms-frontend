'use client'

import { useState, type FormEvent } from 'react'

import { FormFeedback } from '@/components/forms/FormFeedback'
import { validateContactPayload } from '@/lib/contactFormFields'
import { buildContactPayload } from '@/lib/marketingForms'
import { submitContactForm } from '@/lib/marketingFormsClient'

type Props = {
  submitLabel?: string | null
}

const inputStyle = {
  background: 'rgba(255,255,255,0.05)',
  borderColor: 'rgba(255,255,255,0.10)',
  fontSize: '0.95rem',
} as const

export function GetInTouchForm({ submitLabel }: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')
  const buttonLabel = submitLabel?.trim() || 'Send Message'

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'loading') return

    const form = event.currentTarget
    const data = new FormData(form)
    const payload = buildContactPayload({
      name: String(data.get('name') || ''),
      email: String(data.get('email') || ''),
      phoneNumber: String(data.get('phoneNumber') || ''),
      message: String(data.get('message') || ''),
    })

    const validationError = validateContactPayload(payload)
    if (validationError) {
      setStatus('error')
      setFeedback(validationError)
      return
    }

    setStatus('loading')
    setFeedback('')

    try {
      const result = await submitContactForm(payload)
      setStatus('success')
      setFeedback(result.message || 'Email sent successfully!')
      form.reset()
    } catch (err) {
      setStatus('error')
      setFeedback(err instanceof Error ? err.message : 'Submission failed')
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="row text-start get-touch-form-grid g-3">
        <div className="col-12">
          <label className="form-label text-white fw-semibold small mb-2 get-touch-label" htmlFor="get-touch-name">
            Full Name
          </label>
          <input
            id="get-touch-name"
            name="name"
            type="text"
            className="form-control text-white py-3 rounded-3 get-touch-input"
            placeholder="Full Name"
            style={inputStyle}
            required
          />
        </div>
        <div className="col-12">
          <label className="form-label text-white fw-semibold small mb-2 get-touch-label" htmlFor="get-touch-email">
            Work Email
          </label>
          <input
            id="get-touch-email"
            name="email"
            type="email"
            className="form-control text-white py-3 rounded-3 get-touch-input"
            placeholder="Work Email"
            style={inputStyle}
            required
          />
        </div>
        <div className="col-12">
          <label className="form-label text-white fw-semibold small mb-2 get-touch-label" htmlFor="get-touch-phone-number">
            Phone Number
          </label>
          <input
            id="get-touch-phone-number"
            name="phoneNumber"
            type="tel"
            className="form-control text-white py-3 rounded-3 get-touch-input"
            placeholder="Phone Number"
            style={inputStyle}
            required
            inputMode="tel"
            autoComplete="tel"
          />
        </div>
        <div className="col-12">
          <label className="form-label text-white fw-semibold small mb-2 get-touch-label" htmlFor="get-touch-message">
            Message
          </label>
          <textarea
            id="get-touch-message"
            name="message"
            className="form-control text-white py-3 rounded-3 get-touch-input"
            rows={4}
            placeholder="Tell Us a Little About What You Need"
            style={{ ...inputStyle, resize: 'none' }}
          />
        </div>
        <div className="col-12">
          <button
            type="submit"
            className="v5-btn-outline text-decoration-none w-100 contact-send-button get-touch-submit"
            style={{ justifyContent: 'center' }}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Sending…' : buttonLabel}
          </button>
          <FormFeedback
            status={status === 'loading' ? 'idle' : status}
            message={feedback}
          />
        </div>
      </div>
    </form>
  )
}
