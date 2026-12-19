import { Router } from 'express'
import Application from '../models/Application.js'
import { createApplicationController } from '../controllers/applicationController.js'

export function createApplicationRoutes(model = Application) {
  const router = Router()
  const controller = createApplicationController(model)

  router.route('/')
    .get(controller.getApplications)
    .post(controller.createApplication)
  router.route('/:id')
    .put(controller.updateApplication)
    .delete(controller.deleteApplication)

  return router
}

export default createApplicationRoutes()
