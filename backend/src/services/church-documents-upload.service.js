import pool from '../config/database.js'
import {
  cloudinary,
  ensureCloudinaryConfigured,
} from '../config/cloudinary.js'

// -----------------------------------------------------
// 1. Upload Buffer to Cloudinary
// -----------------------------------------------------

function uploadDocumentBuffer(buffer, resourceType) {
  ensureCloudinaryConfigured()

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Buffer dokumen tidak valid.')
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: resourceType.toLowerCase(),
        folder: 'jki-home-church/church-documents',
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(error)
        }

        resolve(result)
      },
    )

    uploadStream.end(buffer)
  })
}

// -----------------------------------------------------
// 2. Cleanup Cloudinary Asset
// -----------------------------------------------------

async function cleanupCloudinaryAsset(publicId, resourceType) {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType.toLowerCase(),
      invalidate: true,
    })
  } catch (error) {
    console.error(
      'Church document asset cleanup failed:',
      error.message,
    )
  }
}

// -----------------------------------------------------
// 3. Upload and Register Media
// -----------------------------------------------------

export async function uploadChurchDocumentMedia(
  file,
  adminId,
) {
  if (!file?.buffer) {
    const error = new Error('File dokumen tidak tersedia.')
    error.statusCode = 400
    throw error
  }

  const resourceType = file.documentResourceType

  if (!['IMAGE', 'RAW'].includes(resourceType)) {
    const error = new Error(
      'Resource type dokumen tidak valid.',
    )
    error.statusCode = 400
    throw error
  }

  const uploadResult = await uploadDocumentBuffer(
    file.buffer,
    resourceType,
  )

  const fileName = file.originalname || uploadResult.original_filename || 'document'

  try {
    const result = await pool.query(
      `
        INSERT INTO public.media (
          file_name,
          public_id,
          resource_type,
          mime_type,
          format,
          asset_url,
          width,
          height,
          file_size,
          uploaded_by,
          status
        )
        VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, 'ACTIVE'
        )
        RETURNING
          id,
          file_name,
          public_id,
          resource_type,
          mime_type,
          format,
          asset_url,
          width,
          height,
          file_size,
          status,
          created_at
      `,
      [
        fileName,
        uploadResult.public_id,
        resourceType,
        file.mimetype,
        file.format,
        uploadResult.secure_url,
        resourceType === 'IMAGE' ? file.width : null,
        resourceType === 'IMAGE' ? file.height : null,
        uploadResult.bytes,
        adminId,
      ],
    )

    return result.rows[0]
  } catch (error) {
    await cleanupCloudinaryAsset(
      uploadResult.public_id,
      resourceType,
    )

    throw error
  }
}

// -----------------------------------------------------
// 4. Export
// -----------------------------------------------------

export { cleanupCloudinaryAsset }
