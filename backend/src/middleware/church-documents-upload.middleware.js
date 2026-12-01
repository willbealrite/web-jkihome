import multer from 'multer'
import { fileTypeFromBuffer } from 'file-type'
import sharp from 'sharp'

// -----------------------------------------------------
// 1. Upload Configuration
// -----------------------------------------------------

const allowedImageTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

const maxFileSize = 10 * 1024 * 1024
const maxPixels = 40_000_000

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: maxFileSize,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      ...allowedImageTypes,
      'application/pdf',
    ]

    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error(
        'Format dokumen hanya boleh IMAGE atau PDF.',
      )

      error.statusCode = 400

      return callback(error)
    }

    callback(null, true)
  },
})

// -----------------------------------------------------
// 2. File Signature Validation
// -----------------------------------------------------

async function validateChurchDocumentFile(req, res, next) {
  try {
    if (!req.file) {
      return next()
    }

    const detectedType = await fileTypeFromBuffer(
      req.file.buffer,
    )

    if (!detectedType) {
      const error = new Error(
        'Format file tidak valid atau tidak dikenali.',
      )

      error.statusCode = 400

      return next(error)
    }

    // -------------------------------------------------
    // 3. PDF Validation
    // -------------------------------------------------

    if (
      detectedType.mime === 'application/pdf' &&
      detectedType.ext === 'pdf'
    ) {
      if (req.file.mimetype !== detectedType.mime) {
        const error = new Error(
          'Format file tidak sesuai dengan deklarasi file.',
        )

        error.statusCode = 400

        return next(error)
      }

      req.file.mimetype = detectedType.mime
      req.file.format = detectedType.ext
      req.file.documentResourceType = 'RAW'

      return next()
    }

    // -------------------------------------------------
    // 4. Image Validation
    // -------------------------------------------------

    if (
      !allowedImageTypes.includes(detectedType.mime)
    ) {
      const error = new Error(
        'Format dokumen hanya boleh JPEG, PNG, WebP, atau PDF.',
      )

      error.statusCode = 400

      return next(error)
    }

    if (req.file.mimetype !== detectedType.mime) {
      const error = new Error(
        'Format file tidak sesuai dengan deklarasi file.',
      )

      error.statusCode = 400

      return next(error)
    }

    const image = sharp(req.file.buffer, {
      limitInputPixels: maxPixels,
      failOn: 'error',
    })

    let metadata

    try {
      metadata = await image.metadata()
    } catch {
      const error = new Error(
        'Gambar tidak dapat dibaca atau tidak valid.',
      )

      error.statusCode = 400

      return next(error)
    }

    if (
      !metadata.width ||
      !metadata.height ||
      metadata.width <= 0 ||
      metadata.height <= 0 ||
      metadata.width * metadata.height > maxPixels
    ) {
      const error = new Error(
        'Dimensi gambar tidak valid atau melebihi batas pemrosesan.',
      )

      error.statusCode = 400

      return next(error)
    }

    // -------------------------------------------------
    // 5. Image Re-encoding
    // -------------------------------------------------

    let sanitizedBuffer

    try {
      switch (detectedType.mime) {
        case 'image/jpeg':
          sanitizedBuffer = await image
            .rotate()
            .jpeg()
            .toBuffer()
          break

        case 'image/png':
          sanitizedBuffer = await image
            .rotate()
            .png()
            .toBuffer()
          break

        case 'image/webp':
          sanitizedBuffer = await image
            .rotate()
            .webp()
            .toBuffer()
          break

        default: {
          const error = new Error(
            'Format gambar tidak diizinkan.',
          )

          error.statusCode = 400

          return next(error)
        }
      }
    } catch {
      const error = new Error(
        'Gambar tidak dapat diproses atau tidak valid.',
      )

      error.statusCode = 400

      return next(error)
    }

    // -------------------------------------------------
    // 6. Replace Buffer with Sanitized Image
    // -------------------------------------------------

    req.file.buffer = sanitizedBuffer
    req.file.mimetype = detectedType.mime
    req.file.format = detectedType.ext
    req.file.documentResourceType = 'IMAGE'
    req.file.size = sanitizedBuffer.length
    req.file.width = metadata.width
    req.file.height = metadata.height

    next()
  } catch (error) {
    next(error)
  }
}

// -----------------------------------------------------
// 7. Export
// -----------------------------------------------------

export {
  upload,
  validateChurchDocumentFile,
}
