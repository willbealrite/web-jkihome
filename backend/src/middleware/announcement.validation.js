const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const ANNOUNCEMENT_STATUSES = [
  'DRAFT',
  'SCHEDULED',
  'PUBLISHED',
  'ARCHIVED',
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

const rejectUnknownFields = (body, allowedFields) => {
  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  )

  if (unknownFields.length > 0) {
    throw createValidationError(
      `Field tidak diizinkan: ${unknownFields.join(', ')}`,
    )
  }
}

const validateString = (
  value,
  fieldName,
  { required = false, maxLength = 255, allowNull = false } = {},
) => {
  if (value === undefined) {
    if (required) {
      throw createValidationError(`${fieldName} wajib diisi.`)
    }
    return
  }

  if (value === null && allowNull) {
    return
  }

  if (typeof value !== 'string') {
    throw createValidationError(`${fieldName} harus berupa string.`)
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

const validateEventDate = (value, fieldName = 'event_date') => {
  if (value === undefined || value === null) {
    return
  }

  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createValidationError(
      `${fieldName} harus menggunakan format YYYY-MM-DD.`,
    )
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)

  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(year, month - 1, day)

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw createValidationError(`${fieldName} tidak valid.`)
  }
}

const validateScheduledAt = (value, fieldName = 'scheduled_at') => {
  if (value === undefined || value === null) {
    return
  }

  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw createValidationError(
      `${fieldName} harus berupa datetime yang valid.`,
    )
  }
}

const validateStatus = (value) => {
  if (!ANNOUNCEMENT_STATUSES.includes(value)) {
    throw createValidationError(
      `status harus salah satu dari: ${ANNOUNCEMENT_STATUSES.join(', ')}.`,
    )
  }
}

const validateAnnouncementBody = (body, { isUpdate = false } = {}) => {
  if (!isPlainObject(body)) {
    throw createValidationError('Body request harus berupa object.')
  }

  const allowedFields = [
    'title',
    'category_id',
    'content',
    'image_media_id',
    'event_date',
    'status',
    'scheduled_at',
  ]

  rejectUnknownFields(body, allowedFields)

  if (!isUpdate && body.title === undefined) {
    throw createValidationError('title wajib diisi.')
  }

  validateString(body.title, 'title', {
    required: !isUpdate,
    maxLength: 200,
  })

  if (!isUpdate && body.category_id === undefined) {
    throw createValidationError('category_id wajib diisi.')
  }

  if (body.category_id !== undefined) {
    validateUUID(body.category_id, 'category_id')
  }

  if (!isUpdate && body.content === undefined) {
    throw createValidationError('content wajib diisi.')
  }

  validateString(body.content, 'content', {
    required: !isUpdate,
    maxLength: 50000,
  })

  if (body.image_media_id !== undefined) {
    validateUUID(body.image_media_id, 'image_media_id', {
      allowNull: true,
    })
  }

  validateEventDate(body.event_date)

  if (body.status !== undefined) {
    validateStatus(body.status)
  }

  validateScheduledAt(body.scheduled_at)

  if (
    !isUpdate &&
    body.status === 'SCHEDULED' &&
    body.scheduled_at == null
  ) {
    throw createValidationError(
      'scheduled_at wajib diisi untuk status SCHEDULED.',
    )
  }

  if (isUpdate && Object.keys(body).length === 0) {
    throw createValidationError(
      'Minimal satu field harus dikirim untuk update announcement.',
    )
  }
}

export const validateCreateAnnouncement = (req, res, next) => {
  try {
    validateAnnouncementBody(req.body, { isUpdate: false })
    next()
  } catch (error) {
    next(error)
  }
}

export const validateUpdateAnnouncement = (req, res, next) => {
  try {
    validateAnnouncementBody(req.body, { isUpdate: true })
    next()
  } catch (error) {
    next(error)
  }
}

export const validateAnnouncementId = (req, res, next) => {
  try {
    validateUUID(req.params.id, 'announcement id')
    next()
  } catch (error) {
    next(error)
  }
}

export const validateDeleteAnnouncement = validateAnnouncementId
