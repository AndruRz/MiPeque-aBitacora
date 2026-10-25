import { env } from '../../../config/env.js';
import { badRequest } from '../../../utils/AppError.js';
import { isOwnPhotoUrl } from '../../upload.service.js';

const MARK = '/image/upload/';
const PHOTO_ID = /\/([^/]+)\.(?:jpe?g|png|webp)$/;

export function photoIdFromUrl(url) {
  return PHOTO_ID.exec(url)?.[1] ?? null;
}

export function assertOwnPhoto(url, uid) {
  const photoId = photoIdFromUrl(url);
  if (!photoId || !isOwnPhotoUrl(url, uid, photoId)) {
    throw badRequest('La foto no es válida. Sube el avistamiento e inténtalo de nuevo.');
  }
  return photoId;
}

export function reducedPhotoUrl(url, width = env.ai.photoMaxWidth) {
  return url.replace(MARK, `${MARK}c_limit,w_${width},q_auto:good,f_jpg/`);
}
