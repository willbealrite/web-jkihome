import {
  getPublicSermons,
  getPublicSermonBySlug,
  getAdminSermons,
  getYouTubeMetadata,
  createSermon,
  deleteSermon,
} from '../services/sermons.service.js'

// ==================================================
// PUBLIC SERMONS
// ==================================================

async function getPublicSermonsController(req, res, next) {
  try {
    const sermons = await getPublicSermons()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar sermon berhasil diambil.',
      data: sermons,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// PUBLIC SERMON DETAIL
// ==================================================

async function getPublicSermonDetailController(req, res, next) {
  try {
    const sermon = await getPublicSermonBySlug(req.params.slug)

    return res.status(200).json({
      status: 'success',
      message: 'Detail sermon berhasil diambil.',
      data: sermon,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// YOUTUBE METADATA PREVIEW
// ==================================================

async function getYouTubePreviewController(req, res, next) {
  try {
    const metadata = await getYouTubeMetadata(req.youtubeVideoId)

    return res.status(200).json({
      status: 'success',
      message: 'Metadata video YouTube berhasil diambil.',
      data: metadata,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// ADMIN SERMONS
// ==================================================

async function getAdminSermonsController(req, res, next) {
  try {
    const sermons = await getAdminSermons()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar sermon berhasil diambil.',
      data: sermons,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// CREATE SERMON
// ==================================================

async function createSermonController(req, res, next) {
  try {
    const sermon = await createSermon(req.body, req)

    return res.status(201).json({
      status: 'success',
      message: 'Sermon berhasil ditambahkan.',
      data: sermon,
    })
  } catch (error) {
    next(error)
  }
}

// ==================================================
// DELETE SERMON
// ==================================================

async function deleteSermonController(req, res, next) {
  try {
    const sermon = await deleteSermon(req.params.id, req)

    return res.status(200).json({
      status: 'success',
      message: 'Sermon berhasil dihapus.',
      data: sermon,
    })
  } catch (error) {
    next(error)
  }
}

export {
  getPublicSermonsController,
  getPublicSermonDetailController,
  getAdminSermonsController,
  getYouTubePreviewController,
  createSermonController,
  deleteSermonController,
}
