import { Plus, Search } from 'lucide-react'

function DashboardHeader({ activeSection, search, onSearchChange, onAddApplication, showActions = true }) {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>{activeSection}</strong></div>
      {showActions && (
        <div className="topbar-actions">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="visually-hidden">Search applications</span>
            <input type="search" placeholder="Search applications..." value={search} onChange={(event) => onSearchChange(event.target.value)} />
          </label>
          <button aria-label="Add application" className="button button-primary add-button" type="button" onClick={onAddApplication}>
            <Plus size={17} aria-hidden="true" /><span>Add application</span>
          </button>
        </div>
      )}
    </header>
  )
}

export default DashboardHeader
