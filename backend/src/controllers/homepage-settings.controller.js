import {
  getPublicHomepageSettings,
  getAdminHomepageSettings,
  updateHomepageSettings,
} from '../services/homepage-settings.service.js'

export const getPublicSettings = async (req, res, next) => {
  try {
    const data = await getPublicHomepageSettings()

    res.status(200).json({
      success: true,
      data,
    })
  } catch (error) {
    next(error)
  }
}

export const getAdminSettings = async (req, res, next) => {
  try {
    const data = await getAdminHomepageSettings()

    res.status(200).json({
      success: true,
      data,
    })
  } catch (error) {
    next(error)
  }
}

export const patchAdminSettings = async (req, res, next) => {
  try {
    const data = await updateHomepageSettings(
      req.body,
      req.admin.id,
      {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      },
    )

    res.status(200).json({
      success: true,
      message: 'Homepage Settings berhasil diperbarui.',
      data,
    })
  } catch (error) {
    next(error)
  }
}
