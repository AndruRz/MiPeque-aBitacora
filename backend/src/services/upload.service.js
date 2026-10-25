import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Fotos en Cloudinary. El celular sube directo a Cloudinary, pero con una firma que genera este
 * servidor: así el API secret nunca sale de aquí y cada persona solo puede escribir en su carpeta.
 */
const ALLOWED_FORMATS = 'jpg,jpeg,png,webp';
const { cloudName, apiKey, apiSecret } = env.cloudinary;

const sha1 = (text) => crypto.createHash('sha1').update(text).digest('hex');
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const isCloudinaryConfigured = () => Boolean(cloudName && apiKey && apiSecret);

function requireCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      503,
      'UPLOADS_NOT_CONFIGURED',
      'La subida de fotos aún no está configurada en el servidor (faltan las llaves de Cloudinary).'
    );
  }
}

export const folderFor = (uid) => `biocali/sightings/${uid}`;

/** Firma de Cloudinary: parámetros ordenados alfabéticamente, "k=v" unidos con "&", más el secret, en SHA-1. */
function sign(params) {
  const base = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return sha1(`${base}${apiSecret}`);
}

export function signUpload(uid, photoId) {
  requireCloudinary();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = folderFor(uid);
  const params = { allowed_formats: ALLOWED_FORMATS, folder, public_id: photoId, timestamp };

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    apiKey,
    timestamp,
    signature: sign(params),
    folder,
    publicId: photoId,
    allowedFormats: ALLOWED_FORMATS,
  };
}

/** ¿Esta URL es exactamente la foto `photoId` subida a la carpeta de esta persona? (evita fotos ajenas o externas) */
export function isOwnPhotoUrl(url, uid, photoId) {
  if (!cloudName) return false;
  const pattern = new RegExp(
    `^https://res\\.cloudinary\\.com/${escapeRegExp(cloudName)}/image/upload/(?:v\\d+/)?` +
      `${escapeRegExp(folderFor(uid))}/${escapeRegExp(photoId)}\\.(?:jpe?g|png|webp)$`
  );
  return pattern.test(url);
}

/** Borra fotos de Cloudinary. Es "mejor esfuerzo": si falla, el avistamiento se borra igual. */
export async function destroyPhotos(uid, photoIds) {
  if (!isCloudinaryConfigured()) return;

  await Promise.all(
    photoIds.map(async (photoId) => {
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const publicId = `${folderFor(uid)}/${photoId}`;
        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
          method: 'POST',
          body: new URLSearchParams({
            public_id: publicId,
            timestamp: String(timestamp),
            api_key: apiKey,
            signature: sign({ public_id: publicId, timestamp }),
          }),
        });
        if (!response.ok) console.warn(`[cloudinary] No se pudo borrar ${publicId} (${response.status})`);
      } catch (error) {
        console.warn(`[cloudinary] No se pudo borrar una foto: ${error.message}`);
      }
    })
  );
}
