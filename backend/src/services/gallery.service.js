import pool from '../config/database.js'

// ==================================================
// COMMON HELPERS
// ==================================================

function createError(message, statusCode = 400) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

function slugify(value) {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'gallery'
  )
}

function buildSlug(baseSlug, suffix = '') {
  const suffixText = suffix ? `-${suffix}` : ''
  const availableLength = 220 - suffixText.length

  const truncatedBase = baseSlug
    .slice(0, availableLength)
    .replace(/-+$/g, '')

  return `${truncatedBase}${suffixText}`
}

async function safeRollback(client) {
  try {
    await client.query('ROLLBACK')
    return null
  } catch (rollbackError) {
    return rollbackError
  }
}

function normalizeNullableString(value) {
  if (value === undefined || value === null) {
    return null
  }

  const trimmed = value.trim()

  return trimmed || null
}

// ==================================================
// ACTIVITY LOG
// ==================================================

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
        $1, $2, 'GALLERY', 'gallery_album',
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

// ==================================================
// ADMIN GALLERY PHOTOS
// ==================================================

export async function getAdminGalleryPhotos({
  page = 1,
  limit = 24,
  search = '',
  scope = 'all',
} = {}) {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1)
  const safeLimit = Math.min(
    100,
    Math.max(1, Number.parseInt(limit, 10) || 24),
  )

  if (!['all', 'unassigned'].includes(scope)) {
    throw createError('Scope Gallery Photos tidak valid.')
  }

  const values = ['IMAGE', 'ACTIVE']
  const conditions = [
    'media.resource_type = $1',
    'media.status = $2',
  ]

  if (search.trim()) {
    values.push(`%${search.trim()}%`)
    conditions.push(
      `(media.file_name ILIKE $${values.length}
        OR media.alt_text ILIKE $${values.length})`,
    )
  }

  if (scope === 'unassigned') {
    conditions.push(`
      NOT EXISTS (
        SELECT 1
        FROM public.gallery_photos AS assigned_photo
        WHERE assigned_photo.media_id = media.id
      )
    `)
  }

  const whereClause = conditions.join(' AND ')

  const countResult = await pool.query(
    `
      SELECT COUNT(*) AS total_items
      FROM public.media AS media
      WHERE ${whereClause}
    `,
    values,
  )

  const totalItems = Number(countResult.rows[0].total_items)
  const offset = (safePage - 1) * safeLimit
  const listValues = [...values, safeLimit, offset]

  const result = await pool.query(
    `
      SELECT
        media.id,
        media.file_name,
        media.asset_url,
        media.width,
        media.height,
        media.format,
        media.file_size,
        media.alt_text,
        media.status,
        media.created_at,
        COALESCE(album_data.album_count, 0)::int AS album_count,
        COALESCE(
          album_data.gallery_albums,
          '[]'::json
        ) AS gallery_albums,
        COALESCE(album_data.album_count, 0) = 0 AS is_unassigned
      FROM public.media AS media
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*) AS album_count,
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', album.id,
              'title', album.title
            )
            ORDER BY album.title
          ) AS gallery_albums
        FROM public.gallery_photos AS photo
        JOIN public.gallery_albums AS album
          ON album.id = photo.album_id
        WHERE photo.media_id = media.id
      ) AS album_data ON TRUE
      WHERE ${whereClause}
      ORDER BY media.created_at DESC, media.id DESC
      LIMIT $${listValues.length - 1}
      OFFSET $${listValues.length}
    `,
    listValues,
  )

  return {
    items: result.rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total_items: totalItems,
      total_pages: Math.ceil(totalItems / safeLimit),
    },
  }
}

// ==================================================
// CATEGORIES
// ==================================================

export async function getGalleryCategories() {
  const result = await pool.query(
    `
      SELECT
        id,
        name,
        slug,
        is_system,
        created_at,
        updated_at
      FROM public.gallery_categories
      ORDER BY name ASC, id ASC
    `,
  )

  return result.rows
}

// ==================================================
// PUBLIC GALLERY
// ==================================================

export async function getPublicGalleryAlbums() {
  const result = await pool.query(
    `
      SELECT
        album.id,
        album.title,
        album.slug,
        album.description,
        album.event_date,
        album.published_at,
        album.created_at,
        category.id AS category_id,
        category.name AS category_name,
        category.slug AS category_slug,
        cover_photo.id AS cover_photo_id,
        cover_photo.caption AS cover_caption,
        cover_media.asset_url AS cover_asset_url,
        cover_media.width AS cover_width,
        cover_media.height AS cover_height,
        cover_media.format AS cover_format,
        (
          SELECT COUNT(*)
          FROM public.gallery_photos AS photo_count
          JOIN public.media AS count_media
            ON count_media.id = photo_count.media_id
          WHERE photo_count.album_id = album.id
            AND count_media.status = 'ACTIVE'
            AND count_media.resource_type = 'IMAGE'
        ) AS photo_count
      FROM public.gallery_albums AS album
      JOIN public.gallery_categories AS category
        ON category.id = album.category_id
      LEFT JOIN public.gallery_photos AS cover_photo
        ON cover_photo.id = album.cover_photo_id
        AND cover_photo.album_id = album.id
      LEFT JOIN public.media AS cover_media
        ON cover_media.id = cover_photo.media_id
        AND cover_media.status = 'ACTIVE'
        AND cover_media.resource_type = 'IMAGE'
      WHERE album.status = 'PUBLISHED'
        AND album.published_at IS NOT NULL
      ORDER BY
        album.event_date DESC NULLS LAST,
        album.published_at DESC,
        album.created_at DESC,
        album.id DESC
    `,
  )

  return result.rows
}

// ==================================================
// PUBLIC GALLERY DETAIL
// ==================================================

export async function getPublicGalleryAlbumBySlug(slug) {
  const albumResult = await pool.query(
    `
      SELECT
        album.id,
        album.title,
        album.slug,
        album.description,
        album.event_date,
        album.published_at,
        album.created_at,
        category.id AS category_id,
        category.name AS category_name,
        category.slug AS category_slug,
        album.cover_photo_id
      FROM public.gallery_albums AS album
      JOIN public.gallery_categories AS category
        ON category.id = album.category_id
      WHERE album.slug = $1
        AND album.status = 'PUBLISHED'
        AND album.published_at IS NOT NULL
    `,
    [slug],
  )

  if (!albumResult.rowCount) {
    throw createError('Album tidak ditemukan.', 404)
  }

  const album = albumResult.rows[0]

  const photosResult = await pool.query(
    `
      SELECT
        photo.id,
        photo.media_id,
        photo.caption,
        photo.alt_text,
        photo.sort_order,
        photo.created_at,
        media.asset_url,
        media.file_name,
        media.width,
        media.height,
        media.format
      FROM public.gallery_photos AS photo
      JOIN public.media AS media
        ON media.id = photo.media_id
      WHERE photo.album_id = $1
        AND media.status = 'ACTIVE'
        AND media.resource_type = 'IMAGE'
      ORDER BY photo.sort_order ASC, photo.created_at ASC, photo.id ASC
    `,
    [album.id],
  )

  return {
    ...album,
    photos: photosResult.rows,
  }
}

// ==================================================
// ADMIN ALBUM LIST
// ==================================================

export async function getAdminGalleryAlbums() {
  const result = await pool.query(
    `
      SELECT
        album.id,
        album.title,
        album.slug,
        album.description,
        album.event_date,
        album.status,
        album.scheduled_at,
        album.published_at,
        album.cover_photo_id,
        album.created_at,
        album.updated_at,
        category.id AS category_id,
        category.name AS category_name,
        category.slug AS category_slug,
        cover_photo.caption AS cover_caption,
        cover_media.asset_url AS cover_asset_url,
        (
          SELECT COUNT(*)
          FROM public.gallery_photos AS photo_count
          WHERE photo_count.album_id = album.id
        ) AS photo_count
      FROM public.gallery_albums AS album
      JOIN public.gallery_categories AS category
        ON category.id = album.category_id
      LEFT JOIN public.gallery_photos AS cover_photo
        ON cover_photo.id = album.cover_photo_id
        AND cover_photo.album_id = album.id
      LEFT JOIN public.media AS cover_media
        ON cover_media.id = cover_photo.media_id
      ORDER BY
        album.event_date DESC NULLS LAST,
        album.created_at DESC,
        album.id DESC
    `,
  )

  return result.rows
}

// ==================================================
// ADMIN ALBUM DETAIL
// ==================================================

export async function getAdminGalleryAlbumById(id) {
  const albumResult = await pool.query(
    `
      SELECT
        album.*,
        category.name AS category_name,
        category.slug AS category_slug
      FROM public.gallery_albums AS album
      JOIN public.gallery_categories AS category
        ON category.id = album.category_id
      WHERE album.id = $1
    `,
    [id],
  )

  if (!albumResult.rowCount) {
    throw createError('Album tidak ditemukan.', 404)
  }

  const album = albumResult.rows[0]

  const photosResult = await pool.query(
    `
      SELECT
        photo.id,
        photo.album_id,
        photo.media_id,
        photo.caption,
        photo.alt_text,
        photo.sort_order,
        photo.created_at,
        media.file_name,
        media.asset_url,
        media.width,
        media.height,
        media.format,
        media.status AS media_status
      FROM public.gallery_photos AS photo
      JOIN public.media AS media
        ON media.id = photo.media_id
      WHERE photo.album_id = $1
      ORDER BY photo.sort_order ASC, photo.created_at ASC, photo.id ASC
    `,
    [id],
  )

  return {
    ...album,
    photos: photosResult.rows,
  }
}

// ==================================================
// CREATE ALBUM
// ==================================================

export async function createGalleryAlbum(body, adminId, req) {
  const title = body.title.trim()
  const categoryId = body.category_id
  const description = normalizeNullableString(body.description)
  const eventDate = body.event_date ?? null
  const status = body.status ?? 'DRAFT'
  const scheduledAt = body.scheduled_at ?? null

  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const categoryResult = await client.query(
      `
        SELECT id, name
        FROM public.gallery_categories
        WHERE id = $1
      `,
      [categoryId],
    )

    if (!categoryResult.rowCount) {
      throw createError('Kategori gallery tidak ditemukan.', 404)
    }

    let createdAlbum = null
    const baseSlug = slugify(title)

    for (let attempt = 1; attempt <= 100; attempt += 1) {
      const slug = buildSlug(
        baseSlug,
        attempt === 1 ? '' : String(attempt),
      )

      await client.query('SAVEPOINT gallery_album_insert_attempt')

      try {
        const result = await client.query(
          `
            INSERT INTO public.gallery_albums (
              category_id,
              title,
              slug,
              description,
              event_date,
              status,
              scheduled_at,
              published_at
            )
            VALUES (
              $1, $2, $3, $4, $5, $6, $7, $8
            )
            RETURNING *
          `,
          [
            categoryId,
            title,
            slug,
            description,
            eventDate,
            status,
            scheduledAt,
            status === 'PUBLISHED' ? new Date() : null,
          ],
        )

        createdAlbum = result.rows[0]

        await client.query(
          'RELEASE SAVEPOINT gallery_album_insert_attempt',
        )

        break
      } catch (error) {
        await client.query(
          'ROLLBACK TO SAVEPOINT gallery_album_insert_attempt',
        )

        await client.query(
          'RELEASE SAVEPOINT gallery_album_insert_attempt',
        )

        if (
          error.code === '23505' &&
          error.constraint === 'gallery_albums_slug_key'
        ) {
          continue
        }

        throw error
      }
    }

    if (!createdAlbum) {
      throw createError(
        'Gagal menghasilkan slug unik untuk album.',
        409,
      )
    }

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_ALBUM_CREATED',
      entityId: createdAlbum.id,
      description: `Admin membuat album "${title}".`,
      metadata: {
        title,
        slug: createdAlbum.slug,
        category_id: categoryId,
        status,
        event_date: eventDate,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return createdAlbum
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// UPDATE ALBUM
// ==================================================

export async function updateGalleryAlbum(id, body, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.gallery_albums
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!existingResult.rowCount) {
      throw createError('Album tidak ditemukan.', 404)
    }

    const existingAlbum = existingResult.rows[0]

    const title =
      body.title !== undefined
        ? body.title.trim()
        : existingAlbum.title

    const categoryId =
      body.category_id !== undefined
        ? body.category_id
        : existingAlbum.category_id

    const description =
      body.description !== undefined
        ? normalizeNullableString(body.description)
        : existingAlbum.description

    const eventDate =
      body.event_date !== undefined
        ? body.event_date
        : existingAlbum.event_date

    const status =
      body.status !== undefined
        ? body.status
        : existingAlbum.status

    const scheduledAt =
      body.scheduled_at !== undefined
        ? body.scheduled_at
        : existingAlbum.scheduled_at

    const categoryResult = await client.query(
      `
        SELECT id
        FROM public.gallery_categories
        WHERE id = $1
      `,
      [categoryId],
    )

    if (!categoryResult.rowCount) {
      throw createError('Kategori gallery tidak ditemukan.', 404)
    }

    let slug = existingAlbum.slug

    if (body.title !== undefined && title !== existingAlbum.title) {
      const baseSlug = slugify(title)

      for (let attempt = 1; attempt <= 100; attempt += 1) {
        const candidateSlug = buildSlug(
          baseSlug,
          attempt === 1 ? '' : String(attempt),
        )

        const slugResult = await client.query(
          `
            SELECT id
            FROM public.gallery_albums
            WHERE slug = $1
              AND id <> $2
          `,
          [candidateSlug, id],
        )

        if (!slugResult.rowCount) {
          slug = candidateSlug
          break
        }
      }
    }

    if (status === 'SCHEDULED' && !scheduledAt) {
      throw createError(
        'scheduled_at wajib diisi untuk album dengan status SCHEDULED.',
        422,
      )
    }

    const publishedAt =
      status === 'PUBLISHED'
        ? existingAlbum.published_at || new Date()
        : null

    const updateResult = await client.query(
      `
        UPDATE public.gallery_albums
        SET
          category_id = $1,
          title = $2,
          slug = $3,
          description = $4,
          event_date = $5,
          status = $6,
          scheduled_at = $7,
          published_at = $8,
          updated_at = NOW()
        WHERE id = $9
        RETURNING *
      `,
      [
        categoryId,
        title,
        slug,
        description,
        eventDate,
        status,
        scheduledAt,
        publishedAt,
        id,
      ],
    )

    const updatedAlbum = updateResult.rows[0]

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_ALBUM_UPDATED',
      entityId: id,
      description: `Admin memperbarui album "${title}".`,
      metadata: {
        title,
        slug,
        category_id: categoryId,
        status,
        event_date: eventDate,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return updatedAlbum
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// DELETE ALBUM
// ==================================================

export async function deleteGalleryAlbum(id, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.gallery_albums
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!existingResult.rowCount) {
      throw createError('Album tidak ditemukan.', 404)
    }

    const album = existingResult.rows[0]

    // Remove cover reference before removing photo associations.
    await client.query(
      `
        UPDATE public.gallery_albums
        SET cover_photo_id = NULL
        WHERE id = $1
      `,
      [id],
    )

    // Remove album photo associations only.
    // Media Library assets remain untouched.
    await client.query(
      `
        DELETE FROM public.gallery_photos
        WHERE album_id = $1
      `,
      [id],
    )

    const deleteResult = await client.query(
      `
        DELETE FROM public.gallery_albums
        WHERE id = $1
        RETURNING *
      `,
      [id],
    )

    const deletedAlbum = deleteResult.rows[0]

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_ALBUM_DELETED',
      entityId: album.id,
      description: `Admin menghapus album "${album.title}".`,
      metadata: {
        title: album.title,
        slug: album.slug,
        status: album.status,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return deletedAlbum
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// ADD PHOTOS TO ALBUM
// ==================================================

export async function addGalleryPhotos(id, mediaIds, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const albumResult = await client.query(
      `
        SELECT id, title, cover_photo_id
        FROM public.gallery_albums
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!albumResult.rowCount) {
      throw createError('Album tidak ditemukan.', 404)
    }

    const album = albumResult.rows[0]

    const mediaResult = await client.query(
      `
        SELECT
          id,
          file_name,
          resource_type,
          status
        FROM public.media
        WHERE id = ANY($1::uuid[])
        ORDER BY id
        FOR SHARE
      `,
      [mediaIds],
    )

    if (mediaResult.rowCount !== mediaIds.length) {
      throw createError(
        'Satu atau lebih media tidak ditemukan.',
        404,
      )
    }

    const invalidMedia = mediaResult.rows.filter(
      (media) =>
        media.resource_type !== 'IMAGE' ||
        media.status !== 'ACTIVE',
    )

    if (invalidMedia.length > 0) {
      throw createError(
        'Hanya media IMAGE dengan status ACTIVE yang dapat ditambahkan.',
        409,
      )
    }

    const duplicateResult = await client.query(
      `
        SELECT media_id
        FROM public.gallery_photos
        WHERE album_id = $1
          AND media_id = ANY($2::uuid[])
      `,
      [id, mediaIds],
    )

    if (duplicateResult.rowCount > 0) {
      throw createError(
        'Satu atau lebih foto sudah ada di album ini.',
        409,
      )
    }

    const orderResult = await client.query(
      `
        SELECT COALESCE(MAX(sort_order), -1) AS max_order
        FROM public.gallery_photos
        WHERE album_id = $1
      `,
      [id],
    )

    let nextOrder = Number(orderResult.rows[0].max_order) + 1

    const insertedPhotos = []

    for (const mediaId of mediaIds) {
      const result = await client.query(
        `
          INSERT INTO public.gallery_photos (
            album_id,
            media_id,
            sort_order
          )
          VALUES ($1, $2, $3)
          RETURNING *
        `,
        [id, mediaId, nextOrder],
      )

      insertedPhotos.push(result.rows[0])
      nextOrder += 1
    }

    if (!album.cover_photo_id && insertedPhotos.length > 0) {
      await client.query(
        `
          UPDATE public.gallery_albums
          SET cover_photo_id = $1,
              updated_at = NOW()
          WHERE id = $2
        `,
        [insertedPhotos[0].id, id],
      )
    }

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_PHOTOS_ADDED',
      entityId: id,
      description: `Admin menambahkan ${insertedPhotos.length} foto ke album "${album.title}".`,
      metadata: {
        album_title: album.title,
        photo_count: insertedPhotos.length,
        media_ids: mediaIds,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return insertedPhotos
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// REMOVE PHOTOS FROM ALBUM
// ==================================================

export async function removeGalleryPhotos(id, photoIds, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const albumResult = await client.query(
      `
        SELECT id, title
        FROM public.gallery_albums
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!albumResult.rowCount) {
      throw createError('Album tidak ditemukan.', 404)
    }

    const album = albumResult.rows[0]

    const photosResult = await client.query(
      `
        SELECT id, media_id
        FROM public.gallery_photos
        WHERE album_id = $1
          AND id = ANY($2::uuid[])
        FOR UPDATE
      `,
      [id, photoIds],
    )

    if (photosResult.rowCount !== photoIds.length) {
      throw createError(
        'Satu atau lebih foto tidak ditemukan di album ini.',
        404,
      )
    }

    const removesCurrentCover = album.cover_photo_id &&
      photoIds.includes(album.cover_photo_id)

    await client.query(
      `
        DELETE FROM public.gallery_photos
        WHERE album_id = $1
          AND id = ANY($2::uuid[])
      `,
      [id, photoIds],
    )

    if (removesCurrentCover) {
      const nextCoverResult = await client.query(
        `
          SELECT photo.id
          FROM public.gallery_photos AS photo
          JOIN public.media AS media
            ON media.id = photo.media_id
          WHERE photo.album_id = $1
            AND media.status = 'ACTIVE'
            AND media.resource_type = 'IMAGE'
          ORDER BY photo.sort_order ASC, photo.created_at ASC, photo.id ASC
          LIMIT 1
        `,
        [id],
      )

      await client.query(
        `
          UPDATE public.gallery_albums
          SET cover_photo_id = $1,
              updated_at = NOW()
          WHERE id = $2
        `,
        [nextCoverResult.rows[0]?.id || null, id],
      )
    }

    await client.query(
      `
        DELETE FROM public.gallery_photos
        WHERE album_id = $1
          AND id = ANY($2::uuid[])
      `,
      [id, photoIds],
    )

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_PHOTOS_REMOVED',
      entityId: id,
      description: `Admin menghapus ${photoIds.length} foto dari album "${album.title}".`,
      metadata: {
        album_title: album.title,
        photo_count: photoIds.length,
        photo_ids: photoIds,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return {
      album_id: id,
      removed_count: photoIds.length,
    }
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// REORDER PHOTOS
// ==================================================

export async function reorderGalleryPhotos(id, photoIds, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const albumResult = await client.query(
      `
        SELECT id, title
        FROM public.gallery_albums
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!albumResult.rowCount) {
      throw createError('Album tidak ditemukan.', 404)
    }

    const album = albumResult.rows[0]

    const existingResult = await client.query(
      `
        SELECT id
        FROM public.gallery_photos
        WHERE album_id = $1
          AND id = ANY($2::uuid[])
        FOR UPDATE
      `,
      [id, photoIds],
    )

    if (existingResult.rowCount !== photoIds.length) {
      throw createError(
        'Satu atau lebih foto tidak ditemukan di album ini.',
        404,
      )
    }

    for (let index = 0; index < photoIds.length; index += 1) {
      await client.query(
        `
          UPDATE public.gallery_photos
          SET sort_order = $1
          WHERE album_id = $2
            AND id = $3
        `,
        [index, id, photoIds[index]],
      )
    }

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_PHOTOS_REORDERED',
      entityId: id,
      description: `Admin mengubah urutan foto album "${album.title}".`,
      metadata: {
        album_title: album.title,
        photo_ids: photoIds,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return {
      album_id: id,
      ordered_photo_ids: photoIds,
    }
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// SET ALBUM COVER
// ==================================================

export async function setGalleryCover(id, photoId, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const albumResult = await client.query(
      `
        SELECT id, title
        FROM public.gallery_albums
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!albumResult.rowCount) {
      throw createError('Album tidak ditemukan.', 404)
    }

    const album = albumResult.rows[0]

    const photoResult = await client.query(
      `
        SELECT id, media_id
        FROM public.gallery_photos
        WHERE id = $1
          AND album_id = $2
        FOR UPDATE
      `,
      [photoId, id],
    )

    if (!photoResult.rowCount) {
      throw createError(
        'Foto tidak ditemukan di album ini.',
        404,
      )
    }

    await client.query(
      `
        UPDATE public.gallery_albums
        SET
          cover_photo_id = $1,
          updated_at = NOW()
        WHERE id = $2
      `,
      [photoId, id],
    )

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_COVER_UPDATED',
      entityId: id,
      description: `Admin mengubah cover album "${album.title}".`,
      metadata: {
        album_title: album.title,
        cover_photo_id: photoId,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return {
      album_id: id,
      cover_photo_id: photoId,
    }
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// UPDATE PHOTO METADATA
// ==================================================

export async function updateGalleryPhoto(id, body, adminId, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const photoResult = await client.query(
      `
        SELECT
          photo.*,
          album.title AS album_title
        FROM public.gallery_photos AS photo
        JOIN public.gallery_albums AS album
          ON album.id = photo.album_id
        WHERE photo.id = $1
        FOR UPDATE OF photo
      `,
      [id],
    )

    if (!photoResult.rowCount) {
      throw createError('Foto gallery tidak ditemukan.', 404)
    }

    const photo = photoResult.rows[0]

    const caption =
      body.caption !== undefined
        ? normalizeNullableString(body.caption)
        : photo.caption

    const altText =
      body.alt_text !== undefined
        ? normalizeNullableString(body.alt_text)
        : photo.alt_text

    const sortOrder =
      body.sort_order !== undefined
        ? body.sort_order
        : photo.sort_order

    const updateResult = await client.query(
      `
        UPDATE public.gallery_photos
        SET
          caption = $1,
          alt_text = $2,
          sort_order = $3
        WHERE id = $4
        RETURNING *
      `,
      [caption, altText, sortOrder, id],
    )

    const updatedPhoto = updateResult.rows[0]

    await writeActivityLog(client, {
      adminId,
      action: 'GALLERY_PHOTO_UPDATED',
      entityId: photo.album_id,
      description: `Admin memperbarui metadata foto album "${photo.album_title}".`,
      metadata: {
        photo_id: id,
        album_title: photo.album_title,
        caption,
        alt_text: altText,
        sort_order: sortOrder,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return updatedPhoto
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}
