import { parseKey } from '../helpers/geo';
import { ApiError, request } from './api';

/**
 * Backend de avistamientos (Express). Estas funciones solo hablan con el servidor;
 * lo local (celular) está en sightingStore.js y la coordinación en sightingSync.js.
 */
const UPLOAD_TIMEOUT_MS = 60000;

/** El servidor manda las fotos como { url }; en la app todo avistamiento las tiene como { remoteUrl }. */
export const normalizeRemote = (doc) => ({
  ...doc,
  photos: (doc.photos ?? []).map((photo) => ({
    id: photo.id,
    width: photo.width,
    height: photo.height,
    remoteUrl: photo.url,
  })),
});

/** Crea o actualiza (mismo id = misma fila; reintentar no duplica). */
export async function putSighting(sighting) {
  const body = {
    visibility: sighting.visibility,
    photos: sighting.photos.map((photo) => ({ id: photo.id, url: photo.remoteUrl, width: photo.width, height: photo.height })),
    location: sighting.location
      ? {
          lat: sighting.location.lat,
          lng: sighting.location.lng,
          accuracy: sighting.location.accuracy ?? null,
          source: sighting.location.source,
        }
      : null,
    speciesId: sighting.species?.id ?? null,
    identification: {
      status: sighting.identification.status,
      source: sighting.identification.source ?? null,
      suggestions: sighting.identification.suggestions ?? [],
    },
    notes: sighting.notes ?? '',
    observedAt: sighting.observedAt,
  };
  const { sighting: saved } = await request(`/sightings/${sighting.id}`, { method: 'PUT', body });
  return normalizeRemote(saved);
}

export const deleteRemoteSighting = (id) => request(`/sightings/${id}`, { method: 'DELETE' });

export async function fetchMySightings() {
  const { items } = await request('/sightings/mine');
  return items.map(normalizeRemote);
}

export async function fetchPublicSightings({ before, limit = 20, near } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (before) params.set('before', before);
  if (near) {
    params.set('lat', String(near.lat));
    params.set('lng', String(near.lng));
    if (near.radiusKm) params.set('radiusKm', String(near.radiusKm));
  }
  const data = await request(`/sightings/public?${params}`);
  return { ...data, items: data.items.map(normalizeRemote) };
}

export function fetchPublicNear(zoneKey, { limit, radiusKm }) {
  if (zoneKey === 'wait') return new Promise(() => {});
  const point = parseKey(zoneKey);
  const near = point ? { ...point, radiusKm } : undefined;
  return fetchPublicSightings({ limit, near }).then((data) => data.items);
}

export async function fetchSighting(id) {
  const { sighting } = await request(`/sightings/${id}`);
  return normalizeRemote(sighting);
}

/** Sube UNA foto a Cloudinary con una firma que da nuestro servidor (las llaves nunca están en la app). */
export async function uploadPhoto(photoId, blob) {
  const signature = await request('/uploads/sign', { method: 'POST', body: { photoId } });

  const form = new FormData();
  form.append('file', blob, `${photoId}.jpg`);
  form.append('api_key', signature.apiKey);
  form.append('timestamp', String(signature.timestamp));
  form.append('signature', signature.signature);
  form.append('folder', signature.folder);
  form.append('public_id', signature.publicId);
  form.append('allowed_formats', signature.allowedFormats);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(signature.uploadUrl, { method: 'POST', body: form, signal: controller.signal });
  } catch {
    throw new ApiError('NETWORK', 'No pudimos subir la foto. Revisa tu conexión e inténtalo de nuevo.');
  } finally {
    clearTimeout(timer);
  }

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.secure_url) {
    throw new ApiError('UPLOAD_FAILED', json?.error?.message || 'No pudimos subir la foto.', { status: response.status });
  }
  return { remoteUrl: json.secure_url, width: json.width, height: json.height };
}

// Foro de cada avistamiento público (misma forma que el de especies, para reutilizar el componente)
export const sightingForumApi = {
  listComments(id, { before } = {}) {
    const query = before ? `?before=${encodeURIComponent(before)}` : '';
    return request(`/sightings/${id}/comments${query}`);
  },
  async createComment(id, text) {
    const { comment } = await request(`/sightings/${id}/comments`, { method: 'POST', body: { text } });
    return comment;
  },
  deleteComment(id, commentId) {
    return request(`/sightings/${id}/comments/${commentId}`, { method: 'DELETE' });
  },
};
