import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Clock3,
  Layers3,
} from 'lucide-react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AddApplicationModal from './components/AddApplicationModal.jsx'
import ApplicationsTable from './components/ApplicationsTable.jsx'
import DeleteApplicationDialog from './components/DeleteApplicationDialog.jsx'
import DashboardHeader from './components/DashboardHeader.jsx'
import EditApplicationDetailsModal from './components/EditApplicationDetailsModal.jsx'
import Sidebar from './components/Sidebar.jsx'
import StatCard from './components/StatCard.jsx'
import UpcomingReminders from './components/UpcomingReminders.jsx'
import { applicationStatuses } from './constants/applicationStatuses.js'
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplication,
} from './services/applicationsApi.js'
import { getApiErrorMessage } from './services/apiClient.js'
import './App.css'

const InsightsCharts = lazy(() => import('./components/InsightsCharts.jsx'))

function App() {
  const location = useLocation()
  const [applications, setApplications] = useState([])
  const [allApplications, setAllApplications] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('recent')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [applicationToEdit, setApplicationToEdit] = useState(null)
  const [applicationToDelete, setApplicationToDelete] = useState(null)
  const [expandedApplicationId, setExpandedApplicationId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [deletingId, setDeletingId] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [previousPathname, setPreviousPathname] = useState(location.pathname)

  if (previousPathname !== location.pathname) {
    setPreviousPathname(location.pathname)
    setIsAddModalOpen(false)
    setApplicationToEdit(null)
    setApplicationToDelete(null)
    setExpandedApplicationId('')
    if (location.pathname === '/') {
      setSearch('')
      setStatusFilter('')
    }
  }

  useEffect(() => {
    let isCurrentRequest = true
    const timer = window.setTimeout(async () => {
      setIsLoading(true)
      setErrorMessage('')
      try {
        const filteredRequest = fetchApplications({ search, status: statusFilter })
        const allRequest = search.trim() || statusFilter ? fetchApplications() : filteredRequest
        const [results, allResults] = await Promise.all([filteredRequest, allRequest])
        if (isCurrentRequest) {
          setApplications(results)
          setAllApplications(allResults)
        }
      } catch (error) {
        if (isCurrentRequest) setErrorMessage(getApiErrorMessage(error))
      } finally {
        if (isCurrentRequest) setIsLoading(false)
      }
    }, search.trim() ? 250 : 0)

    return () => {
      isCurrentRequest = false
      window.clearTimeout(timer)
    }
  }, [search, statusFilter, reloadKey])

  async function addApplication(application) {
    setErrorMessage('')
    const created = await createApplication(application)
    setAllApplications((current) => [created, ...current])
    setReloadKey((current) => current + 1)
    setIsAddModalOpen(false)
  }

  async function saveApplicationDetails(details) {
    if (!applicationToEdit) return
    const updated = await updateApplication(applicationToEdit.id, details)
    setApplications((current) => current.map((application) =>
      application.id === updated.id ? updated : application,
    ))
    setAllApplications((current) => current.map((application) =>
      application.id === updated.id ? updated : application,
    ))
    setApplicationToEdit(null)
  }

  async function updateApplicationStatus(id, status) {
    setErrorMessage('')
    setUpdatingId(id)
    try {
      await updateApplication(id, { status })
      window.location.reload()
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error))
    } finally {
      setUpdatingId('')
    }
  }

  function requestDeleteApplication(id) {
    const application = applications.find((item) => item.id === id)
    if (!application) return
    setDeleteError('')
    setApplicationToDelete(application)
  }

  async function removeApplication() {
    const id = applicationToDelete?.id
    if (!id) return
    setErrorMessage('')
    setDeleteError('')
    setDeletingId(id)
    try {
      await deleteApplication(id)
      setApplications((current) => current.filter((application) => application.id !== id))
      setAllApplications((current) => current.filter((application) => application.id !== id))
      setApplicationToDelete(null)
    } catch (error) {
      const message = getApiErrorMessage(error)
      setErrorMessage(message)
      setDeleteError(message)
    } finally {
      setDeletingId('')
    }
  }

  const visibleApplications = useMemo(() => [...applications].sort((a, b) => {
    const dateOrder = a.appliedAt.localeCompare(b.appliedAt)
    return sortOrder === 'recent' ? -dateOrder : dateOrder
  }), [applications, sortOrder])

  const interviewCount = allApplications.filter((application) =>
    ['Interview', 'Assessment'].includes(application.status),
  ).length
  const offerCount = allApplications.filter((application) => application.status === 'Offer').length
  const inProgressCount = allApplications.filter((application) =>
    ['Applied', 'Interview', 'Assessment'].includes(application.status),
  ).length
  const responseRate = allApplications.length
    ? Math.round(((interviewCount + offerCount) / allApplications.length) * 100)
    : 0
  const activeSection = location.pathname === '/applications' ? 'Applications' : 'Insights'
  const apiErrorNotice = errorMessage && (
    <div className="api-message api-error" role="alert">
      <span>{errorMessage}</span>
      <button type="button" onClick={() => setReloadKey((current) => current + 1)}>Retry</button>
    </div>
  )
  const insightsSection = (
    <section className="stats-section" aria-labelledby="insights-title">
      <div className="section-heading insights-heading">
        <div>
          <span className="eyebrow">YOUR PROGRESS</span>
          <h1 id="insights-title">Insights</h1>
        </div>
      </div>
      <div className="stats-grid">
        <StatCard label="Total applications" value={allApplications.length} detail="Across all opportunities" icon={BriefcaseBusiness} tone="mauve" />
        <StatCard label="In progress" value={inProgressCount} detail="Applications under review" icon={Clock3} tone="sand" />
        <StatCard label="Offers received" value={offerCount} detail="Offers to date" icon={Layers3} tone="rose" />
        <StatCard label="Response rate" value={`${responseRate}%`} detail={`${interviewCount + offerCount} responses received`} icon={ChartNoAxesCombined} tone="brown" />
      </div>
      <Suspense fallback={<div className="charts-loading" role="status">Loading insights charts...</div>}>
        <InsightsCharts applications={allApplications} isLoading={isLoading} />
      </Suspense>
    </section>
  )
  const applicationsSection = (
    <section className="applications-section" aria-labelledby="applications-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">TRACKING</span>
          <h1 id="applications-title">Applications</h1>
        </div>
      </div>
      <ApplicationsTable
        applications={visibleApplications}
        isLoading={isLoading}
        statusFilter={statusFilter}
        statusOptions={applicationStatuses}
        onStatusFilterChange={setStatusFilter}
        onSortChange={setSortOrder}
        onStatusChange={updateApplicationStatus}
        onDelete={requestDeleteApplication}
        onEditDetails={setApplicationToEdit}
        expandedApplicationId={expandedApplicationId}
        onToggleDetails={(id) => setExpandedApplicationId((current) => current === id ? '' : id)}
        deletingId={deletingId}
        updatingId={updatingId}
        sortOrder={sortOrder}
      />
    </section>
  )

  return (
    <div className="app-shell">
      <Sidebar applicationCount={allApplications.length} />
      <main className="main-content">
        <DashboardHeader
          activeSection={activeSection}
          showActions={activeSection !== 'Insights'}
          search={search}
          onSearchChange={setSearch}
          onAddApplication={() => setIsAddModalOpen(true)}
        />
        <Routes>
          <Route path="/" element={<Navigate to="/insights" replace />} />
          <Route path="/applications" element={
            <div className="dashboard-content">
              {apiErrorNotice}
              <UpcomingReminders applications={allApplications} isLoading={isLoading} />
              {applicationsSection}
            </div>
          } />
          <Route path="/insights" element={
            <div className="dashboard-content insights-page">
              {apiErrorNotice}
              {insightsSection}
            </div>
          } />
          <Route path="*" element={<Navigate to="/insights" replace />} />
        </Routes>
      </main>
      {isAddModalOpen && (
        <AddApplicationModal
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={addApplication}
        />
      )}
      {applicationToEdit && (
        <EditApplicationDetailsModal
          application={applicationToEdit}
          onClose={() => setApplicationToEdit(null)}
          onSubmit={saveApplicationDetails}
        />
      )}
      <DeleteApplicationDialog
        application={applicationToDelete}
        isDeleting={Boolean(deletingId)}
        errorMessage={deleteError}
        onCancel={() => setApplicationToDelete(null)}
        onConfirm={removeApplication}
      />
    </div>
  )
}

export default App
