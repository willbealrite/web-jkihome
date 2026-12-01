import { Router } from 'express'

import { authenticateAdmin } from '../middleware/admin-auth.middleware.js'

import {
  upload,
  validateChurchDocumentFile,
} from '../middleware/church-documents-upload.middleware.js'

import {
  validateCreateChurchDocument,
  validateUpdateChurchDocument,
  validateChurchDocumentId,
} from '../middleware/church-documents.validation.js'

import {
  getPublicChurchDocumentsController,
  getAdminChurchDocumentsController,
  getAdminChurchDocumentByIdController,
  createChurchDocumentController,
  updateChurchDocumentController,
  deleteChurchDocumentController,
} from '../controllers/church-documents.controller.js'

// ==================================================
// PUBLIC ROUTER
// ==================================================

const publicRouter = Router()

publicRouter.get('/', getPublicChurchDocumentsController)

// ==================================================
// ADMIN ROUTER
// ==================================================

const adminRouter = Router()

adminRouter.use(authenticateAdmin)

adminRouter.get('/', getAdminChurchDocumentsController)

adminRouter.get(
  '/:id',
  validateChurchDocumentId,
  getAdminChurchDocumentByIdController,
)

adminRouter.post(
  '/',
  upload.single('document'),
  validateChurchDocumentFile,
  validateCreateChurchDocument,
  createChurchDocumentController,
)

adminRouter.patch(
  '/:id',
  validateChurchDocumentId,
  upload.single('document'),
  validateChurchDocumentFile,
  validateUpdateChurchDocument,
  updateChurchDocumentController,
)

adminRouter.delete(
  '/:id',
  validateChurchDocumentId,
  deleteChurchDocumentController,
)

// ==================================================
// EXPORTS
// ==================================================

export { publicRouter, adminRouter }
