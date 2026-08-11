'use client'

import React, { useState } from 'react'

const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: '#fff',
}

export const ContactForm = () => {
  const [status, setStatus] = useState<'idle' | 'done'>('idle')

  if (status === 'done') {
    return (
      <div className="rounded-4 p-5 text-center h-100 d-flex flex-column justify-content-center" style={{ background: 'rgba(59,150,255,0.07)', border: '1px solid rgba(59,150,255,0.35)' }}>
        <p className="text-white fw-bold fs-4 mb-2">Thank you for your interest in Info Services!</p>
        <p className="text-white-50 mb-0">Our team will get back to you within one business day.</p>
      </div>
    )
  }

  return (
    <form
      className="rounded-4 p-4 p-lg-5"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
      onSubmit={(e) => {
        e.preventDefault()
        setStatus('done')
      }}
    >
      <div className="mb-3">
        <label htmlFor="cf-name" className="form-label text-white-50 fw-semibold small">
          Full Name <span style={{ color: '#3B96FF' }}>*</span>
        </label>
        <input id="cf-name" name="name" required className="form-control py-3" style={inputStyle} placeholder="Jane Smith" />
      </div>
      <div className="mb-3">
        <label htmlFor="cf-email" className="form-label text-white-50 fw-semibold small">
          Work Email <span style={{ color: '#3B96FF' }}>*</span>
        </label>
        <input id="cf-email" name="email" type="email" required className="form-control py-3" style={inputStyle} placeholder="jane@company.com" />
      </div>
      <div className="mb-3">
        <label htmlFor="cf-phone" className="form-label text-white-50 fw-semibold small">
          Phone Number
        </label>
        <input id="cf-phone" name="phone" type="tel" className="form-control py-3" style={inputStyle} placeholder="+1 (555) 000-0000" />
      </div>
      <div className="mb-4">
        <label htmlFor="cf-message" className="form-label text-white-50 fw-semibold small">
          Message <span style={{ color: '#3B96FF' }}>*</span>
        </label>
        <textarea id="cf-message" name="message" required rows={4} className="form-control py-3" style={inputStyle} placeholder="Tell us about your project…" />
      </div>
      <button type="submit" className="v5-btn-outline border-0 w-100 py-3">
        Start the Conversation
      </button>
    </form>
  )
}
