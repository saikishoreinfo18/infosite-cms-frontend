'use client'

import { useState, type FormEvent } from 'react'

import { FormFeedback } from '@/components/forms/FormFeedback'
import { resolveCaseStudyEmailKey } from '@/lib/caseStudyEmailKeys'
import { buildCaseStudyPayload } from '@/lib/marketingForms'
import { submitCaseStudyForm } from '@/lib/marketingFormsClient'

type Props = {
  caseStudySlug: string
  legacyHtmlPath?: string | null
}

export function CaseStudyRequestForm({ caseStudySlug, legacyHtmlPath }: Props) {
  const caseStudyApiKey = resolveCaseStudyEmailKey(caseStudySlug, legacyHtmlPath)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'loading') return

    const form = event.currentTarget
    const data = new FormData(form)
    const payload = buildCaseStudyPayload({
      name: String(data.get('name') || ''),
      email: String(data.get('email') || ''),
      companyName: String(data.get('companyName') || ''),
      caseStudyTitle: caseStudyApiKey,
    })

    if (!payload.name) {
      setStatus('error')
      setFeedback('"name" is required')
      return
    }
    if (!payload.email) {
      setStatus('error')
      setFeedback('"email" is required')
      return
    }
    if (!payload.companyName) {
      setStatus('error')
      setFeedback('"companyName" is required')
      return
    }

    setStatus('loading')
    setFeedback('')

    try {
      const result = await submitCaseStudyForm(payload)
      setStatus('success')
      setFeedback(result.message || 'Email sent successfully!')
      form.reset()
    } catch (err) {
      setStatus('error')
      setFeedback(err instanceof Error ? err.message : 'Submission failed')
    }
  }

  return (
    <div className="detail-sidebar-card mt-4 p-4 rounded-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
      <p className="case-related-nav__label mb-3">REQUEST THIS CASE STUDY</p>
      <p className="text-white-50 small mb-4 lh-base">
        Share your details and our team will follow up with the full story.
      </p>
      <form onSubmit={onSubmit} data-marketing-form="case-study" noValidate>
        <input type="hidden" name="caseStudyTitle" value={caseStudyApiKey} />
        <div className="d-flex flex-column gap-3">
          <div>
            <label className="form-label text-white-50 small mb-2" htmlFor="case-study-name">
              Full Name
            </label>
            <input
              id="case-study-name"
              name="name"
              type="text"
              className="form-control bg-transparent text-white border-secondary border-opacity-25 rounded-3 py-2 px-3"
              placeholder="John Doe"
              required
            />
          </div>
          <div>
            <label className="form-label text-white-50 small mb-2" htmlFor="case-study-email">
              Work Email
            </label>
            <input
              id="case-study-email"
              name="email"
              type="email"
              className="form-control bg-transparent text-white border-secondary border-opacity-25 rounded-3 py-2 px-3"
              placeholder="john@company.com"
              required
            />
          </div>
          <div>
            <label className="form-label text-white-50 small mb-2" htmlFor="case-study-company">
              Company
            </label>
            <input
              id="case-study-company"
              name="companyName"
              type="text"
              className="form-control bg-transparent text-white border-secondary border-opacity-25 rounded-3 py-2 px-3"
              placeholder="Acme Inc"
              required
            />
          </div>
          <button
            type="submit"
            className="v5-btn-outline text-decoration-none w-100"
            style={{ justifyContent: 'center' }}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Sending…' : 'Send Request'}
          </button>
          <FormFeedback
            status={status === 'loading' ? 'idle' : status}
            message={feedback}
          />
        </div>
      </form>
    </div>
  )
}
