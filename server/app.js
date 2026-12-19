import cors from 'cors'
import express from 'express'
import Application from './models/Application.js'
import { createApplicationRoutes } from './routes/applicationRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

export function createApp({ applicationModel = Application } = {}) {
  const app = express()
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
  app.use(express.json({ limit: '100kb' }))
  app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }))
  app.use('/api/applications', createApplicationRoutes(applicationModel))
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}

export default createApp()
