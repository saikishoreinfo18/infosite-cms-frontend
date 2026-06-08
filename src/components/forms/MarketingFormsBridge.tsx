'use client'

import { useEffect } from 'react'

import { validateContactPayload } from '@/lib/contactFormFields'
import { buildContactPayload } from '@/lib/marketingForms'
import { submitContactForm } from '@/lib/marketingFormsClient'

function readField(form: HTMLFormElement, name: string) {
  const field = form.elements.namedItem(name)
  if (!field) return ''
  if (field instanceof RadioNodeList) {
    return String(field.value || '')
  }
  if ('value' in field) {
    return String(field.value || '')
  }
  return ''
}

/** HTML embed forms only — React footer form handles its own submit. */
function isEmbedContactForm(form: HTMLFormElement) {
  if (form.closest('.get-touch-form-panel')) return false
  return form.dataset.marketingForm === 'contact' || Boolean(form.closest('.contact-inline-form-root'))
}

function readLegacyContactFields(form: HTMLFormElement) {
  const nameInput = form.querySelector('input[name="name"]') as HTMLInputElement | null
  const textInputs = Array.from(form.querySelectorAll('input[type="text"]')) as HTMLInputElement[]
  const emailInput = form.querySelector('input[type="email"]') as HTMLInputElement | null
  const telInput = form.querySelector('input[type="tel"]') as HTMLInputElement | null
  const messageInput = form.querySelector('textarea') as HTMLTextAreaElement | null

  if (nameInput) {
    return {
      name: nameInput.value,
      email: emailInput?.value || '',
      phoneNumber: telInput?.value || readField(form, 'phoneNumber'),
      message: messageInput?.value || '',
    }
  }

  return {
    firstName: textInputs[0]?.value || '',
    lastName: textInputs[1]?.value || '',
    email: emailInput?.value || '',
    phoneNumber: telInput?.value || readField(form, 'phoneNumber'),
    message: messageInput?.value || '',
  }
}

function readContactFields(form: HTMLFormElement) {
  const named = {
    name: readField(form, 'name'),
    email: readField(form, 'email'),
    phoneNumber: readField(form, 'phoneNumber'),
    message: readField(form, 'message'),
  }

  if (named.name || named.email || named.phoneNumber || named.message) {
    return named
  }

  return readLegacyContactFields(form)
}

function setFormFeedback(form: HTMLFormElement, type: 'success' | 'error', message: string) {
  form.querySelectorAll('[data-marketing-form-feedback]').forEach((node) => node.remove())

  if (!message) return

  const node = document.createElement('div')
  node.setAttribute('data-marketing-form-feedback', '')
  node.setAttribute('role', 'status')
  node.setAttribute('aria-live', 'polite')
  node.className = `alert alert-${type === 'success' ? 'success' : 'danger'} mt-3 mb-0 small`
  node.textContent = message

  const submitRow = form.querySelector('button[type="submit"]')?.closest('.col-12') || form
  submitRow.appendChild(node)
}

function setSubmitLoading(form: HTMLFormElement, loading: boolean) {
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (!submit) return
  if (!submit.dataset.defaultLabel) {
    submit.dataset.defaultLabel = submit.textContent?.trim() || 'Send Message'
  }
  submit.disabled = loading
  submit.textContent = loading ? 'Sending…' : submit.dataset.defaultLabel
}

/** Patches older CMS HTML that is missing the phone field. */
function ensurePhoneField(form: HTMLFormElement) {
  if (form.querySelector('[name="phoneNumber"]')) return

  const emailField = form.querySelector('input[type="email"]')
  const emailRow = emailField?.closest('.col-12, .col-md-6, [class*="col-"]')
  if (!emailRow) return

  const phoneRow = document.createElement('div')
  phoneRow.className = 'col-12'
  phoneRow.setAttribute('data-marketing-phone-injected', '')
  phoneRow.innerHTML = `
    <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-phone-number">Phone Number</label>
    <input id="contact-inline-phone-number" name="phoneNumber" type="tel" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Phone Number" required inputmode="tel" autocomplete="tel" />
  `

  emailRow.insertAdjacentElement('afterend', phoneRow)
}

/** Replaces legacy multi-field CMS markup with the API-aligned 4-field form. */
function normalizeEmbedContactForm(form: HTMLFormElement) {
  if (form.dataset.marketingFormNormalized === '1') return
  if (!form.closest('.contact-inline-form-root')) return
  if (form.querySelector('input[name="name"]')) {
    form.dataset.marketingFormNormalized = '1'
    return
  }

  const grid = form.querySelector('.contact-inline-form-grid, .row')
  if (!grid) return

  grid.innerHTML = `
    <div class="col-12">
      <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-name">Full Name</label>
      <input id="contact-inline-name" name="name" type="text" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Full Name" required />
    </div>
    <div class="col-12">
      <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-email">Work Email</label>
      <input id="contact-inline-email" name="email" type="email" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Work Email" required />
    </div>
    <div class="col-12">
      <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-phone-number">Phone Number</label>
      <input id="contact-inline-phone-number" name="phoneNumber" type="tel" class="form-control text-white py-3 rounded-3 contact-inline-input" placeholder="Phone Number" required inputmode="tel" autocomplete="tel" />
    </div>
    <div class="col-12">
      <label class="form-label text-white fw-semibold small mb-2 contact-inline-label" for="contact-inline-message">Message</label>
      <textarea id="contact-inline-message" name="message" class="form-control text-white py-3 rounded-3 contact-inline-input" rows="4" placeholder="Tell Us a Little About What You Need" style="resize: none;"></textarea>
    </div>
    <div class="col-12">
      <button type="submit" class="v5-btn-outline text-decoration-none w-100 contact-send-button contact-inline-submit" style="justify-content: center;">Send Message</button>
    </div>
  `

  form.dataset.marketingFormNormalized = '1'
}

export function MarketingFormsBridge() {
  useEffect(() => {
    document.querySelectorAll<HTMLFormElement>('.contact-inline-form-root form').forEach((form) => {
      normalizeEmbedContactForm(form)
      ensurePhoneField(form)
    })

    const onSubmit = async (event: Event) => {
      const target = event.target
      if (!(target instanceof HTMLFormElement)) return
      if (!isEmbedContactForm(target)) return
      if (target.dataset.marketingSubmitLock === '1') return

      event.preventDefault()
      event.stopImmediatePropagation()

      const fields = readContactFields(target)
      const payload = buildContactPayload(fields)

      const validationError = validateContactPayload(payload)
      if (validationError) {
        setFormFeedback(target, 'error', validationError)
        return
      }

      target.dataset.marketingSubmitLock = '1'
      setSubmitLoading(target, true)
      setFormFeedback(target, 'success', '')

      try {
        const result = await submitContactForm(payload)
        setFormFeedback(target, 'success', result.message || 'Email sent successfully!')
        target.reset()
      } catch (err) {
        setFormFeedback(
          target,
          'error',
          err instanceof Error ? err.message : 'Submission failed',
        )
      } finally {
        delete target.dataset.marketingSubmitLock
        setSubmitLoading(target, false)
      }
    }

    document.addEventListener('submit', onSubmit, true)
    return () => document.removeEventListener('submit', onSubmit, true)
  }, [])

  return null
}
