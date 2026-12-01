import { Router } from 'express'
import {
  getPublicSettings,
  getAdminSettings,
  patchAdminSettings,
} from '../controllers/church-settings.controller.js'
import { authenticateAdmin } from '../middleware/admin-auth.middleware.js'
import { validateUpdateChurchSettings } from '../middleware/church-settings.validation.js'

const publicRouter = Router()
const adminRouter = Router()

publicRouter.get('/', getPublicSettings)

adminRouter.use(authenticateAdmin)
adminRouter.get('/', getAdminSettings)
adminRouter.patch('/', validateUpdateChurchSettings, patchAdminSettings)

export { publicRouter, adminRouter }
