// ==================================================
// Announcement Controller
// ==================================================

import {
  getPublicAnnouncements,
  getPublicAnnouncementBySlug,
  getAdminAnnouncements,
  getAdminAnnouncementById,
  getAdminAnnouncementCategories,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../services/announcement.service.js'

// ==================================================
// 1. PUBLIC ANNOUNCEMENTS
// GET /api/v1/announcements
// ==================================================

async function getPublicAnnouncementsController(req, res, next) {
  try {
    const announcements = await getPublicAnnouncements()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar announcement berhasil diambil.',
      data: announcements,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 2. PUBLIC ANNOUNCEMENT DETAIL
// GET /api/v1/announcements/:slug
// ==================================================

async function getPublicAnnouncementBySlugController(req, res, next) {
  try {
    const announcement = await getPublicAnnouncementBySlug(
      req.params.slug,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Announcement berhasil diambil.',
      data: announcement,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 3. ADMIN ANNOUNCEMENTS
// GET /api/v1/admin/announcements
// ==================================================

async function getAdminAnnouncementsController(req, res, next) {
  try {
    const announcements = await getAdminAnnouncements()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar announcement berhasil diambil.',
      data: announcements,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 4. ADMIN ANNOUNCEMENT DETAIL
// GET /api/v1/admin/announcements/:id
// ==================================================

async function getAdminAnnouncementByIdController(req, res, next) {
  try {
    const announcement = await getAdminAnnouncementById(
      req.params.id,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Announcement berhasil diambil.',
      data: announcement,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 5. ADMIN ANNOUNCEMENT CATEGORIES
// GET /api/v1/admin/announcement-categories
// ==================================================

async function getAdminAnnouncementCategoriesController(
  req,
  res,
  next,
) {
  try {
    const categories = await getAdminAnnouncementCategories()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar kategori announcement berhasil diambil.',
      data: categories,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 6. CREATE ANNOUNCEMENT
// POST /api/v1/admin/announcements
// ==================================================

async function createAnnouncementController(req, res, next) {
  try {
    const announcement = await createAnnouncement(req.body, req)

    return res.status(201).json({
      status: 'success',
      message: 'Announcement berhasil ditambahkan.',
      data: announcement,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 7. UPDATE ANNOUNCEMENT
// PATCH /api/v1/admin/announcements/:id
// ==================================================

async function updateAnnouncementController(req, res, next) {
  try {
    const announcement = await updateAnnouncement(
      req.params.id,
      req.body,
      req,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Announcement berhasil diperbarui.',
      data: announcement,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// 8. DELETE ANNOUNCEMENT
// DELETE /api/v1/admin/announcements/:id
// ==================================================

async function deleteAnnouncementController(req, res, next) {
  try {
    const announcement = await deleteAnnouncement(
      req.params.id,
      req,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Announcement berhasil dihapus.',
      data: announcement,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// EXPORTS
// ==================================================

export {
  getPublicAnnouncementsController,
  getPublicAnnouncementBySlugController,
  getAdminAnnouncementsController,
  getAdminAnnouncementByIdController,
  getAdminAnnouncementCategoriesController,
  createAnnouncementController,
  updateAnnouncementController,
  deleteAnnouncementController,
}
