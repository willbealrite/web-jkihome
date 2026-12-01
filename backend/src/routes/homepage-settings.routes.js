import { Router } from 'express'
import {
  getPublicSettings,
  getAdminSettings,
  patchAdminSettings,
} from '../controllers/homepage-settings.controller.js'
import { authenticateAdmin } from '../middleware/admin-auth.middleware.js'
import { validateUpdateHomepageSettings } from '../middleware/homepage-settings.validation.js'

const publicRouter = Router()
const adminRouter = Router()

publicRouter.get('/', getPublicSettings)

adminRouter.use(authenticateAdmin)

adminRouter.get('/', getAdminSettings)
adminRouter.patch(
  '/',
  validateUpdateHomepageSettings,
  patchAdminSettings,
)

export { publicRouter, adminRouter }
