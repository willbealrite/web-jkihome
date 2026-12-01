const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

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

const ALLOWED_FIELDS = [
  'sectionVisibility',
  'hero',
  'featuredAnnouncementId',
]

const createValidationError = (message) => {
  const error = new Error(message)
  error.statusCode = 422
  return error
}

const isPlainObject = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value)

const rejectUnknownFields = (object, allowedFields, fieldName) => {
  const unknownFields = Object.keys(object).filter(
    (field) => !allowedFields.includes(field),
  )

  if (unknownFields.length > 0) {
    throw createValidationError(
      `Field ${fieldName} tidak diizinkan: ${unknownFields.join(', ')}`,
    )
  }
}

const validateUUID = (value, fieldName, { allowNull = false } = {}) => {
  if (value === null && allowNull) {
    return
  }

  if (typeof value !== 'string' || !UUID_REGEX.test(value)) {
    throw createValidationError(
      `${fieldName} harus berupa UUID yang valid.`,
    )
  }
}

const validateNullableString = (
  value,
  fieldName,
  maxLength,
) => {
  if (value === null) {
    return
  }

  if (typeof value !== 'string') {
    throw createValidationError(
      `${fieldName} harus berupa string atau null.`,
    )
  }

  if (value.trim().length > maxLength) {
    throw createValidationError(
      `${fieldName} maksimal ${maxLength} karakter.`,
    )
  }
}

const validateHomepageSettingsBody = (body) => {
  if (!isPlainObject(body)) {
    throw createValidationError('Body request harus berupa object.')
  }

  rejectUnknownFields(body, ALLOWED_FIELDS, 'request')

  if (Object.keys(body).length === 0) {
    throw createValidationError(
      'Minimal satu field harus dikirim untuk update Homepage Settings.',
    )
  }

  if (body.sectionVisibility !== undefined) {
    if (!isPlainObject(body.sectionVisibility)) {
      throw createValidationError(
        'sectionVisibility harus berupa object.',
      )
    }

    rejectUnknownFields(
      body.sectionVisibility,
      SECTION_KEYS,
      'sectionVisibility',
    )

    if (Object.keys(body.sectionVisibility).length === 0) {
      throw createValidationError(
        'sectionVisibility tidak boleh kosong.',
      )
    }

    for (const [key, value] of Object.entries(
      body.sectionVisibility,
    )) {
      if (typeof value !== 'boolean') {
        throw createValidationError(
          `sectionVisibility.${key} harus berupa boolean.`,
        )
      }
    }
  }

  if (body.hero !== undefined) {
    if (!isPlainObject(body.hero)) {
      throw createValidationError('hero harus berupa object.')
    }

    rejectUnknownFields(
      body.hero,
      [
        'title',
        'description',
        'backgroundImageMediaId',
        'cta',
      ],
      'hero',
    )

    if (Object.keys(body.hero).length === 0) {
      throw createValidationError('hero tidak boleh kosong.')
    }

    if (body.hero.title !== undefined) {
      validateNullableString(body.hero.title, 'hero.title', 200)

      if (
        typeof body.hero.title === 'string' &&
        !body.hero.title.trim()
      ) {
        throw createValidationError(
          'hero.title tidak boleh kosong.',
        )
      }
    }

    if (body.hero.description !== undefined) {
      validateNullableString(
        body.hero.description,
        'hero.description',
        50000,
      )
    }

    if (body.hero.backgroundImageMediaId !== undefined) {
      validateUUID(
        body.hero.backgroundImageMediaId,
        'hero.backgroundImageMediaId',
        { allowNull: true },
      )
    }

    if (body.hero.cta !== undefined) {
      if (!isPlainObject(body.hero.cta)) {
        throw createValidationError('hero.cta harus berupa object.')
      }

      rejectUnknownFields(
        body.hero.cta,
        ['text', 'url'],
        'hero.cta',
      )

      if (Object.keys(body.hero.cta).length === 0) {
        throw createValidationError(
          'hero.cta tidak boleh kosong.',
        )
      }

      if (body.hero.cta.text !== undefined) {
        validateNullableString(
          body.hero.cta.text,
          'hero.cta.text',
          100,
        )

        if (
          typeof body.hero.cta.text === 'string' &&
          !body.hero.cta.text.trim()
        ) {
          throw createValidationError(
            'hero.cta.text tidak boleh kosong.',
          )
        }
      }

      if (body.hero.cta.url !== undefined) {
        validateNullableString(
          body.hero.cta.url,
          'hero.cta.url',
          2048,
        )

        if (
          typeof body.hero.cta.url === 'string' &&
          !body.hero.cta.url.trim()
        ) {
          throw createValidationError(
            'hero.cta.url tidak boleh kosong.',
          )
        }
      }
    }
  }

  if (body.featuredAnnouncementId !== undefined) {
    validateUUID(
      body.featuredAnnouncementId,
      'featuredAnnouncementId',
      { allowNull: true },
    )
  }
}

export const validateUpdateHomepageSettings = (
  req,
  res,
  next,
) => {
  try {
    validateHomepageSettingsBody(req.body)
    next()
  } catch (error) {
    next(error)
  }
}
