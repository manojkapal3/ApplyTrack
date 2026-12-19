import { applicationStatuses } from '../constants/applicationStatuses.js'

function StatusBadge({ applicationId, status, onChange, disabled = false }) {
  const statusClass = status.toLowerCase().replace(/\s+/g, '-')
  return (
    <label className={`status-badge status-${statusClass}`}>
      <span className="status-dot" aria-hidden="true" />
      <span className="visually-hidden">Application status</span>
      <select aria-label={`Change status from ${status}`} className="status-select" value={status} onChange={(event) => onChange(applicationId, event.target.value)} disabled={disabled}>
        {applicationStatuses.map((statusOption) => <option key={statusOption} value={statusOption}>{statusOption}</option>)}
      </select>
    </label>
  )
}

export default StatusBadge
