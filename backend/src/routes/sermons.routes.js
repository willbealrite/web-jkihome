// ==================================================
// Sermons Routes
// ==================================================

import { Router } from 'express'

import { authenticateAdmin } from '../middleware/admin-auth.middleware.js'

import {
  validateYouTubePreview,
  validateCreateSermon,
  validateDeleteSermon,
} from '../middleware/sermons.validation.js'

import {
  getPublicSermonsController,
  getPublicSermonDetailController,
  getAdminSermonsController,
  getYouTubePreviewController,
  createSermonController,
  deleteSermonController,
} from '../controllers/sermons.controller.js'

// ==================================================
// PUBLIC ROUTER
// ==================================================

const publicRouter = Router()

publicRouter.get('/', getPublicSermonsController)
publicRouter.get('/:slug', getPublicSermonDetailController)

// ==================================================
// ADMIN ROUTER
// ==================================================

const adminRouter = Router()

adminRouter.use(authenticateAdmin)

adminRouter.get('/', getAdminSermonsController)

adminRouter.post(
  '/preview',
  validateYouTubePreview,
  getYouTubePreviewController,
)

adminRouter.post(
  '/',
  validateCreateSermon,
  createSermonController,
)

adminRouter.delete(
  '/:id',
  validateDeleteSermon,
  deleteSermonController,
)

export { publicRouter, adminRouter }
