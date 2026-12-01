import {
  getPublicChurchDocuments,
  getAdminChurchDocuments,
  getAdminChurchDocumentById,
  createChurchDocument,
  updateChurchDocument,
  deleteChurchDocument,
} from '../services/church-documents.service.js'

import { uploadChurchDocumentMedia } from '../services/church-documents-upload.service.js'
import { requestMediaDeletion } from '../services/media-deletion.service.js'

// -----------------------------------------------------
// 1. Cleanup Newly Uploaded Media on CRUD Failure
// -----------------------------------------------------

async function cleanupUploadedMedia(media, req) {
  if (!media?.id) return

  try {
    await requestMediaDeletion({
      mediaId: media.id,
      adminId: req.admin.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })
  } catch (cleanupError) {
    console.error(
      'Church document orphan media cleanup request failed:',
      cleanupError.message,
      {
        mediaId: media.id,
      },
    )
  }
}

// -----------------------------------------------------
// 2. Public
// -----------------------------------------------------

async function getPublicChurchDocumentsController(req, res, next) {
  try {
    const documents = await getPublicChurchDocuments()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar dokumen gereja berhasil diambil.',
      data: documents,
    })
  } catch (error) {
    next(error)
  }
}

// -----------------------------------------------------
// 3. Admin List
// -----------------------------------------------------

async function getAdminChurchDocumentsController(req, res, next) {
  try {
    const documents = await getAdminChurchDocuments()

    return res.status(200).json({
      status: 'success',
      message: 'Daftar dokumen gereja berhasil diambil.',
      data: documents,
    })
  } catch (error) {
    next(error)
  }
}

// -----------------------------------------------------
// 4. Admin Detail
// -----------------------------------------------------

async function getAdminChurchDocumentByIdController(req, res, next) {
  try {
    const document = await getAdminChurchDocumentById(req.params.id)

    return res.status(200).json({
      status: 'success',
      message: 'Detail dokumen gereja berhasil diambil.',
      data: document,
    })
  } catch (error) {
    next(error)
  }
}

// -----------------------------------------------------
// 5. Create
// -----------------------------------------------------

async function createChurchDocumentController(req, res, next) {
  let uploadedMedia = null

  try {
    if (!req.file) {
      const error = new Error('File dokumen wajib diunggah.')
      error.statusCode = 400
      throw error
    }

    uploadedMedia = await uploadChurchDocumentMedia(
      req.file,
      req.admin.id,
    )

    const document = await createChurchDocument(
      {
        ...req.body,
        media_id: uploadedMedia.id,
      },
      req.admin.id,
      req,
    )

    return res.status(201).json({
      status: 'success',
      message: 'Dokumen gereja berhasil ditambahkan.',
      data: document,
    })
  } catch (error) {
    if (uploadedMedia) {
      await cleanupUploadedMedia(uploadedMedia, req)
    }

    next(error)
  }
}

// -----------------------------------------------------
// 6. Update
// -----------------------------------------------------

async function updateChurchDocumentController(req, res, next) {
  let uploadedMedia = null

  try {
    if (req.file) {
      uploadedMedia = await uploadChurchDocumentMedia(
        req.file,
        req.admin.id,
      )
    }

    const document = await updateChurchDocument(
      req.params.id,
      {
        ...req.body,
        ...(uploadedMedia
          ? { media_id: uploadedMedia.id }
          : {}),
      },
      req.admin.id,
      req,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Dokumen gereja berhasil diperbarui.',
      data: document,
    })
  } catch (error) {
    if (uploadedMedia) {
      await cleanupUploadedMedia(uploadedMedia, req)
    }

    next(error)
  }
}

// -----------------------------------------------------
// 7. Delete
// -----------------------------------------------------

async function deleteChurchDocumentController(req, res, next) {
  try {
    const document = await deleteChurchDocument(
      req.params.id,
      req.admin.id,
      req,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Dokumen gereja berhasil dihapus.',
      data: document,
    })
  } catch (error) {
    next(error)
  }
}

// -----------------------------------------------------
// 8. Export
// -----------------------------------------------------

export {
  getPublicChurchDocumentsController,
  getAdminChurchDocumentsController,
  getAdminChurchDocumentByIdController,
  createChurchDocumentController,
  updateChurchDocumentController,
  deleteChurchDocumentController,
}
