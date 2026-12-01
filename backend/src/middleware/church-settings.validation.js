const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const ALLOWED_FIELDS = [
  'churchName',
  'shortDescription',
  'foundingYear',
  'history',
  'vision',
  'mission',
  'coreValues',
  'ministries',
  'address',
  'phone',
  'whatsapp',
  'email',
  'googleMapsUrl',
  'socialMedia',
  'affiliationName',
  'affiliationLogoMediaId',
  'affiliationDescription',
  'affiliationWebsite',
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

const validateNullableString = (
  value,
  fieldName,
  maxLength,
  { required = false } = {},
) => {
  if (value === null) {
    if (required) {
      throw createValidationError(`${fieldName} tidak boleh null.`)
    }
    return
  }

  if (typeof value !== 'string') {
    throw createValidationError(
      `${fieldName} harus berupa string${required ? '' : ' atau null'}.`,
    )
  }

  const trimmedValue = value.trim()

  if (required && !trimmedValue) {
    throw createValidationError(`${fieldName} tidak boleh kosong.`)
  }

  if (trimmedValue.length > maxLength) {
    throw createValidationError(
      `${fieldName} maksimal ${maxLength} karakter.`,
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

const validateUrl = (value, fieldName, maxLength = 2048) => {
  validateNullableString(value, fieldName, maxLength)

  if (value === null || value.trim() === '') {
    return
  }

  let parsedUrl

  try {
    parsedUrl = new URL(value.trim())
  } catch {
    throw createValidationError(`${fieldName} harus berupa URL yang valid.`)
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw createValidationError(
      `${fieldName} harus menggunakan HTTP atau HTTPS.`,
    )
  }
}

const validateEmail = (value, fieldName) => {
  validateNullableString(value, fieldName, 255)

  if (value === null || value.trim() === '') {
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailRegex.test(value.trim())) {
    throw createValidationError(`${fieldName} harus berupa email yang valid.`)
  }
}

const validateFoundingYear = (value) => {
  if (value === null) {
    return
  }

  if (
    !Number.isInteger(value) ||
    value < 1 ||
    value > 9999
  ) {
    throw createValidationError(
      'foundingYear harus berupa integer antara 1 dan 9999, atau null.',
    )
  }
}

const validateArrayOfObjects = (
  value,
  fieldName,
  itemFields,
) => {
  if (value === null) {
    return
  }

  if (!Array.isArray(value)) {
    throw createValidationError(`${fieldName} harus berupa array atau null.`)
  }

  value.forEach((item, index) => {
    const itemFieldName = `${fieldName}[${index}]`

    if (!isPlainObject(item)) {
      throw createValidationError(`${itemFieldName} harus berupa object.`)
    }

    rejectUnknownFields(item, itemFields, itemFieldName)

    for (const field of itemFields) {
      validateNullableString(
        item[field],
        `${itemFieldName}.${field}`,
        5000,
        { required: true },
      )
    }
  })
}

const validateSocialMedia = (value) => {
  if (value === null) {
    throw createValidationError('socialMedia tidak boleh null.')
  }

  if (!isPlainObject(value)) {
    throw createValidationError('socialMedia harus berupa object.')
  }

  const allowedSocialFields = [
    'instagram',
    'facebook',
    'youtube',
    'tiktok',
    'twitter',
  ]

  rejectUnknownFields(value, allowedSocialFields, 'socialMedia')

  for (const [platform, url] of Object.entries(value)) {
    validateUrl(url, `socialMedia.${platform}`)
  }
}

const validateChurchSettingsBody = (body) => {
  if (!isPlainObject(body)) {
    throw createValidationError('Body request harus berupa object.')
  }

  rejectUnknownFields(body, ALLOWED_FIELDS, 'request')

  if (Object.keys(body).length === 0) {
    throw createValidationError(
      'Minimal satu field harus dikirim untuk update Church Settings.',
    )
  }

  if (body.churchName !== undefined) {
    validateNullableString(
      body.churchName,
      'churchName',
      200,
      { required: true },
    )
  }

  if (body.shortDescription !== undefined) {
    validateNullableString(
      body.shortDescription,
      'shortDescription',
      5000,
    )
  }

  if (body.foundingYear !== undefined) {
    validateFoundingYear(body.foundingYear)
  }

  for (const field of ['history', 'vision', 'mission']) {
    if (body[field] !== undefined) {
      validateNullableString(body[field], field, 50000)
    }
  }

  if (body.coreValues !== undefined) {
    validateArrayOfObjects(
      body.coreValues,
      'coreValues',
      ['title', 'description'],
    )
  }

  if (body.ministries !== undefined) {
    validateArrayOfObjects(
      body.ministries,
      'ministries',
      ['name', 'description'],
    )
  }

  if (body.address !== undefined) {
    validateNullableString(body.address, 'address', 10000)
  }

  for (const field of ['phone', 'whatsapp']) {
    if (body[field] !== undefined) {
      validateNullableString(body[field], field, 30)
    }
  }

  if (body.email !== undefined) {
    validateEmail(body.email, 'email')
  }

  if (body.googleMapsUrl !== undefined) {
    validateUrl(body.googleMapsUrl, 'googleMapsUrl')
  }

  if (body.socialMedia !== undefined) {
    validateSocialMedia(body.socialMedia)
  }

  if (body.affiliationName !== undefined) {
    validateNullableString(
      body.affiliationName,
      'affiliationName',
      200,
    )
  }

  if (body.affiliationLogoMediaId !== undefined) {
    validateUUID(
      body.affiliationLogoMediaId,
      'affiliationLogoMediaId',
      { allowNull: true },
    )
  }

  if (body.affiliationDescription !== undefined) {
    validateNullableString(
      body.affiliationDescription,
      'affiliationDescription',
      50000,
    )
  }

  if (body.affiliationWebsite !== undefined) {
    validateUrl(body.affiliationWebsite, 'affiliationWebsite')
  }
}

export const validateUpdateChurchSettings = (req, res, next) => {
  try {
    validateChurchSettingsBody(req.body)
    next()
  } catch (error) {
    next(error)
  }
}
