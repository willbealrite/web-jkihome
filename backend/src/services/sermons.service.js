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
      .replace(/^-+|-+$/g, '') || 'sermon'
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

// ==================================================
// ACTIVITY LOG
// ==================================================

async function writeActivityLog(
  client,
  {
    adminId,
    action,
    entityId,
    description,
    metadata = {},
    ipAddress,
    userAgent,
  },
) {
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
        $1, $2, 'SERMONS', 'sermon',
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
// YOUTUBE METADATA
// ==================================================

export async function getYouTubeMetadata(videoId) {
  const videoUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`

  let response

  try {
    response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    })
  } catch {
    throw createError(
      'Tidak dapat menghubungi YouTube. Periksa koneksi lalu coba kembali.',
      502,
    )
  }

  if (!response.ok) {
    throw createError(
      'Metadata video tidak tersedia. Pastikan video YouTube bersifat publik atau dapat diakses.',
      422,
    )
  }

  let metadata

  try {
    metadata = await response.json()
  } catch {
    throw createError('Respons metadata YouTube tidak valid.', 502)
  }

  if (
    typeof metadata.title !== 'string' ||
    !metadata.title.trim() ||
    typeof metadata.thumbnail_url !== 'string' ||
    !metadata.thumbnail_url.startsWith('https://')
  ) {
    throw createError('YouTube tidak mengembalikan judul atau thumbnail yang valid.', 422)
  }

  const title = metadata.title.trim()

  if (title.length > 200) {
    throw createError('Judul video YouTube melebihi batas 200 karakter.', 422)
  }

  return {
    title,
    thumbnail_url: metadata.thumbnail_url,
    youtube_video_id: videoId,
  }
}

// ==================================================
// PUBLIC SERMONS
// GET /api/v1/sermons
// ==================================================

export async function getPublicSermons() {
  const result = await pool.query(
    `
      SELECT
        id,
        title,
        slug,
        description,
        bible_verse,
        youtube_video_id,
        preached_at,
        published_at,
        created_at
      FROM public.sermons
      WHERE status = 'PUBLISHED'
        AND published_at IS NOT NULL
      ORDER BY preached_at DESC, created_at DESC, id DESC
    `,
  )

  return result.rows
}

// ==================================================
// PUBLIC SERMON DETAIL
// GET /api/v1/sermons/:slug
// ==================================================

export async function getPublicSermonBySlug(slug) {
  const result = await pool.query(
    `
      SELECT
        id,
        title,
        slug,
        description,
        bible_verse,
        youtube_video_id,
        preached_at,
        published_at,
        created_at
      FROM public.sermons
      WHERE slug = $1
        AND status = 'PUBLISHED'
        AND published_at IS NOT NULL
      LIMIT 1
    `,
    [slug],
  )

  if (result.rowCount === 0) {
    throw createError('Sermon tidak ditemukan.', 404)
  }

  return result.rows[0]
}

// ==================================================
// ADMIN SERMONS
// GET /api/v1/admin/sermons
// ==================================================

export async function getAdminSermons() {
  const result = await pool.query(
    `
      SELECT
        id,
        title,
        slug,
        youtube_video_id,
        preached_at,
        status,
        published_at,
        created_at,
        updated_at
      FROM public.sermons
      ORDER BY preached_at DESC, created_at DESC, id DESC
    `,
  )

  return result.rows
}

// ==================================================
// CREATE SERMON
// POST /api/v1/admin/sermons
// ==================================================

export async function createSermon(body, req) {
  const youtubeVideoId = req.youtubeVideoId
  const preachedAt = body.preached_at

  // Always obtain the authoritative title from YouTube.
  const metadata = await getYouTubeMetadata(youtubeVideoId)
  const title = metadata.title

  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const baseSlug = slugify(title)
    let createdSermon = null

    for (let attempt = 1; attempt <= 100; attempt += 1) {
      const slug = buildSlug(
        baseSlug,
        attempt === 1 ? '' : String(attempt),
      )

      await client.query('SAVEPOINT sermon_insert_attempt')

      try {
        const result = await client.query(
          `
            INSERT INTO public.sermons (
              title,
              slug,
              youtube_video_id,
              preached_at,
              status,
              published_at
            )
            VALUES (
              $1, $2, $3, $4,
              'PUBLISHED', NOW()
            )
            RETURNING *
          `,
          [
            title,
            slug,
            youtubeVideoId,
            preachedAt,
          ],
        )

        createdSermon = result.rows[0]

        await client.query(
          'RELEASE SAVEPOINT sermon_insert_attempt',
        )

        break
      } catch (error) {
        await client.query(
          'ROLLBACK TO SAVEPOINT sermon_insert_attempt',
        )

        await client.query(
          'RELEASE SAVEPOINT sermon_insert_attempt',
        )

        if (
          error.code === '23505' &&
          error.constraint === 'sermons_slug_key'
        ) {
          continue
        }

        throw error
      }
    }

    if (!createdSermon) {
      throw createError(
        'Gagal menghasilkan slug unik untuk sermon.',
        409,
      )
    }

    await writeActivityLog(client, {
      adminId: req.admin.id,
      action: 'SERMON_CREATED',
      entityId: createdSermon.id,
      description: `Admin menambahkan sermon "${title}".`,
      metadata: {
        title,
        slug: createdSermon.slug,
        youtube_video_id: youtubeVideoId,
        preached_at: preachedAt,
        status: 'PUBLISHED',
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return createdSermon
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}

// ==================================================
// DELETE SERMON
// DELETE /api/v1/admin/sermons/:id
// ==================================================

export async function deleteSermon(id, req) {
  const client = await pool.connect()
  let releaseError = null

  try {
    await client.query('BEGIN')

    const existingResult = await client.query(
      `
        SELECT *
        FROM public.sermons
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    )

    if (existingResult.rowCount === 0) {
      throw createError(
        'Sermon tidak ditemukan.',
        404,
      )
    }

    const sermon = existingResult.rows[0]

    await client.query(
      `
        DELETE FROM public.sermon_speakers
        WHERE sermon_id = $1
      `,
      [id],
    )

    const deleteResult = await client.query(
      `
        DELETE FROM public.sermons
        WHERE id = $1
        RETURNING *
      `,
      [id],
    )

    const deletedSermon = deleteResult.rows[0]

    await writeActivityLog(client, {
      adminId: req.admin.id,
      action: 'SERMON_DELETED',
      entityId: sermon.id,
      description: `Admin menghapus sermon "${sermon.title}".`,
      metadata: {
        title: sermon.title,
        slug: sermon.slug,
        youtube_video_id: sermon.youtube_video_id,
        preached_at: sermon.preached_at,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent') || null,
    })

    await client.query('COMMIT')

    return deletedSermon
  } catch (error) {
    releaseError = await safeRollback(client)
    throw error
  } finally {
    client.release(releaseError || undefined)
  }
}
