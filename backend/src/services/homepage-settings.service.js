import pool from '../config/database.js'

const createError = (message, statusCode = 400) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

const SECTION_KEYS = [
  'hero',
  'annualTheme',
  'serviceSchedule',
  'dailyDevotional',
  'featuredSermon',
  'gallery',
  'announcements',
  'aboutChurch',
  'contactLocation',
]

const DEFAULT_SECTION_VISIBILITY = Object.fromEntries(
  SECTION_KEYS.map((key) => [key, true]),
)

const normalizeSectionVisibility = (value) => ({
  ...DEFAULT_SECTION_VISIBILITY,
  ...(value || {}),
})

const getSettingsQuery = `
  SELECT
    hs.singleton_key,
    hs.section_visibility,
    hs.hero_title,
    hs.hero_description,
    hs.hero_background_media_id,
    hs.hero_cta_text,
    hs.hero_cta_url,
    hs.featured_announcement_id,
    hs.created_at,
    hs.updated_at,
    m.asset_url AS hero_background_image_url,
    m.id AS hero_background_image_id,
    a.id AS featured_announcement_record_id,
    a.title AS featured_announcement_title,
    a.slug AS featured_announcement_slug,
    a.content AS featured_announcement_excerpt,
    a.image_media_id AS featured_announcement_image_media_id
  FROM public.homepage_settings hs
  LEFT JOIN public.media m
    ON m.id = hs.hero_background_media_id
    AND m.resource_type = 'IMAGE'
    AND m.status = 'ACTIVE'
  LEFT JOIN public.announcements a
    ON a.id = hs.featured_announcement_id
  WHERE hs.singleton_key = 1
`

const getSettings = async (client = pool) => {
  const result = await client.query(getSettingsQuery)

  if (result.rows.length === 0) {
    throw createError(
      'Homepage Settings tidak ditemukan.',
      404,
    )
  }

  return result.rows[0]
}

const mapPublicSettings = (row) => ({
  sectionVisibility: normalizeSectionVisibility(
    row.section_visibility,
  ),
  hero: {
    title: row.hero_title,
    description: row.hero_description,
    backgroundImage: row.hero_background_image_url,
    cta: {
      text: row.hero_cta_text,
      url: row.hero_cta_url,
    },
  },
  featuredAnnouncement:
    row.featured_announcement_record_id &&
    row.featured_announcement_title
      ? {
          id: row.featured_announcement_record_id,
          title: row.featured_announcement_title,
          slug: row.featured_announcement_slug,
          excerpt: row.featured_announcement_excerpt,
          imageMediaId:
            row.featured_announcement_image_media_id,
        }
      : null,
  updatedAt: row.updated_at,
})

const mapAdminSettings = (row) => {
  const publicSettings = mapPublicSettings(row)

  return {
    ...publicSettings,
    hero: {
      ...publicSettings.hero,
      backgroundImageMediaId:
        row.hero_background_image_id,
    },
    featuredAnnouncementId:
      row.featured_announcement_id,
    createdAt: row.created_at,
  }
}

export const getPublicHomepageSettings = async () => {
  const row = await getSettings()

  if (
    row.featured_announcement_record_id &&
    row.featured_announcement_title
  ) {
    const announcementResult = await pool.query(
      `
        SELECT id, title, slug, content, image_media_id
        FROM public.announcements
        WHERE id = $1
          AND status = 'PUBLISHED'
          AND published_at IS NOT NULL
      `,
      [row.featured_announcement_record_id],
    )

    row.featured_announcement_record_id =
      announcementResult.rows[0]?.id ?? null

    if (announcementResult.rows.length === 0) {
      row.featured_announcement_title = null
    } else {
      row.featured_announcement_title =
        announcementResult.rows[0].title
      row.featured_announcement_slug =
        announcementResult.rows[0].slug
      row.featured_announcement_excerpt =
        announcementResult.rows[0].content
      row.featured_announcement_image_media_id =
        announcementResult.rows[0].image_media_id
    }
  }

  return mapPublicSettings(row)
}

export const getAdminHomepageSettings = async () => {
  const row = await getSettings()
  return mapAdminSettings(row)
}

const validateHeroMedia = async (client, mediaId) => {
  if (mediaId === null) {
    return
  }

  const result = await client.query(
    `
      SELECT id
      FROM public.media
      WHERE id = $1
        AND resource_type = 'IMAGE'
        AND status = 'ACTIVE'
    `,
    [mediaId],
  )

  if (result.rows.length === 0) {
    throw createError(
      'Hero background harus menggunakan media IMAGE yang aktif.',
      422,
    )
  }
}

const validateFeaturedAnnouncement = async (
  client,
  announcementId,
) => {
  if (announcementId === null) {
    return
  }

  const result = await client.query(
    `
      SELECT id
      FROM public.announcements
      WHERE id = $1
        AND status = 'PUBLISHED'
        AND published_at IS NOT NULL
    `,
    [announcementId],
  )

  if (result.rows.length === 0) {
    throw createError(
      'Featured announcement harus merupakan pengumuman PUBLISHED yang aktif.',
      422,
    )
  }
}

async function rollbackSafely(client) {
  try {
    await client.query('ROLLBACK')
  } catch {
    // Preserve the original error if rollback itself fails.
  }
}

export const updateHomepageSettings = async (
  payload,
  adminId,
  requestMeta = {},
) => {
  const client = await pool.connect()
  let transactionStarted = false

  try {
    await client.query('BEGIN')
    transactionStarted = true

    const currentResult = await client.query(
      `
        SELECT *
        FROM public.homepage_settings
        WHERE singleton_key = 1
        FOR UPDATE
      `,
    )

    if (currentResult.rows.length === 0) {
      throw createError(
        'Homepage Settings tidak ditemukan.',
        404,
      )
    }

    const current = currentResult.rows[0]

    let sectionVisibility = current.section_visibility

    if (payload.sectionVisibility) {
      sectionVisibility = {
        ...normalizeSectionVisibility(
          current.section_visibility,
        ),
        ...payload.sectionVisibility,
      }
    }

    let heroTitle = current.hero_title
    let heroDescription = current.hero_description
    let heroBackgroundMediaId =
      current.hero_background_media_id
    let heroCtaText = current.hero_cta_text
    let heroCtaUrl = current.hero_cta_url

    if (payload.hero) {
      if (payload.hero.title !== undefined) {
        heroTitle = payload.hero.title
      }

      if (payload.hero.description !== undefined) {
        heroDescription = payload.hero.description
      }

      if (
        payload.hero.backgroundImageMediaId !== undefined
      ) {
        heroBackgroundMediaId =
          payload.hero.backgroundImageMediaId
      }

      if (payload.hero.cta) {
        if (payload.hero.cta.text !== undefined) {
          heroCtaText = payload.hero.cta.text
        }

        if (payload.hero.cta.url !== undefined) {
          heroCtaUrl = payload.hero.cta.url
        }
      }
    }

    let featuredAnnouncementId =
      current.featured_announcement_id

    if (payload.featuredAnnouncementId !== undefined) {
      featuredAnnouncementId =
        payload.featuredAnnouncementId
    }

    await validateHeroMedia(
      client,
      heroBackgroundMediaId,
    )

    await validateFeaturedAnnouncement(
      client,
      featuredAnnouncementId,
    )

    await client.query(
      `
        UPDATE public.homepage_settings
        SET
          section_visibility = $1,
          hero_title = $2,
          hero_description = $3,
          hero_background_media_id = $4,
          hero_cta_text = $5,
          hero_cta_url = $6,
          featured_announcement_id = $7,
          updated_at = NOW()
        WHERE singleton_key = 1
      `,
      [
        JSON.stringify(sectionVisibility),
        heroTitle,
        heroDescription,
        heroBackgroundMediaId,
        heroCtaText,
        heroCtaUrl,
        featuredAnnouncementId,
      ],
    )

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
          $1,
          'UPDATE',
          'HOMEPAGE_SETTINGS',
          'homepage_settings',
          NULL,
          'Homepage Settings diperbarui.',
          $2,
          $3,
          $4
        )
      `,
      [
        adminId,
        JSON.stringify({
          updatedFields: Object.keys(payload),
        }),
        requestMeta.ipAddress ?? null,
        requestMeta.userAgent ?? null,
      ],
    )

    await client.query('COMMIT')
    transactionStarted = false

    const updated = await getSettings(pool)

    return mapAdminSettings(updated)
  } catch (error) {
    if (transactionStarted) {
      await rollbackSafely(client)
      transactionStarted = false
    }

    throw error
  } finally {
    client.release()
  }
}
