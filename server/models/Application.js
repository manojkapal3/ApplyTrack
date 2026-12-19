import mongoose from 'mongoose'

export const APPLICATION_STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']
export const APPLICATION_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract']

export function isHttpUrl(value) {
  if (value === '') return true

  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required.'],
      trim: true,
      maxlength: [120, 'Company must be 120 characters or fewer.'],
    },
    role: {
      type: String,
      required: [true, 'Role is required.'],
      trim: true,
      maxlength: [160, 'Role must be 160 characters or fewer.'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location must be 120 characters or fewer.'],
      default: 'Not specified',
    },
    type: {
      type: String,
      required: [true, 'Application type is required.'],
      enum: APPLICATION_TYPES,
    },
    status: {
      type: String,
      required: [true, 'Application status is required.'],
      enum: APPLICATION_STATUSES,
      default: 'Applied',
    },
    appliedAt: {
      type: Date,
      required: [true, 'Application date is required.'],
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: [2048, 'Job link must be 2048 characters or fewer.'],
      default: '',
      validate: {
        validator: isHttpUrl,
        message: 'Job link must be a valid HTTP(S) URL.',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Notes must be 5000 characters or fewer.'],
      default: '',
    },
    nextStep: {
      type: String,
      trim: true,
      maxlength: [200, 'Next step must be 200 characters or fewer.'],
      default: '',
    },
    nextStepAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
)

const Application = mongoose.model('Application', applicationSchema)

export default Application
