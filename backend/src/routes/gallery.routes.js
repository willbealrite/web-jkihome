import express from 'express';
import * as galleryController from '../controllers/gallery.controller.js';
import { authenticateAdmin } from '../middleware/admin-auth.middleware.js';
import {
  validateCreateGalleryAlbum,
  validateUpdateGalleryAlbum,
  validateDeleteGalleryAlbum,
  validateGalleryAlbumId,
  validateAddGalleryPhotos,
  validateRemoveGalleryPhotos,
  validateReorderGalleryPhotos,
  validateSetGalleryCover,
  validateUpdateGalleryPhoto,
} from '../middleware/gallery.validation.js';

const router = express.Router();

// Public routes
router.get('/', galleryController.getPublicGalleryAlbums);
router.get('/:slug', galleryController.getPublicGalleryAlbumBySlug);

// Admin routes
const adminRouter = express.Router();

adminRouter.use(authenticateAdmin);

adminRouter.get('/categories', galleryController.getGalleryCategories);
adminRouter.get('/photos/unassigned', (req, res, next) => {
  req.query.scope = 'unassigned';
  galleryController.getAdminGalleryPhotos(req, res, next);
});

adminRouter.get('/photos', galleryController.getAdminGalleryPhotos);
adminRouter.get('/albums', galleryController.getAdminGalleryAlbums);
adminRouter.get(
  '/albums/:id',
  validateGalleryAlbumId,
  galleryController.getAdminGalleryAlbumById
);

adminRouter.post(
  '/albums',
  validateCreateGalleryAlbum,
  galleryController.createGalleryAlbum
);

adminRouter.put(
  '/albums/:id',
  validateGalleryAlbumId,
  validateUpdateGalleryAlbum,
  galleryController.updateGalleryAlbum
);

adminRouter.delete(
  '/albums/:id',
  validateDeleteGalleryAlbum,
  galleryController.deleteGalleryAlbum
);

adminRouter.post(
  '/albums/:id/media',
  validateAddGalleryPhotos,
  galleryController.addGalleryPhotos
);

adminRouter.delete(
  '/albums/:id/media',
  validateRemoveGalleryPhotos,
  galleryController.removeGalleryPhotos
);

adminRouter.put(
  '/albums/:id/media/order',
  validateReorderGalleryPhotos,
  galleryController.reorderGalleryPhotos
);

adminRouter.put(
  '/albums/:id/cover',
  validateSetGalleryCover,
  galleryController.setGalleryCover
);

adminRouter.put(
  '/media/:id',
  validateUpdateGalleryPhoto,
  galleryController.updateGalleryPhoto
);

export { router as publicGalleryRouter, adminRouter as adminGalleryRouter };
