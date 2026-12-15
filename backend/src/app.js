import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'

import { env } from './config/env.js'

import csrfProtection from './middleware/csrf.middleware.js'
import notFoundHandler from './middleware/notFound.middleware.js'
import errorHandler from './middleware/error.middleware.js'

import adminAuthRoutes from './routes/admin-auth.routes.js'
import adminDashboardRoutes from './routes/admin-dashboard.routes.js'
import adminThemeRoutes from './routes/admin-theme.routes.js'
import adminDevotionalRoutes from './routes/admin-devotional.routes.js'
import adminMediaRoutes from './routes/media.routes.js'
import publicThemeRoutes from './routes/public-theme.routes.js'
import devotionalRoutes from './routes/devotional.routes.js'
import speakerFlyerRoutes from './routes/speaker-flyer.routes.js'

import {
  publicRouter as serviceScheduleRoutes,
  adminRouter as adminServiceScheduleRoutes,
} from './routes/service-schedule.routes.js'

import {
  publicRouter as sermonsRoutes,
  adminRouter as adminSermonsRoutes,
} from './routes/sermons.routes.js'

import {
  publicGalleryRouter,
  adminGalleryRouter,
} from './routes/gallery.routes.js'

import {
  publicRouter as announcementsRoutes,
  adminRouter as adminAnnouncementsRoutes,
} from './routes/announcements.routes.js'

import {
  publicRouter as homepageSettingsRoutes,
  adminRouter as adminHomepageSettingsRoutes,
} from './routes/homepage-settings.routes.js'

import {
  publicRouter as churchSettingsRoutes,
  adminRouter as adminChurchSettingsRoutes,
} from './routes/church-settings.routes.js'

import {
  publicRouter as churchDocumentsRoutes,
  adminRouter as adminChurchDocumentsRoutes,
} from './routes/church-documents.routes.js'

const app = express()

// Trust the single reverse proxy used by the hosting platform.
app.set('trust proxy', 1)

// -----------------------------------------------------
// 1. Security Headers
// -----------------------------------------------------

app.use(helmet())

// -----------------------------------------------------
// 2. CORS Configuration
// -----------------------------------------------------

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

// -----------------------------------------------------
// 3. Request Body Parser
// -----------------------------------------------------

app.use(express.json({ limit: '1mb' }))

app.use(
  express.urlencoded({
    extended: true,
    limit: '1mb',
  }),
)

// -----------------------------------------------------
// 4. Cookie Parser
// -----------------------------------------------------

app.use(cookieParser())

// -----------------------------------------------------
// 5. CSRF / Origin Protection
// -----------------------------------------------------

app.use(csrfProtection)

// -----------------------------------------------------
// 6. Health Check
// -----------------------------------------------------

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'JKI Home Church API is running',
    timestamp: new Date().toISOString(),
  })
})

// -----------------------------------------------------
// 7. Admin Authentication Routes
// -----------------------------------------------------

app.use('/api/v1/admin/auth', adminAuthRoutes)

// -----------------------------------------------------
// 7.1 Admin Dashboard Routes
// -----------------------------------------------------

app.use('/api/v1/admin/dashboard', adminDashboardRoutes)

// -----------------------------------------------------
// 7.2 Admin Theme Routes
// -----------------------------------------------------

app.use('/api/v1/admin/themes', adminThemeRoutes)

// -----------------------------------------------------
// 7.3 Admin Devotional Routes
// -----------------------------------------------------

app.use('/api/v1/admin/devotionals', adminDevotionalRoutes)

// -----------------------------------------------------
// 7.4 Admin Media Routes
// -----------------------------------------------------

app.use('/api/v1/admin/media', adminMediaRoutes)

// -----------------------------------------------------
// 7.5 Public Theme Routes
// -----------------------------------------------------

app.use('/api/v1/themes', publicThemeRoutes)

// -----------------------------------------------------
// 7.6 Public Devotional Routes
// -----------------------------------------------------

app.use('/api/v1/devotionals', devotionalRoutes)

// -----------------------------------------------------
// 7.7 Speaker Flyer Routes
// -----------------------------------------------------

app.use('/api/v1/speaker-flyers', speakerFlyerRoutes)

// -----------------------------------------------------
// 7.8 Public Service Schedule Routes
// -----------------------------------------------------

app.use('/api/v1/service-schedules', serviceScheduleRoutes)

// -----------------------------------------------------
// 7.9 Admin Service Schedule Routes
// -----------------------------------------------------

app.use('/api/v1/admin/service-schedules', adminServiceScheduleRoutes)

// -----------------------------------------------------
// 7.10 Public Sermons Routes
// -----------------------------------------------------

app.use('/api/v1/sermons', sermonsRoutes)

// -----------------------------------------------------
// 7.11 Admin Sermons Routes
// -----------------------------------------------------

app.use('/api/v1/admin/sermons', adminSermonsRoutes)

// -----------------------------------------------------
// 7.12 Public Gallery Routes
// -----------------------------------------------------

app.use('/api/v1/gallery', publicGalleryRouter)

// -----------------------------------------------------
// 7.13 Admin Gallery Routes
// -----------------------------------------------------

app.use('/api/v1/admin/gallery', adminGalleryRouter)

// -----------------------------------------------------
// 7.14 Public Announcements Routes
// -----------------------------------------------------

app.use('/api/v1/announcements', announcementsRoutes)

// -----------------------------------------------------
// 7.15 Admin Announcements Routes
// -----------------------------------------------------

app.use('/api/v1/admin/announcements', adminAnnouncementsRoutes)

// -----------------------------------------------------
// 7.16 Public Homepage Settings Routes
// -----------------------------------------------------

app.use('/api/v1/homepage-settings', homepageSettingsRoutes)

// -----------------------------------------------------
// 7.17 Admin Homepage Settings Routes
// -----------------------------------------------------

app.use('/api/v1/admin/homepage-settings', adminHomepageSettingsRoutes)

// -----------------------------------------------------
// 7.18 Public Church Settings Routes
// -----------------------------------------------------

app.use('/api/v1/church-settings', churchSettingsRoutes)

// -----------------------------------------------------
// 7.19 Admin Church Settings Routes
// -----------------------------------------------------

app.use('/api/v1/admin/church-settings', adminChurchSettingsRoutes)

// -----------------------------------------------------
// 7.20 Public Church Documents Routes
// -----------------------------------------------------

app.use('/api/v1/church-documents', churchDocumentsRoutes)

// -----------------------------------------------------
// 7.21 Admin Church Documents Routes
// -----------------------------------------------------

app.use('/api/v1/admin/church-documents', adminChurchDocumentsRoutes)

// -----------------------------------------------------
// 8. Not Found Middleware
// -----------------------------------------------------

app.use(notFoundHandler)

// -----------------------------------------------------
// 9. Centralized Error Handler
// -----------------------------------------------------

app.use(errorHandler)

export default app
