import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createApp } from '../app.js'
import Application from '../models/Application.js'

let server
let baseUrl

const applications = []
let nextId = 1

const memoryModel = {
  async create(value) {
    const application = { ...value, _id: String(nextId++).padStart(24, '0') }
    applications.push(application)
    return application
  },
  find(filter) {
    const matching = applications.filter((application) => {
      if (filter.status && application.status !== filter.status) return false
      if (filter.$or) {
        return filter.$or.some((condition) => {
          const [field, regex] = Object.entries(condition)[0]
          return regex.test(application[field])
        })
      }
      return true
    })
    return { sort: async () => matching }
  },
  async findByIdAndUpdate(id, updates) {
    const application = applications.find((item) => item._id === id)
    if (!application) return null
    Object.assign(application, updates)
    return application
  },
  async findByIdAndDelete(id) {
    const index = applications.findIndex((item) => item._id === id)
    if (index === -1) return null
    return applications.splice(index, 1)[0]
  },
}

before(async () => {
  server = createApp({ applicationModel: memoryModel }).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options)
  return { response, body: await response.json() }
}

test('health endpoint reports server status', async () => {
  const { response, body } = await request('/api/health')
  assert.equal(response.status, 200)
  assert.deepEqual(body, { status: 'ok' })
})

test('creates an application and returns its record', async () => {
  const { response, body } = await request('/api/applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      company: '  Example Co  ',
      role: 'Designer',
      type: 'Internship',
      status: 'Applied',
      appliedAt: '2026-04-14',
      jobLink: 'https://jobs.example.com/designer',
      notes: 'Follow up next week',
      nextStep: 'Follow up',
      nextStepAt: '2026-04-16',
    }),
  })

  assert.equal(response.status, 201)
  assert.equal(body.data.company, 'Example Co')
  assert.equal(body.data.location, 'Not specified')
  assert.equal(body.data.jobLink, 'https://jobs.example.com/designer')
  assert.equal(body.data.notes, 'Follow up next week')
  assert.equal(body.data.nextStep, 'Follow up')
  assert.equal(body.data.nextStepAt, '2026-04-16T00:00:00.000Z')
  assert.equal(body.data._id, '000000000000000000000001')
})

test('lists applications with search and status filters', async () => {
  await memoryModel.create({
    company: 'Example Co',
    role: 'Engineer',
    type: 'Full-time',
    status: 'Interview',
    appliedAt: new Date('2026-04-15'),
  })

  const { response, body } = await request('/api/applications?search=example&status=Interview')
  assert.equal(response.status, 200)
  assert.equal(body.count, 1)
  assert.equal(body.data[0].role, 'Engineer')
})

test('rejects invalid input and status filters', async () => {
  const invalidBody = await request('/api/applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ company: '', role: 'Designer', type: 'Internship' }),
  })
  assert.equal(invalidBody.response.status, 400)
  assert.match(invalidBody.body.error, /company is required/i)

  const invalidLink = await request('/api/applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      company: 'Example Co',
      role: 'Designer',
      type: 'Internship',
      status: 'Applied',
      appliedAt: '2026-04-14',
      jobLink: 'javascript:alert(1)',
    }),
  })
  assert.equal(invalidLink.response.status, 400)
  assert.match(invalidLink.body.error, /HTTP\(S\)/i)

  for (const nextStepAt of ['not-a-date', '2026-02-31', '04/16/2026']) {
    const invalidReminderDate = await request('/api/applications', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        company: 'Example Co',
        role: 'Designer',
        type: 'Internship',
        status: 'Applied',
        appliedAt: '2026-04-14',
        nextStep: 'Follow up',
        nextStepAt,
      }),
    })
    assert.equal(invalidReminderDate.response.status, 400)
    assert.match(invalidReminderDate.body.error, /nextStepAt must be a valid YYYY-MM-DD date/i)
  }

  for (const appliedAt of ['2026-02-31', '04/16/2026', 'April 16, 2026']) {
    const invalidAppliedDate = await request('/api/applications', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        company: 'Example Co',
        role: 'Designer',
        type: 'Internship',
        status: 'Applied',
        appliedAt,
      }),
    })
    assert.equal(invalidAppliedDate.response.status, 400)
    assert.match(invalidAppliedDate.body.error, /appliedAt must be a valid YYYY-MM-DD date/i)
  }

  const unknownField = await request('/api/applications', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      company: 'Example Co',
      role: 'Designer',
      type: 'Internship',
      status: 'Applied',
      appliedAt: '2026-04-14',
      unexpected: 'value',
    }),
  })
  assert.equal(unknownField.response.status, 400)
  assert.match(unknownField.body.error, /Unknown field/)

  const invalidFilter = await request('/api/applications?status=Unknown')
  assert.equal(invalidFilter.response.status, 400)
  assert.match(invalidFilter.body.error, /status must be one of/i)
})

test('rejects malformed and unknown application updates', async () => {
  const id = '000000000000000000000001'
  const malformed = await request(`/api/applications/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify([]),
  })
  assert.equal(malformed.response.status, 400)
  assert.match(malformed.body.error, /JSON object/i)

  const empty = await request(`/api/applications/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}),
  })
  assert.equal(empty.response.status, 400)
  assert.match(empty.body.error, /at least one field/i)

  const unknown = await request(`/api/applications/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ unexpected: 'value' }),
  })
  assert.equal(unknown.response.status, 400)
  assert.match(unknown.body.error, /Unknown field/)

  const invalidDate = await request(`/api/applications/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ appliedAt: '2026-02-31' }),
  })
  assert.equal(invalidDate.response.status, 400)
  assert.match(invalidDate.body.error, /appliedAt must be a valid YYYY-MM-DD date/i)
})

test('updates then deletes an application', async () => {
  const id = '000000000000000000000001'
  const updated = await request(`/api/applications/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      status: 'Interview',
      jobLink: 'https://jobs.example.com/engineer',
      notes: 'Referred by Alex',
      nextStep: 'Assessment due',
      nextStepAt: '2026-04-20',
    }),
  })
  assert.equal(updated.response.status, 200)
  assert.equal(updated.body.data.status, 'Interview')
  assert.equal(updated.body.data.jobLink, 'https://jobs.example.com/engineer')
  assert.equal(updated.body.data.notes, 'Referred by Alex')
  assert.equal(updated.body.data.nextStep, 'Assessment due')
  assert.equal(updated.body.data.nextStepAt, '2026-04-20T00:00:00.000Z')

  const clearedReminder = await request(`/api/applications/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ nextStepAt: null }),
  })
  assert.equal(clearedReminder.response.status, 200)
  assert.equal(clearedReminder.body.data.nextStepAt, null)

  const deleted = await request(`/api/applications/${id}`, { method: 'DELETE' })
  assert.equal(deleted.response.status, 200)
  assert.equal(deleted.body.message, 'Application deleted.')

  const missing = await request(`/api/applications/${id}`, { method: 'DELETE' })
  assert.equal(missing.response.status, 404)
})

test('returns JSON errors for malformed JSON and unknown routes', async () => {
  const malformed = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"company":',
  })
  assert.equal(malformed.status, 400)
  assert.match((await malformed.json()).error, /invalid JSON/i)

  const unknown = await request('/api/missing')
  assert.equal(unknown.response.status, 404)
  assert.match(unknown.body.error, /Route not found/)
})

test('returns a client error for malformed MongoDB ids', async () => {
  const modelServer = createApp().listen(0, '127.0.0.1')
  await new Promise((resolve) => modelServer.once('listening', resolve))
  const modelUrl = `http://127.0.0.1:${modelServer.address().port}`

  try {
    const invalidUpdate = await fetch(`${modelUrl}/api/applications/not-an-objectid`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'Interview' }),
    })
    assert.equal(invalidUpdate.status, 400)
    assert.match((await invalidUpdate.json()).error, /Invalid application id/i)

    const invalidDelete = await fetch(`${modelUrl}/api/applications/not-an-objectid`, {
      method: 'DELETE',
    })
    assert.equal(invalidDelete.status, 400)
    assert.match((await invalidDelete.json()).error, /Invalid application id/i)
  } finally {
    await new Promise((resolve, reject) => {
      modelServer.close((error) => (error ? reject(error) : resolve()))
    })
  }
})

test('Mongoose schema validates optional job links independently of the API', async () => {
  const validApplication = new Application({
    company: 'Example Co',
    role: 'Designer',
    type: 'Internship',
    status: 'Applied',
    appliedAt: new Date('2026-04-14T00:00:00.000Z'),
  })
  await validApplication.validate()

  const invalidApplication = new Application({
    company: 'Example Co',
    role: 'Designer',
    type: 'Internship',
    status: 'Applied',
    appliedAt: new Date('2026-04-14T00:00:00.000Z'),
    jobLink: 'javascript:alert(1)',
  })
  await assert.rejects(invalidApplication.validate(), (error) => {
    assert.match(error.errors.jobLink.message, /HTTP\(S\)/i)
    return true
  })
})
