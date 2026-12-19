import { Fragment } from 'react'
import { ArrowDownUp, FileText, MapPin, Pencil, Trash2 } from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'

function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function formatDate(date) {
  const parsedDate = new Date(`${date}T12:00:00`)
  return Number.isNaN(parsedDate.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(parsedDate)
}

function ApplicationsTable({
  applications,
  isLoading,
  statusFilter,
  statusOptions,
  onStatusFilterChange,
  onSortChange,
  onStatusChange,
  onDelete,
  onEditDetails,
  expandedApplicationId,
  onToggleDetails,
  deletingId,
  updatingId,
  sortOrder,
}) {
  return (
    <div className="table-card">
      <div className="table-toolbar">
        <div className="table-filter-label"><span className="filter-indicator" /> All applications</div>
        <div className="table-controls">
          <label className="sort-control">
            <span className="visually-hidden">Filter applications by status</span>
            <select value={statusFilter} onChange={(event) => onStatusFilterChange(event.target.value)}>
              <option value="">All statuses</option>
              {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label className="sort-control">
            <ArrowDownUp size={15} aria-hidden="true" />
            <span className="visually-hidden">Sort applications by date</span>
            <select value={sortOrder} onChange={(event) => onSortChange(event.target.value)}>
              <option value="recent">Recent first</option>
              <option value="earlier">Earlier first</option>
            </select>
          </label>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th scope="col">Company &amp; role</th><th scope="col">Type</th><th scope="col">Date applied</th><th scope="col">Status</th><th scope="col">Location</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {applications.map((application) => (
              <Fragment key={application.id}>
                <tr className={`application-row${expandedApplicationId === application.id ? ' application-row-expanded' : ''}`}>
                  <td data-label="Company"><div className="company-cell"><span className={`company-logo logo-${application.logoTone}`}>{application.logo}</span><span className="company-details"><strong>{application.company}</strong><span>{application.role}</span></span></div></td>
                  <td data-label="Type"><span className="type-label">{application.type}</span></td>
                  <td className="date-cell" data-label="Date applied">{formatDate(application.appliedAt)}</td>
                  <td data-label="Status"><StatusBadge applicationId={application.id} status={application.status} onChange={onStatusChange} disabled={updatingId === application.id} /></td>
                  <td className="location-cell" data-label="Location"><MapPin size={14} /> {application.location || '—'}</td>
                  <td data-label="Actions">
                    <div className="application-actions">
                      <button
                        className="table-action details-toggle"
                        type="button"
                        aria-label={`${expandedApplicationId === application.id ? 'Hide' : 'Show'} details for ${application.company}`}
                        aria-expanded={expandedApplicationId === application.id}
                        aria-controls={expandedApplicationId === application.id ? `application-details-${application.id}` : undefined}
                        onClick={() => onToggleDetails(application.id)}
                      >
                        <FileText size={14} /><span>{expandedApplicationId === application.id ? 'Hide' : 'Details'}</span>
                      </button>
                      <button className="table-action" type="button" aria-label={`Edit details for ${application.company}`} onClick={() => onEditDetails(application)}><Pencil size={14} /></button>
                      <button className="delete-button" type="button" aria-label={`Delete ${application.company} application`} disabled={deletingId === application.id} onClick={() => onDelete(application.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
                {expandedApplicationId === application.id && (
                  <tr className="details-row">
                    <td colSpan="6">
                      <div className="application-details" id={`application-details-${application.id}`}>
                        <div>
                          <strong>Job link</strong>
                          {application.jobLink && isHttpUrl(application.jobLink)
                            ? <a href={application.jobLink} target="_blank" rel="noopener noreferrer">{application.jobLink}</a>
                            : <span>{application.jobLink ? 'Invalid link' : 'No job link added.'}</span>}
                        </div>
                        <div>
                          <strong>Note</strong>
                          <p>{application.notes || 'No note added.'}</p>
                        </div>
                        <div>
                          <strong>Next step</strong>
                          <p>{application.nextStep || 'No next step added.'}</p>
                        </div>
                        <div>
                          <strong>Reminder date</strong>
                          <span>{application.nextStepAt ? formatDate(application.nextStepAt) : 'No reminder set.'}</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {isLoading && <tr className="table-state-row"><td className="empty-state" colSpan="6">Loading applications...</td></tr>}
            {!isLoading && applications.length === 0 && <tr className="table-state-row"><td className="empty-state" colSpan="6">No applications match your search. Try another company or role.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="table-footer"><span>Showing <strong>{applications.length}</strong> application{applications.length === 1 ? '' : 's'}</span><span>Applications</span></div>
    </div>
  )
}

export default ApplicationsTable
