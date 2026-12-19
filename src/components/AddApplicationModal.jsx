import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { applicationStatuses } from '../constants/applicationStatuses.js'
import { getApiErrorMessage } from '../services/apiClient.js'
import useDialogAccessibility from '../hooks/useDialogAccessibility.js'

const today = new Date()
const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

function AddApplicationModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    company: '',
    role: '',
    location: '',
    type: 'Internship',
    status: 'Applied',
    appliedAt: localToday,
    jobLink: '',
    notes: '',
    nextStep: '',
    nextStepAt: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [validationError, setValidationError] = useState('')
  const companyInputRef = useRef(null)
  const roleInputRef = useRef(null)
  const dialogRef = useDialogAccessibility({ onClose, canClose: !isSubmitting })

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if ((name === 'company' || name === 'role') && value.trim()) setValidationError('')
  }

  async function submitForm(event) {
    event.preventDefault()
    const company = form.company.trim()
    const role = form.role.trim()
    if (!company) {
      setValidationError('Please enter a company name.')
      companyInputRef.current?.focus()
      return
    }
    if (!role) {
      setValidationError('Please enter a role.')
      roleInputRef.current?.focus()
      return
    }
    setIsSubmitting(true)
    setErrorMessage('')
    setValidationError('')
    try {
      await onSubmit({
        company,
        role,
        location: form.location.trim() || 'Not specified',
        type: form.type,
        status: form.status,
        appliedAt: form.appliedAt,
        jobLink: form.jobLink.trim(),
        notes: form.notes.trim(),
        nextStep: form.nextStep.trim(),
        nextStepAt: form.nextStepAt,
      })
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (!isSubmitting && event.target === event.currentTarget) onClose() }}>
      <section ref={dialogRef} tabIndex={-1} aria-labelledby="modal-title" aria-modal="true" className="application-modal" role="dialog">
        <div className="modal-header">
          <div><span className="eyebrow">NEW APPLICATION</span><h2 id="modal-title">Add an application</h2><p>Enter the details for this opportunity.</p></div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close dialog" disabled={isSubmitting}><X size={19} /></button>
        </div>
        <form className="application-form" onSubmit={submitForm}>
          {validationError && <div className="form-validation-error" role="alert">{validationError}</div>}
          {errorMessage && <div className="api-message api-error" role="alert">{errorMessage}</div>}
          <label>Company<input ref={companyInputRef} data-dialog-initial-focus name="company" maxLength="120" value={form.company} onChange={updateField} placeholder="Company name" required disabled={isSubmitting} aria-invalid={validationError && !form.company.trim() ? 'true' : undefined} /></label>
          <label>Role<input ref={roleInputRef} name="role" maxLength="160" value={form.role} onChange={updateField} placeholder="Job title" required disabled={isSubmitting} aria-invalid={validationError && !form.role.trim() ? 'true' : undefined} /></label>
          <div className="form-row">
            <label>Type<select name="type" value={form.type} onChange={updateField} disabled={isSubmitting}><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option></select></label>
            <label>Status<select name="status" value={form.status} onChange={updateField} disabled={isSubmitting}>{applicationStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          </div>
          <div className="form-row">
            <label>Date applied<input name="appliedAt" type="date" value={form.appliedAt} onChange={updateField} required disabled={isSubmitting} /></label>
            <label>Location<input name="location" maxLength="120" value={form.location} onChange={updateField} placeholder="City or remote" disabled={isSubmitting} /></label>
          </div>
          <label>Job link<input name="jobLink" type="url" maxLength="2048" value={form.jobLink} onChange={updateField} placeholder="https://company.com/jobs/123" disabled={isSubmitting} /></label>
          <label>Note<textarea name="notes" maxLength="5000" value={form.notes} onChange={updateField} placeholder="Add a reminder or useful detail..." rows="3" disabled={isSubmitting} /></label>
          <div className="form-row">
            <label>Next step<input name="nextStep" maxLength="200" value={form.nextStep} onChange={updateField} placeholder="Follow up or Assessment due" disabled={isSubmitting} /></label>
            <label>Reminder date<input name="nextStepAt" type="date" value={form.nextStepAt} onChange={updateField} disabled={isSubmitting} /></label>
          </div>
          <div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose} disabled={isSubmitting}>Cancel</button><button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Add application'}</button></div>
        </form>
      </section>
    </div>
  )
}

export default AddApplicationModal
