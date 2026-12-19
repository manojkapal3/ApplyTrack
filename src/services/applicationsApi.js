import apiClient from './apiClient.js'

function normalizeApplication(application) {
  const company = application.company || ''
  return {
    ...application,
    id: application._id || application.id,
    appliedAt: application.appliedAt
      ? new Date(application.appliedAt).toISOString().slice(0, 10)
      : '',
    jobLink: application.jobLink || '',
    notes: application.notes || '',
    nextStep: application.nextStep || '',
    nextStepAt: application.nextStepAt
      ? new Date(application.nextStepAt).toISOString().slice(0, 10)
      : '',
    logo: company.charAt(0).toUpperCase(),
    logoTone: 'custom',
  }
}

export async function fetchApplications({ search = '', status = '' } = {}) {
  const response = await apiClient.get('/applications', {
    params: {
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(status ? { status } : {}),
    },
  })

  if (!Array.isArray(response.data.data)) {
    throw new Error('The server returned an unexpected applications response.')
  }
  return response.data.data.map(normalizeApplication)
}

export async function createApplication(application) {
  const response = await apiClient.post('/applications', application)
  return normalizeApplication(response.data.data)
}

export async function updateApplication(id, updates) {
  const response = await apiClient.put(`/applications/${encodeURIComponent(id)}`, updates)
  return normalizeApplication(response.data.data)
}

export async function deleteApplication(id) {
  const response = await apiClient.delete(`/applications/${encodeURIComponent(id)}`)
  return response.data.data ? normalizeApplication(response.data.data) : null
}
