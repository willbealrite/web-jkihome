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
      .replace(/^-+|-+$/g, '') || 'announcement'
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
        $1, $2, 'ANNOUNCEMENTS', 'announcement',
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
// CATEGORIES
// ==================================================

export async function getAdminAnnouncementCategories() {
  const result = await pool.query(
    `
      SELECT
        id,
        name,
        slug,
        is_system,
        created_at,
        updated_at
      FROM public.announcement_categories
      ORDER BY name ASC, id ASC
    `,
  )

  return result.rows
}

// ==================================================
// PUBLIC ANNOUNCEMENTS
// ==================================================

export async function getPublicAnnouncements() {
  const result = await pool.query(
    `
      SELECT
        announcement.id,
        announcement.title,
        announcement.slug,
        announcement.content,
        announcement.event_date,
        announcement.published_at,
        announcement.created_at,
        category.id AS category_id,
        category.name AS category_name,
        category.slug AS category_slug,
        media.id AS image_media_id,
        media.asset_url AS image_url,
        media.file_name AS image_file_name,
        media.alt_text AS image_alt_text
      FROM public.announcements AS announcement
      JOIN public.announcement_categories AS category
        ON category.id = announcement.category_id
      LEFT JOIN public.media AS media
        ON media.id = announcement.image_media_id
        AND media.status = 'ACTIVE'
        AND media.resource_type = 'IMAGE'
      WHERE announcement.status = 'PUBLISHED'
        AND announcement.published_at IS NOT NULL
      ORDER BY
        announcement.published_at DESC,
        announcement.created_at DESC,
        announcement.id DESC
    `,
  )

  return result.rows
}

// ==================================================
// PUBLIC ANNOUNCEMENT DETAIL
// ==================================================

export async function getPublicAnnouncementBySlug(slug) {
  const result = await pool.query(
    `
      SELECT
        announcement.id,
        announcement.title,
        announcement.slug,
        announcement.content,
        announcement.event_date,
        announcement.published_at,
        announcement.created_at,
        announcement.updated_at,
        category.id AS category_id,
        category.name AS category_name,
        category.slug AS category_slug,
        media.id AS image_media_id,
        media.asset_url AS image_url,
        media.file_name AS image_file_name,
        media.alt_text AS image_alt_text
      FROM public.announcements AS announcement
      JOIN public.announcement_categories AS category
        ON category.id = announcement.category_id
      LEFT JOIN public.media AS media
        ON media.id = announcement.image_media_id
        AND media.status = 'ACTIVE'
        AND media.resource_type = 'IMAGE'
      WHERE announcement.slug = $1
        AND announcement.status = 'PUBLISHED'
        AND announcement.published_at IS NOT NULL
    `,
    [slug],
  )

  if (!result.rowCount) {
    throw createError('Announcement tidak ditemukan.', 404)
  }

  return result.rows[0]
}

// ==================================================
// ADMIN ANNOUNCEMENTS
// ==================================================

export async function getAdminAnnouncements() {
  const result = await pool.query(
    `
      SELECT
        announcement.id,
        announcement.title,
        announcement.slug,
        announcement.content,
        announcement.event_date,
        announcement.status,
        announcement.scheduled_at,
        announcement.published_at,
        announcement.image_media_id,
        announcement.created_at,
        announcement.updated_at,
        category.name AS category_name,
        category.slug AS category_slug,
        media.asset_url AS image_url
      FROM public.announcements AS announcement
      JOIN public.announcement_categories AS category
        ON category.id = announcement.category_id
      LEFT JOIN public.media AS media
        ON media.id = announcement.image_media_id
      ORDER BY
        announcement.created_at DESC,
        announcement.id DESC
    `,
  )

  return result.rows
}

// ==================================================
// ADMIN ANNOUNCEMENT DETAIL
// ==================================================

export async function getAdminAnnouncementById(id) {
  const result = await pool.query(
    `
      SELECT
        announcement.*,
        category.name AS category_name,
        category.slug AS category_slug,
        media.asset_url AS image_url,
        media.file_name AS image_file_name,
        media.status AS image_status,
        media.resource_type AS image_resource_type
      FROM public.announcements AS announcement
      JOIN public.announcement_categories AS category
        ON category.id = announcement.category_id
      LEFT JOIN public.media AS media
        ON media.id = announcement.image_media_id
      WHERE announcement.id = $1
    `,
    [id],
  )

  if (!result.rowCount) {
    throw createError('Announcement tidak ditemukan.', 404)
  }

  return result.rows[0]
}

// ==================================================
// CREATE ANNOUNCEMENT
// ==================================================

export async function createAnnouncement(body, req) {
  const title = body.title.trim()
  const categoryId = body.category_id
  const content = body.content.trim()
  const imageMediaId = body.image_media_id ?? null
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
        FROM public.announcement_categories
        WHERE id = $1
      `,
      [categoryId],
    )

    if (!categoryResult.rowCount) {
      throw createError('Kategori announcement tidak ditemukan.', 404)
    }

    if (imageMediaId) {
      const mediaResult = await client.query(
        `
          SELECT id
          FROM public.media
          WHERE id = $1
            AND resource_type = 'IMAGE'
            AND status = 'ACTIVE'
        `,
        [imageMediaId],
      )

      if (!mediaResult.rowCount) {
        throw createError(
          'Media gambar tidak ditemukan atau tidak aktif.',
          422,
        )
      }
    }

    const publishedAt =
      status === 'PUBLISHED' ? new Date() : null

    const baseSlug = slugify(title)
    let createdAnnouncement = null

    for (let attempt = 1; attempt <= 100; attempt += 1) {
      const slug = buildSlug(
        baseSlug,
        attempt === 1 ? '' : String(attempt),
      )

      await client.query(
        'SAVEPOINT announcement_insert_attempt',
      )

      try {
        const result = await client.query(
          `
            INSERT INTO public.announcements (
              category_id,
              title,
              slug,
              content,
              image_media_id,
              event_date,
              status,
              scheduled_at,
              published_at
            )
            VALUES (
              $1, $2, $3, $4, $5,
              $6, $7, $8, $9
            )
            RETURNING *
          `,
          [
            categoryId,
            title,
            slug,
            content,
            imageMediaId,
            eventDate,
            status,
            scheduledAt,
            publishedAt,
          ],
        )

        createdAnnouncement = result.rows[0]

        await client.query(
          'RELEASE SAVEPOINT announcement_insert_attempt',
        )

        break
      } catch (error) {
        await client.query(
          'ROLLBACK TO SAVEPOINT announcement_insert_attempt',
        )

        await client.query(
          'RELEASE SAVEPOINT announcement_insert_attempt',
        )

        if (
          error.code === '23505' &&
          error.constraint === 'announcements_slug_key'
        ) {
          continue
        }

        throw error
      }
    }

    if (!createdAnnouncement) {
      throw createError(
        'Gagal menghasilkan slug unik untuk announcement.',
        409,
      )
    }

    await writeActivityLog(client, {
      adminId: req.admin.id,
      action: 'ANNOUNCEMENT_CREATED',
      entityId: createdAnnouncement.id,
      description: `Admin membuat announcement "${title}".`,
      metadata: {
        title,
        slug: createdAnnouncement.slug,
        category_id: categoryId,
        image_media_id: imageMediaId,
        event_date: eventDate,
        status,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return createdAnnouncement
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// UPDATE ANNOUNCEMENT
// ==================================================

export async function updateAnnouncement(id, body, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.announcements
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!existingResult.rowCount) {
      throw createError('Announcement tidak ditemukan.', 404)
    }

    const existing = existingResult.rows[0]

    const title =
      body.title !== undefined
        ? body.title.trim()
        : existing.title

    const categoryId =
      body.category_id !== undefined
        ? body.category_id
        : existing.category_id

    const content =
      body.content !== undefined
        ? body.content.trim()
        : existing.content

    const imageMediaId =
      body.image_media_id !== undefined
        ? body.image_media_id
        : existing.image_media_id

    const eventDate =
      body.event_date !== undefined
        ? body.event_date
        : existing.event_date

    const status =
      body.status !== undefined
        ? body.status
        : existing.status

    const scheduledAt =
      body.scheduled_at !== undefined
        ? body.scheduled_at
        : existing.scheduled_at

    const categoryResult = await client.query(
      `
        SELECT id, name
        FROM public.announcement_categories
        WHERE id = $1
      `,
      [categoryId],
    )

    if (!categoryResult.rowCount) {
      throw createError('Kategori announcement tidak ditemukan.', 404)
    }

    if (imageMediaId) {
      const mediaResult = await client.query(
        `
          SELECT id
          FROM public.media
          WHERE id = $1
            AND resource_type = 'IMAGE'
            AND status = 'ACTIVE'
        `,
        [imageMediaId],
      )

      if (!mediaResult.rowCount) {
        throw createError(
          'Media gambar tidak ditemukan atau tidak aktif.',
          422,
        )
      }
    }

    let publishedAt = existing.published_at

    if (status === 'PUBLISHED' && !publishedAt) {
      publishedAt = new Date()
    } else if (status !== 'PUBLISHED') {
      publishedAt = null
    }

    let slug = existing.slug

    if (title !== existing.title) {
      const baseSlug = slugify(title)
      let uniqueSlug = null

      for (let attempt = 1; attempt <= 100; attempt += 1) {
        const candidate = buildSlug(
          baseSlug,
          attempt === 1 ? '' : String(attempt),
        )

        const slugResult = await client.query(
          `
            SELECT id
            FROM public.announcements
            WHERE slug = $1
              AND id <> $2
          `,
          [candidate, id],
        )

        if (!slugResult.rowCount) {
          uniqueSlug = candidate
          break
        }
      }

      if (!uniqueSlug) {
        throw createError(
          'Gagal menghasilkan slug unik untuk announcement.',
          409,
        )
      }

      slug = uniqueSlug
    }

    const updateResult = await client.query(
      `
        UPDATE public.announcements
        SET
          category_id = $1,
          title = $2,
          slug = $3,
          content = $4,
          image_media_id = $5,
          event_date = $6,
          status = $7,
          scheduled_at = $8,
          published_at = $9
        WHERE id = $10
        RETURNING *
      `,
      [
        categoryId,
        title,
        slug,
        content,
        imageMediaId,
        eventDate,
        status,
        scheduledAt,
        publishedAt,
        id,
      ],
    )

    const updatedAnnouncement = updateResult.rows[0]

    await writeActivityLog(client, {
      adminId: req.admin.id,
      action: 'ANNOUNCEMENT_UPDATED',
      entityId: id,
      description: `Admin memperbarui announcement "${title}".`,
      metadata: {
        title,
        slug,
        category_id: categoryId,
        image_media_id: imageMediaId,
        event_date: eventDate,
        status,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return updatedAnnouncement
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// DELETE ANNOUNCEMENT
// ==================================================

export async function deleteAnnouncement(id, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.announcements
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (!existingResult.rowCount) {
      throw createError('Announcement tidak ditemukan.', 404)
    }

    const announcement = existingResult.rows[0]

    await client.query(
      `
        DELETE FROM public.announcements
        WHERE id = $1
      `,
      [id],
    )

    await writeActivityLog(client, {
      adminId: req.admin.id,
      action: 'ANNOUNCEMENT_DELETED',
      entityId: id,
      description: `Admin menghapus announcement "${announcement.title}".`,
      metadata: {
        title: announcement.title,
        slug: announcement.slug,
        category_id: announcement.category_id,
        image_media_id: announcement.image_media_id,
        event_date: announcement.event_date,
        status: announcement.status,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return announcement
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}
