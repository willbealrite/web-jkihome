import {
  getPublicChurchSettings,
  getAdminChurchSettings,
  updateChurchSettings,
} from '../services/church-settings.service.js'

export const getPublicSettings = async (req, res, next) => {
  try {
    const settings = await getPublicChurchSettings()

    res.status(200).json({
      status: 'success',
      data: settings,
    })
  } catch (error) {
    next(error)
  }
}

export const getAdminSettings = async (req, res, next) => {
  try {
    const settings = await getAdminChurchSettings()

    res.status(200).json({
      status: 'success',
      data: settings,
    })
  } catch (error) {
    next(error)
  }
}

export const patchAdminSettings = async (req, res, next) => {
  try {
    const settings = await updateChurchSettings(
      req.body,
      req.admin.id,
      {
        ipAddress: req.ip,
        userAgent: req.get('user-agent') || null,
      },
    )

    res.status(200).json({
      status: 'success',
      message: 'Church Settings berhasil diperbarui.',
      data: settings,
    })
  } catch (error) {
    next(error)
  }
}
