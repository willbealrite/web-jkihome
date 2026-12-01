const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const DOCUMENT_STATUSES = [
  'DRAFT',
  'SCHEDULED',
  'PUBLISHED',
  'ARCHIVED',
]

function createValidationError(message) {
  const error = new Error(message)
  error.statusCode = 422
  return error
}

function rejectUnknownFields(body, allowedFields) {
  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  )

  if (unknownFields.length > 0) {
    throw createValidationError(
      `Field tidak diizinkan: ${unknownFields.join(', ')}`,
    )
  }
}

function validateString(
  value,
  fieldName,
  { required = false, maxLength = 255, allowNull = false } = {},
) {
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

  const trimmed = value.trim()

  if (required && !trimmed) {
    throw createValidationError(`${fieldName} tidak boleh kosong.`)
  }

  if (trimmed.length > maxLength) {
    throw createValidationError(
      `${fieldName} maksimal ${maxLength} karakter.`,
    )
  }
}

function validateUUID(value, fieldName) {
  if (typeof value !== 'string' || !UUID_REGEX.test(value)) {
    throw createValidationError(
      `${fieldName} harus berupa UUID yang valid.`,
    )
  }
}

function validateStatus(value) {
  if (!DOCUMENT_STATUSES.includes(value)) {
    throw createValidationError(
      `status harus salah satu dari: ${DOCUMENT_STATUSES.join(', ')}.`,
    )
  }
}

function validateScheduledAt(value, fieldName = 'scheduled_at') {
  if (value === undefined || value === null) {
    return
  }

  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw createValidationError(
      `${fieldName} harus berupa datetime yang valid.`,
    )
  }
}

function validateBody(body, { isUpdate = false } = {}) {
  if (
    body === null ||
    typeof body !== 'object' ||
    Array.isArray(body)
  ) {
    throw createValidationError('Body request harus berupa object.')
  }

  const allowedFields = [
    'title',
    'document_type',
    'description',
    'status',
    'scheduled_at',
  ]

  rejectUnknownFields(body, allowedFields)

  validateString(body.title, 'title', {
    required: !isUpdate,
    maxLength: 200,
  })

  validateString(body.document_type, 'document_type', {
    required: !isUpdate,
    maxLength: 50,
  })

  validateString(body.description, 'description', {
    maxLength: 5000,
    allowNull: true,
  })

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
      'Minimal satu field harus dikirim untuk update dokumen.',
    )
  }
}

export function validateCreateChurchDocument(req, res, next) {
  try {
    validateBody(req.body, { isUpdate: false })
    next()
  } catch (error) {
    next(error)
  }
}

export function validateUpdateChurchDocument(req, res, next) {
  try {
    validateBody(req.body, { isUpdate: true })
    next()
  } catch (error) {
    next(error)
  }
}

export function validateChurchDocumentId(req, res, next) {
  try {
    validateUUID(req.params.id, 'document id')
    next()
  } catch (error) {
    next(error)
  }
}

export const validateDeleteChurchDocument = validateChurchDocumentId
