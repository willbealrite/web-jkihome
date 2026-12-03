import * as galleryService from '../services/gallery.service.js';

export const getGalleryCategories = async (req, res, next) => {
  try {
    const data = await galleryService.getGalleryCategories();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getPublicGalleryAlbums = async (req, res, next) => {
  try {
    const data = await galleryService.getPublicGalleryAlbums();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getPublicGalleryAlbumBySlug = async (req, res, next) => {
  try {
    const data = await galleryService.getPublicGalleryAlbumBySlug(req.params.slug);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAdminGalleryPhotos = async (req, res, next) => {
  try {
    const data = await galleryService.getAdminGalleryPhotos(req.query)
    res.status(200).json({ success: true, data })
  } catch (error) {
    next(error)
  }
}

export const getAdminGalleryAlbums = async (req, res, next) => {
  try {
    const data = await galleryService.getAdminGalleryAlbums(req.query);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAdminGalleryAlbumById = async (req, res, next) => {
  try {
    const data = await galleryService.getAdminGalleryAlbumById(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const createGalleryAlbum = async (req, res, next) => {
  try {
    const data = await galleryService.createGalleryAlbum(
      req.body,
      req.admin?.id,
      req
    );
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const updateGalleryAlbum = async (req, res, next) => {
  try {
    const data = await galleryService.updateGalleryAlbum(
      req.params.id,
      req.body,
      req.admin?.id,
      req
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const deleteGalleryAlbum = async (req, res, next) => {
  try {
    const data = await galleryService.deleteGalleryAlbum(
      req.params.id,
      req.admin?.id,
      req
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const addGalleryPhotos = async (req, res, next) => {
  try {
    const data = await galleryService.addGalleryPhotos(
      req.params.id,
      req.body.media_ids,
      req.admin?.id,
      req
    );
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const removeGalleryPhotos = async (req, res, next) => {
  try {
    const data = await galleryService.removeGalleryPhotos(
      req.params.id,
      req.body.photo_ids,
      req.admin?.id,
      req
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const reorderGalleryPhotos = async (req, res, next) => {
  try {
    const data = await galleryService.reorderGalleryPhotos(
      req.params.id,
      req.body.photo_ids,
      req.admin?.id,
      req
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const setGalleryCover = async (req, res, next) => {
  try {
    const data = await galleryService.setGalleryCover(
      req.params.id,
      req.body.cover_photo_id,
      req.admin?.id,
      req
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const updateGalleryPhoto = async (req, res, next) => {
  try {
    const data = await galleryService.updateGalleryPhoto(
      req.params.id,
      req.body,
      req.admin?.id,
      req
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
