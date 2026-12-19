import useDialogAccessibility from '../hooks/useDialogAccessibility.js'

function DeleteApplicationDialog({ application, isDeleting, errorMessage, onCancel, onConfirm }) {
  const dialogRef = useDialogAccessibility({
    onClose: onCancel,
    canClose: !isDeleting,
    isOpen: Boolean(application),
  })
  if (!application) return null

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (!isDeleting && event.target === event.currentTarget) onCancel()
      }}
    >
      <section
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        aria-modal="true"
        className="confirmation-modal"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <span className="confirmation-icon" aria-hidden="true">!</span>
        <h2 id="delete-dialog-title">Confirm application deletion</h2>
        <p id="delete-dialog-description">Do you want to delete these application?</p>
        <p className="confirmation-application"><strong>{application.company}</strong> — {application.role}</p>
        <p className="confirmation-note">This action cannot be undone.</p>
        {errorMessage && <div className="api-message api-error" role="alert">{errorMessage}</div>}
        <div className="confirmation-actions">
          <button className="button button-quiet" data-dialog-initial-focus type="button" onClick={onCancel} disabled={isDeleting}>No</button>
          <button className="button button-danger" type="button" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Yes'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteApplicationDialog
