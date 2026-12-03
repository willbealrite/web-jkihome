const ADMIN = '/admin'

export const ENDPOINTS = {
  health: '/health',

  auth: {
    login: `${ADMIN}/auth/login`,
    refresh: `${ADMIN}/auth/refresh`,
    me: `${ADMIN}/auth/me`,
    logout: `${ADMIN}/auth/logout`,
    sessions: `${ADMIN}/auth/sessions`,
    changePassword: `${ADMIN}/auth/change-password`,
  },

  themes: {
    current: '/themes/current',
    annual: `${ADMIN}/themes/annual`,
    monthly: `${ADMIN}/themes/monthly`,
  },

  devotionals: {
    today: '/devotionals/today',
    list: '/devotionals',
    admin: `${ADMIN}/devotionals`,
  },

  speakerFlyers: {
    public: '/speaker-flyers',
    admin: '/speaker-flyers/admin',
  },

  serviceSchedules: {
    public: '/service-schedules',
    admin: `${ADMIN}/service-schedules`,
    reorder: `${ADMIN}/service-schedules/reorder`,
  },

  sermons: {
    public: '/sermons',
    admin: `${ADMIN}/sermons`,
  },

  gallery: {
    public: '/gallery',
    adminCategories: `${ADMIN}/gallery/categories`,
    adminAlbums: `${ADMIN}/gallery/albums`,
    adminPhotos: `${ADMIN}/gallery/photos`,
    adminUnassignedPhotos: `${ADMIN}/gallery/photos/unassigned`,
  },

  announcements: {
    public: '/announcements',
    adminCategories: `${ADMIN}/announcements/categories`,
    admin: `${ADMIN}/announcements`,
  },

  homepageSettings: {
    public: '/homepage-settings',
    admin: `${ADMIN}/homepage-settings`,
  },

  churchSettings: {
    public: '/church-settings',
    admin: `${ADMIN}/church-settings`,
  },

  churchDocuments: {
    public: '/church-documents',
    admin: `${ADMIN}/church-documents`,
  },

  media: {
    admin: `${ADMIN}/media`,
    upload: `${ADMIN}/media/upload`,
  },

  dashboard: {
    admin: `${ADMIN}/dashboard`,
  },
}
