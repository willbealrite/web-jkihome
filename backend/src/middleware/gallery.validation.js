const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALBUM_STATUSES = [
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
];

const createValidationError = (message) => {
  const error = new Error(message);
  error.statusCode = 422;
  return error;
};

const isPlainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

const rejectUnknownFields = (body, allowedFields) => {
  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unknownFields.length > 0) {
    throw createValidationError(
      `Field tidak diizinkan: ${unknownFields.join(", ")}`
    );
  }
};

const validateUUID = (value, fieldName) => {
  if (typeof value !== "string" || !UUID_REGEX.test(value)) {
    throw createValidationError(`${fieldName} harus berupa UUID yang valid.`);
  }
};

const validateString = (
  value,
  fieldName,
  { required = false, maxLength = 255, allowNull = false } = {}
) => {
  if (value === undefined) {
    if (required) {
      throw createValidationError(`${fieldName} wajib diisi.`);
    }
    return;
  }

  if (value === null && allowNull) {
    return;
  }

  if (typeof value !== "string") {
    throw createValidationError(`${fieldName} harus berupa string.`);
  }

  const trimmedValue = value.trim();

  if (required && trimmedValue.length === 0) {
    throw createValidationError(`${fieldName} tidak boleh kosong.`);
  }

  if (trimmedValue.length > maxLength) {
    throw createValidationError(
      `${fieldName} maksimal ${maxLength} karakter.`
    );
  }
};

const validateEventDate = (value, fieldName = "event_date") => {
  if (value === undefined || value === null) {
    return;
  }

  if (typeof value !== "string") {
    throw createValidationError(`${fieldName} harus berupa tanggal.`);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createValidationError(
      `${fieldName} harus menggunakan format YYYY-MM-DD.`
    );
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw createValidationError(`${fieldName} tidak valid.`);
  }
};

const validateScheduledAt = (value, fieldName = "scheduled_at") => {
  if (value === undefined || value === null) {
    return;
  }

  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    throw createValidationError(`${fieldName} harus berupa datetime yang valid.`);
  }
};

const validateStatus = (value, fieldName = "status") => {
  if (!ALBUM_STATUSES.includes(value)) {
    throw createValidationError(
      `${fieldName} harus salah satu dari: ${ALBUM_STATUSES.join(", ")}.`
    );
  }
};

const validateNonNegativeInteger = (value, fieldName) => {
  if (!Number.isInteger(value) || value < 0) {
    throw createValidationError(
      `${fieldName} harus berupa integer >= 0.`
    );
  }
};

const validateUUIDArray = (
  value,
  fieldName,
  { required = true, allowEmpty = false } = {}
) => {
  if (value === undefined) {
    if (required) {
      throw createValidationError(`${fieldName} wajib diisi.`);
    }
    return;
  }

  if (!Array.isArray(value)) {
    throw createValidationError(`${fieldName} harus berupa array.`);
  }

  if (!allowEmpty && value.length === 0) {
    throw createValidationError(`${fieldName} tidak boleh kosong.`);
  }

  const seen = new Set();

  value.forEach((id, index) => {
    validateUUID(id, `${fieldName}[${index}]`);

    if (seen.has(id)) {
      throw createValidationError(
        `${fieldName} tidak boleh berisi UUID duplikat.`
      );
    }

    seen.add(id);
  });
};

const validateAlbumBody = (body, { isUpdate = false } = {}) => {
  if (!isPlainObject(body)) {
    throw createValidationError("Body request harus berupa object.");
  }

  const allowedFields = [
    "title",
    "category_id",
    "description",
    "event_date",
    "status",
    "scheduled_at",
  ];

  rejectUnknownFields(body, allowedFields);

  if (!isUpdate && body.title === undefined) {
    throw createValidationError("title wajib diisi.");
  }

  validateString(body.title, "title", {
    required: !isUpdate,
    maxLength: 200,
  });

  if (!isUpdate && body.category_id === undefined) {
    throw createValidationError("category_id wajib diisi.");
  }

  if (body.category_id !== undefined) {
    validateUUID(body.category_id, "category_id");
  }

  validateString(body.description, "description", {
    maxLength: 5000,
    allowNull: true,
  });

  validateEventDate(body.event_date);

  if (body.status !== undefined) {
    validateStatus(body.status);
  }

  validateScheduledAt(body.scheduled_at);

  if (
    body.status === "SCHEDULED" &&
    body.scheduled_at == null &&
    !isUpdate
  ) {
    throw createValidationError(
      "scheduled_at wajib diisi untuk album dengan status SCHEDULED."
    );
  }
};

export const validateCreateGalleryAlbum = (req, res, next) => {
  try {
    validateAlbumBody(req.body, { isUpdate: false });
    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateGalleryAlbum = (req, res, next) => {
  try {
    validateAlbumBody(req.body, { isUpdate: true });

    if (Object.keys(req.body).length === 0) {
      throw createValidationError(
        "Minimal satu field harus dikirim untuk update album."
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const validateGalleryAlbumId = (req, res, next) => {
  try {
    validateUUID(req.params.id, "album id");
    next();
  } catch (error) {
    next(error);
  }
};

export const validateDeleteGalleryAlbum = validateGalleryAlbumId;

export const validateAddGalleryPhotos = (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      throw createValidationError("Body request harus berupa object.");
    }

    rejectUnknownFields(req.body, ["media_ids"]);

    validateUUID(req.params.id, "album id");
    validateUUIDArray(req.body.media_ids, "media_ids");

    next();
  } catch (error) {
    next(error);
  }
};

export const validateRemoveGalleryPhotos = (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      throw createValidationError("Body request harus berupa object.");
    }

    rejectUnknownFields(req.body, ["photo_ids"]);

    validateUUID(req.params.id, "album id");
    validateUUIDArray(req.body.photo_ids, "photo_ids");

    next();
  } catch (error) {
    next(error);
  }
};

export const validateReorderGalleryPhotos = (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      throw createValidationError("Body request harus berupa object.");
    }

    rejectUnknownFields(req.body, ["photo_ids"]);

    validateUUID(req.params.id, "album id");
    validateUUIDArray(req.body.photo_ids, "photo_ids");

    next();
  } catch (error) {
    next(error);
  }
};

export const validateSetGalleryCover = (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      throw createValidationError("Body request harus berupa object.");
    }

    rejectUnknownFields(req.body, ["cover_photo_id"]);

    validateUUID(req.params.id, "album id");
    validateUUID(req.body.cover_photo_id, "cover_photo_id");

    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateGalleryPhoto = (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      throw createValidationError("Body request harus berupa object.");
    }

    rejectUnknownFields(req.body, [
      "caption",
      "alt_text",
      "sort_order",
    ]);

    validateUUID(req.params.id, "photo id");

    if (Object.keys(req.body).length === 0) {
      throw createValidationError(
        "Minimal satu field harus dikirim untuk update foto."
      );
    }

    validateString(req.body.caption, "caption", {
      maxLength: 255,
      allowNull: true,
    });

    validateString(req.body.alt_text, "alt_text", {
      maxLength: 255,
      allowNull: true,
    });

    if (req.body.sort_order !== undefined) {
      validateNonNegativeInteger(req.body.sort_order, "sort_order");
    }

    next();
  } catch (error) {
    next(error);
  }
};
