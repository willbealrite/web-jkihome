import pool from '../config/database.js'

// -----------------------------------------------------
// 1. Common Helpers
// -----------------------------------------------------

function createError(message, statusCode = 400) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

function normalizeNullableString(value) {
  if (value === undefined || value === null) {
    return null
  }

  const trimmed = value.trim()
  return trimmed || null
}

function validateStatus(status, scheduledAt) {
  const allowedStatuses = [
    'DRAFT',
    'SCHEDULED',
    'PUBLISHED',
    'ARCHIVED',
  ]

  if (!allowedStatuses.includes(status)) {
    throw createError('Status dokumen tidak valid.', 422)
  }

  if (status === 'SCHEDULED' && !scheduledAt) {
    throw createError(
      'scheduled_at wajib diisi untuk status SCHEDULED.',
      422,
    )
  }
}

async function safeRollback(client) {
  try {
    await client.query('ROLLBACK')
  } catch {
    // Preserve the original error.
  }
}

// -----------------------------------------------------
// 2. Activity Log
// -----------------------------------------------------

async function writeActivityLog(client, {
  adminId,
  action,
  entityId,
  description,
  metadata = {},
  ipAddress,
  userAgent,
}) {
  await client.query(
    `
      INSERT INTO public.admin_activity_logs (
        admin_id,
        action,
        module,
        entity_type,
        entity_id,
        description,
        metadata,
        ip_address,
        user_agent
      )
      VALUES (
        $1, $2, 'CHURCH_DOCUMENTS',
        'church_document',
        $3, $4, $5, $6, $7
      )
    `,
    [
      adminId,
      action,
      entityId,
      description,
      JSON.stringify(metadata),
      ipAddress,
      userAgent,
    ],
  )
}

// -----------------------------------------------------
// 3. Public Documents
// -----------------------------------------------------

export async function getPublicChurchDocuments() {
  const result = await pool.query(
    `
      SELECT
        document.id,
        document.title,
        document.document_type,
        document.description,
        document.published_at,
        document.created_at,
        media.id AS media_id,
        media.resource_type,
        media.mime_type,
        media.format,
        media.asset_url,
        media.width,
        media.height,
        media.file_size
      FROM public.church_documents AS document
      JOIN public.media AS media
        ON media.id = document.media_id
      WHERE document.status = 'PUBLISHED'
        AND document.published_at IS NOT NULL
        AND media.status = 'ACTIVE'
      ORDER BY
        document.document_type ASC,
        document.published_at DESC,
        document.created_at DESC,
        document.id DESC
    `,
  )

  return result.rows
}

// -----------------------------------------------------
// 4. Admin Document List
// -----------------------------------------------------

export async function getAdminChurchDocuments() {
  const result = await pool.query(
    `
      SELECT
        document.*,
        media.file_name,
        media.resource_type,
        media.mime_type,
        media.format,
        media.asset_url,
        media.width,
        media.height,
        media.file_size,
        media.status AS media_status
      FROM public.church_documents AS document
      JOIN public.media AS media
        ON media.id = document.media_id
      ORDER BY
        document.updated_at DESC,
        document.created_at DESC,
        document.id DESC
    `,
  )

  return result.rows
}

// -----------------------------------------------------
// 5. Admin Document Detail
// -----------------------------------------------------

export async function getAdminChurchDocumentById(id) {
  const result = await pool.query(
    `
      SELECT
        document.*,
        media.file_name,
        media.resource_type,
        media.mime_type,
        media.format,
        media.asset_url,
        media.width,
        media.height,
        media.file_size,
        media.status AS media_status
      FROM public.church_documents AS document
      JOIN public.media AS media
        ON media.id = document.media_id
      WHERE document.id = $1
    `,
    [id],
  )

  if (!result.rowCount) {
    throw createError('Dokumen gereja tidak ditemukan.', 404)
  }

  return result.rows[0]
}

// -----------------------------------------------------
// 6. Validate Media
// -----------------------------------------------------

async function validateDocumentMedia(client, mediaId) {
  const result = await client.query(
    `
      SELECT
        id,
        file_name,
        resource_type,
        mime_type,
        format,
        status
      FROM public.media
      WHERE id = $1
      FOR SHARE
    `,
    [mediaId],
  )

  if (!result.rowCount) {
    throw createError('Media dokumen tidak ditemukan.', 404)
  }

  const media = result.rows[0]

  if (media.status !== 'ACTIVE') {
    throw createError(
      'Media tidak aktif atau sedang dalam proses penghapusan.',
      409,
    )
  }

  const validImage =
    media.resource_type === 'IMAGE' &&
    ['image/jpeg', 'image/png', 'image/webp'].includes(
      media.mime_type,
    )

  const validPdf =
    media.resource_type === 'RAW' &&
    media.mime_type === 'application/pdf' &&
    media.format === 'pdf'

  if (!validImage && !validPdf) {
    throw createError(
      'Media harus berupa IMAGE yang valid atau PDF.',
      422,
    )
  }

  return media
}

// -----------------------------------------------------
// 7. Create Document
// -----------------------------------------------------

export async function createChurchDocument(
  body,
  adminId,
  req,
) {
  const title = body.title.trim()
  const documentType = body.document_type.trim()
  const description = normalizeNullableString(body.description)
  const mediaId = body.media_id
  const status = body.status ?? 'DRAFT'
  const scheduledAt = body.scheduled_at ?? null

  validateStatus(status, scheduledAt)

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const media = await validateDocumentMedia(
      client,
      mediaId,
    )

    const publishedAt =
      status === 'PUBLISHED' ? new Date() : null

    const result = await client.query(
      `
        INSERT INTO public.church_documents (
          title,
          document_type,
          description,
          media_id,
          status,
          scheduled_at,
          published_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `,
      [
        title,
        documentType,
        description,
        mediaId,
        status,
        scheduledAt,
        publishedAt,
      ],
    )

    const document = result.rows[0]

    await writeActivityLog(client, {
      adminId,
      action: 'CHURCH_DOCUMENT_CREATED',
      entityId: document.id,
      description: `Admin membuat dokumen "${title}".`,
      metadata: {
        title,
        document_type: documentType,
        media_id: mediaId,
        media_file_name: media.file_name,
        status,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return document
  } catch (error) {
    await safeRollback(client)

    if (error.code === '23505') {
      throw createError(
        'Dokumen dengan aturan publikasi yang sama sudah tersedia.',
        409,
      )
    }

    throw error
  } finally {
    client.release()
  }
}

// -----------------------------------------------------
// 8. Update Document
// -----------------------------------------------------

export async function updateChurchDocument(
  id,
  body,
  adminId,
  req,
) {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.church_documents
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!existingResult.rowCount) {
      throw createError('Dokumen gereja tidak ditemukan.', 404)
    }

    const existing = existingResult.rows[0]

    const title =
      body.title !== undefined
        ? body.title.trim()
        : existing.title

    const documentType =
      body.document_type !== undefined
        ? body.document_type.trim()
        : existing.document_type

    const description =
      body.description !== undefined
        ? normalizeNullableString(body.description)
        : existing.description

    const mediaId =
      body.media_id !== undefined
        ? body.media_id
        : existing.media_id

    const status =
      body.status !== undefined
        ? body.status
        : existing.status

    const scheduledAt =
      body.scheduled_at !== undefined
        ? body.scheduled_at
        : existing.scheduled_at

    validateStatus(status, scheduledAt)

    let media = null

    if (body.media_id !== undefined) {
      media = await validateDocumentMedia(
        client,
        mediaId,
      )
    }

    const publishedAt =
      status === 'PUBLISHED'
        ? existing.published_at || new Date()
        : null

    const result = await client.query(
      `
        UPDATE public.church_documents
        SET
          title = $1,
          document_type = $2,
          description = $3,
          media_id = $4,
          status = $5,
          scheduled_at = $6,
          published_at = $7
        WHERE id = $8
        RETURNING *
      `,
      [
        title,
        documentType,
        description,
        mediaId,
        status,
        scheduledAt,
        publishedAt,
        id,
      ],
    )

    const updatedDocument = result.rows[0]

    await writeActivityLog(client, {
      adminId,
      action: 'CHURCH_DOCUMENT_UPDATED',
      entityId: id,
      description: `Admin memperbarui dokumen "${title}".`,
      metadata: {
        title,
        document_type: documentType,
        media_id: mediaId,
        media_file_name: media?.file_name ?? null,
        status,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return updatedDocument
  } catch (error) {
    await safeRollback(client)

    if (error.code === '23505') {
      throw createError(
        'Dokumen dengan aturan publikasi yang sama sudah tersedia.',
        409,
      )
    }

    throw error
  } finally {
    client.release()
  }
}

// -----------------------------------------------------
// 9. Delete Document
// -----------------------------------------------------

export async function deleteChurchDocument(
  id,
  adminId,
  req,
) {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.church_documents
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!existingResult.rowCount) {
      throw createError('Dokumen gereja tidak ditemukan.', 404)
    }

    const document = existingResult.rows[0]

    await client.query(
      `
        DELETE FROM public.church_documents
        WHERE id = $1
      `,
      [id],
    )

    await writeActivityLog(client, {
      adminId,
      action: 'CHURCH_DOCUMENT_DELETED',
      entityId: id,
      description: `Admin menghapus dokumen "${document.title}".`,
      metadata: {
        title: document.title,
        document_type: document.document_type,
        media_id: document.media_id,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return document
  } catch (error) {
    await safeRollback(client)
    throw error
  } finally {
    client.release()
  }
}
