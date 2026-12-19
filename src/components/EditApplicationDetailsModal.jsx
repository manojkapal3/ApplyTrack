import { useState } from 'react'
import { X } from 'lucide-react'
import { getApiErrorMessage } from '../services/apiClient.js'
import useDialogAccessibility from '../hooks/useDialogAccessibility.js'

function EditApplicationDetailsModal({ application, onClose, onSubmit }) {
  const [jobLink, setJobLink] = useState(application.jobLink || '')
  const [notes, setNotes] = useState(application.notes || '')
  const [nextStep, setNextStep] = useState(application.nextStep || '')
  const [nextStepAt, setNextStepAt] = useState(application.nextStepAt || '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const dialogRef = useDialogAccessibility({ onClose, canClose: !isSubmitting })

  async function submitForm(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')
    try {
      await onSubmit({
        jobLink: jobLink.trim(),
        notes: notes.trim(),
        nextStep: nextStep.trim(),
        nextStepAt,
      })
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (!isSubmitting && event.target === event.currentTarget) onClose() }}>
      <section ref={dialogRef} tabIndex={-1} aria-labelledby="edit-details-title" aria-modal="true" className="application-modal" role="dialog">
        <div className="modal-header">
          <div>
            <span className="eyebrow">APPLICATION DETAILS</span>
            <h2 id="edit-details-title">Edit details</h2>
            <p>{application.company} · {application.role}</p>
          </div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close dialog" disabled={isSubmitting}><X size={19} /></button>
        </div>
        <form className="application-form" onSubmit={submitForm}>
          {errorMessage && <div className="api-message api-error" role="alert">{errorMessage}</div>}
          <label>
            Job link
            <input
              name="jobLink"
              data-dialog-initial-focus
              type="url"
              maxLength="2048"
              value={jobLink}
              onChange={(event) => setJobLink(event.target.value)}
              placeholder="https://company.com/jobs/123"
              disabled={isSubmitting}
            />
          </label>
          <label>
            Note
            <textarea
              name="notes"
              maxLength="5000"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add a reminder or useful detail..."
              rows="5"
              disabled={isSubmitting}
            />
          </label>
          <div className="form-row">
            <label>
              Next step
              <input
                name="nextStep"
                maxLength="200"
                value={nextStep}
                onChange={(event) => setNextStep(event.target.value)}
                placeholder="Follow up or Assessment due"
                disabled={isSubmitting}
              />
            </label>
            <label>
              Reminder date
              <input
                name="nextStepAt"
                type="date"
                value={nextStepAt}
                onChange={(event) => setNextStepAt(event.target.value)}
                disabled={isSubmitting}
              />
            </label>
          </div>
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose} disabled={isSubmitting}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save details'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default EditApplicationDetailsModal
