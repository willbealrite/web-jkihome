// ==================================================
// Announcements Routes
// ==================================================

import { Router } from 'express'

import { authenticateAdmin } from '../middleware/admin-auth.middleware.js'

import {
  validateCreateAnnouncement,
  validateUpdateAnnouncement,
  validateAnnouncementId,
  validateDeleteAnnouncement,
} from '../middleware/announcement.validation.js'

import {
  getPublicAnnouncementsController,
  getPublicAnnouncementBySlugController,
  getAdminAnnouncementsController,
  getAdminAnnouncementByIdController,
  getAdminAnnouncementCategoriesController,
  createAnnouncementController,
  updateAnnouncementController,
  deleteAnnouncementController,
} from '../controllers/announcement.controller.js'

// ==================================================
// PUBLIC ROUTER
// ==================================================

const publicRouter = Router()

publicRouter.get('/', getPublicAnnouncementsController)

publicRouter.get('/:slug', getPublicAnnouncementBySlugController)

// ==================================================
// ADMIN ROUTER
// ==================================================

const adminRouter = Router()

adminRouter.use(authenticateAdmin)

adminRouter.get('/categories', getAdminAnnouncementCategoriesController)

adminRouter.get('/', getAdminAnnouncementsController)

adminRouter.get(
  '/:id',
  validateAnnouncementId,
  getAdminAnnouncementByIdController,
)

adminRouter.post(
  '/',
  validateCreateAnnouncement,
  createAnnouncementController,
)

adminRouter.patch(
  '/:id',
  validateAnnouncementId,
  validateUpdateAnnouncement,
  updateAnnouncementController,
)

adminRouter.delete(
  '/:id',
  validateDeleteAnnouncement,
  deleteAnnouncementController,
)

// ==================================================
// EXPORTS
// ==================================================

export { publicRouter, adminRouter }
