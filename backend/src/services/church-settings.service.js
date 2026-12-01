import pool from '../config/database.js'

const createError = (message, statusCode = 400) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

const normalizeNullableString = (value) => {
  if (value === undefined || value === null) {
    return null
  }

  const trimmed = value.trim()
  return trimmed || null
}

const getSettingsQuery = `
  SELECT
    cs.*,
    media.asset_url AS affiliation_logo_url,
    media.status AS affiliation_logo_status,
    media.resource_type AS affiliation_logo_resource_type
  FROM public.church_settings cs
  LEFT JOIN public.media media
    ON media.id = cs.affiliation_logo_media_id
    AND media.status = 'ACTIVE'
    AND media.resource_type = 'IMAGE'
  WHERE cs.singleton_key = 1
`

const getSettings = async (client = pool) => {
  const result = await client.query(getSettingsQuery)

  if (result.rows.length === 0) {
    throw createError(
      'Church Settings tidak ditemukan.',
      404,
    )
  }

  return result.rows[0]
}

const mapSettings = (row) => ({
  churchName: row.church_name,
  shortDescription: row.short_description,
  foundingYear: row.founding_year,
  history: row.history,
  vision: row.vision,
  mission: row.mission,
  coreValues: row.core_values,
  ministries: row.ministries,
  address: row.address,
  phone: row.phone,
  whatsapp: row.whatsapp,
  email: row.email,
  googleMapsUrl: row.google_maps_url,
  socialMedia: row.social_media,
  affiliation: {
    name: row.affiliation_name,
    logoUrl: row.affiliation_logo_url ?? null,
    description: row.affiliation_description,
    website: row.affiliation_website,
  },
  updatedAt: row.updated_at,
})

const mapAdminSettings = (row) => ({
  ...mapSettings(row),
  affiliation: {
    ...mapSettings(row).affiliation,
    logoMediaId: row.affiliation_logo_media_id,
  },
  createdAt: row.created_at,
})

export const getPublicChurchSettings = async () => {
  const row = await getSettings()
  return mapSettings(row)
}

export const getAdminChurchSettings = async () => {
  const row = await getSettings()
  return mapAdminSettings(row)
}

const validateAffiliationLogo = async (
  client,
  mediaId,
) => {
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
      'Affiliation logo harus menggunakan media IMAGE yang aktif.',
      422,
    )
  }
}

const safeRollback = async (client) => {
  try {
    await client.query('ROLLBACK')
  } catch {
    // Preserve the original error.
  }
}

export const updateChurchSettings = async (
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
        FROM public.church_settings
        WHERE singleton_key = 1
        FOR UPDATE
      `,
    )

    if (currentResult.rows.length === 0) {
      throw createError(
        'Church Settings tidak ditemukan.',
        404,
      )
    }

    const current = currentResult.rows[0]

    const churchName =
      payload.churchName !== undefined
        ? payload.churchName.trim()
        : current.church_name

    const shortDescription =
      payload.shortDescription !== undefined
        ? normalizeNullableString(payload.shortDescription)
        : current.short_description

    const foundingYear =
      payload.foundingYear !== undefined
        ? payload.foundingYear
        : current.founding_year

    const history =
      payload.history !== undefined
        ? normalizeNullableString(payload.history)
        : current.history

    const vision =
      payload.vision !== undefined
        ? normalizeNullableString(payload.vision)
        : current.vision

    const mission =
      payload.mission !== undefined
        ? normalizeNullableString(payload.mission)
        : current.mission

    const coreValues =
      payload.coreValues !== undefined
        ? payload.coreValues
        : current.core_values

    const ministries =
      payload.ministries !== undefined
        ? payload.ministries
        : current.ministries

    const address =
      payload.address !== undefined
        ? normalizeNullableString(payload.address)
        : current.address

    const phone =
      payload.phone !== undefined
        ? normalizeNullableString(payload.phone)
        : current.phone

    const whatsapp =
      payload.whatsapp !== undefined
        ? normalizeNullableString(payload.whatsapp)
        : current.whatsapp

    const email =
      payload.email !== undefined
        ? normalizeNullableString(payload.email)
        : current.email

    const googleMapsUrl =
      payload.googleMapsUrl !== undefined
        ? normalizeNullableString(payload.googleMapsUrl)
        : current.google_maps_url

    const socialMedia =
      payload.socialMedia !== undefined
        ? payload.socialMedia
        : current.social_media

    const affiliationName =
      payload.affiliationName !== undefined
        ? normalizeNullableString(payload.affiliationName)
        : current.affiliation_name

    const affiliationLogoMediaId =
      payload.affiliationLogoMediaId !== undefined
        ? payload.affiliationLogoMediaId
        : current.affiliation_logo_media_id

    const affiliationDescription =
      payload.affiliationDescription !== undefined
        ? normalizeNullableString(payload.affiliationDescription)
        : current.affiliation_description

    const affiliationWebsite =
      payload.affiliationWebsite !== undefined
        ? normalizeNullableString(payload.affiliationWebsite)
        : current.affiliation_website

    await validateAffiliationLogo(
      client,
      affiliationLogoMediaId,
    )

    await client.query(
      `
        UPDATE public.church_settings
        SET
          church_name = $1,
          short_description = $2,
          founding_year = $3,
          history = $4,
          vision = $5,
          mission = $6,
          core_values = $7,
          ministries = $8,
          address = $9,
          phone = $10,
          whatsapp = $11,
          email = $12,
          google_maps_url = $13,
          social_media = $14,
          affiliation_name = $15,
          affiliation_logo_media_id = $16,
          affiliation_description = $17,
          affiliation_website = $18
        WHERE singleton_key = 1
      `,
      [
        churchName,
        shortDescription,
        foundingYear,
        history,
        vision,
        mission,
        coreValues === null
          ? null
          : JSON.stringify(coreValues),
        ministries === null
          ? null
          : JSON.stringify(ministries),
        address,
        phone,
        whatsapp,
        email,
        googleMapsUrl,
        JSON.stringify(socialMedia),
        affiliationName,
        affiliationLogoMediaId,
        affiliationDescription,
        affiliationWebsite,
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
          'CHURCH_SETTINGS',
          'church_settings',
          NULL,
          'Church Settings diperbarui.',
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
      await safeRollback(client)
      transactionStarted = false
    }

    throw error
  } finally {
    client.release()
  }
}
