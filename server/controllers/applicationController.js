import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  isHttpUrl,
} from '../models/Application.js'

const editableFields = [
  'company',
  'role',
  'location',
  'type',
  'status',
  'appliedAt',
  'jobLink',
  'notes',
  'nextStep',
  'nextStepAt',
]

function parseDateOnly(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

  if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) return null

  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  date.setUTCHours(0, 0, 0, 0)
  return date
}

function validateApplicationInput(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object.' }
  }

  const keys = Object.keys(body)
  const unknownFields = keys.filter((key) => !editableFields.includes(key))
  if (unknownFields.length) {
    return { error: `Unknown field(s): ${unknownFields.join(', ')}.` }
  }
  if (partial && keys.length === 0) {
    return { error: 'Provide at least one field to update.' }
  }

  const requiredFields = partial ? [] : ['company', 'role', 'type', 'status', 'appliedAt']

  for (const field of requiredFields) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return { error: `${field} is required.` }
    }
  }

  const clean = {}
  for (const field of keys) {
    const value = body[field]
    if (field === 'nextStepAt' && value === null) {
      clean[field] = null
      continue
    }
    if (typeof value !== 'string') {
      return { error: `${field} must be a string.` }
    }
    const trimmed = value.trim()
    if (['company', 'role', 'type', 'status', 'appliedAt'].includes(field) && !trimmed) {
      return { error: `${field} cannot be empty.` }
    }
    clean[field] = trimmed
  }

  const maximumLengths = {
    company: 120,
    role: 160,
    location: 120,
    jobLink: 2048,
    notes: 5000,
    nextStep: 200,
  }
  for (const [field, maximumLength] of Object.entries(maximumLengths)) {
    if (clean[field] !== undefined && clean[field].length > maximumLength) {
      return { error: `${field} exceeds its maximum length.` }
    }
  }
  if (clean.jobLink && !isHttpUrl(clean.jobLink)) {
    return { error: 'jobLink must be a valid HTTP(S) URL.' }
  }
  if (clean.type && !APPLICATION_TYPES.includes(clean.type)) {
    return { error: `type must be one of: ${APPLICATION_TYPES.join(', ')}.` }
  }
  if (clean.status && !APPLICATION_STATUSES.includes(clean.status)) {
    return { error: `status must be one of: ${APPLICATION_STATUSES.join(', ')}.` }
  }
  if (clean.appliedAt !== undefined) {
    const date = parseDateOnly(clean.appliedAt)
    if (!date) return { error: 'appliedAt must be a valid YYYY-MM-DD date.' }
    clean.appliedAt = date
  }
  if (clean.nextStepAt !== undefined) {
    if (!clean.nextStepAt) {
      clean.nextStepAt = null
    } else {
      const date = parseDateOnly(clean.nextStepAt)
      if (!date) return { error: 'nextStepAt must be a valid YYYY-MM-DD date.' }
      clean.nextStepAt = date
    }
  }

  return { value: clean }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function createApplicationController(Application) {
  return {
    async createApplication(req, res, next) {
      const { error, value } = validateApplicationInput(req.body)
      if (error) return res.status(400).json({ error })

      try {
        const application = await Application.create({
          ...value,
          location: value.location || 'Not specified',
          status: value.status || 'Applied',
        })
        return res.status(201).json({ data: application })
      } catch (err) {
        return next(err)
      }
    },

    async getApplications(req, res, next) {
      const { search = '', status } = req.query
      if (Array.isArray(search) || typeof search !== 'string') {
        return res.status(400).json({ error: 'search must be a single string.' })
      }
      if (Array.isArray(status) || (status && !APPLICATION_STATUSES.includes(status))) {
        return res.status(400).json({
          error: `status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
        })
      }

      const filter = {}
      if (status) filter.status = status
      if (search.trim()) {
        const safeSearch = new RegExp(escapeRegex(search.trim()), 'i')
        filter.$or = [{ company: safeSearch }, { role: safeSearch }, { location: safeSearch }]
      }

      try {
        const applications = await Application.find(filter).sort({ appliedAt: -1 })
        return res.status(200).json({ data: applications, count: applications.length })
      } catch (err) {
        return next(err)
      }
    },

    async updateApplication(req, res, next) {
      const { error, value } = validateApplicationInput(req.body, { partial: true })
      if (error) return res.status(400).json({ error })

      try {
        const application = await Application.findByIdAndUpdate(
          req.params.id,
          value,
          { new: true, runValidators: true },
        )
        if (!application) return res.status(404).json({ error: 'Application not found.' })
        return res.status(200).json({ data: application })
      } catch (err) {
        return next(err)
      }
    },

    async deleteApplication(req, res, next) {
      try {
        const application = await Application.findByIdAndDelete(req.params.id)
        if (!application) return res.status(404).json({ error: 'Application not found.' })
        return res.status(200).json({ data: application, message: 'Application deleted.' })
      } catch (err) {
        return next(err)
      }
    },
  }
}

export { validateApplicationInput }
