import { SYNC, VISIBILITY } from '../helpers/sightings';
import { ApiError } from './api';
import { emit } from './appEvents';
import * as api from './sightingService';
import * as store from './sightingStore';

/**
 * Sincronización: lo guardado en el celular se sube cuando hay internet.
 * Orden de cada avistamiento: fotos a Cloudinary → datos al servidor → marcar "subido".
 * Cada paso se guarda al terminar, así una subida cortada continúa donde se quedó (no repite fotos).
 * Una sola sincronización a la vez; si llega otra petición, se une a la que ya corre.
 */
let running = null;
const listeners = new Set();

const notifyState = () => listeners.forEach((listener) => listener());
export const subscribeSyncing = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const isSyncing = () => running !== null;

const isOffline = (error) => error?.code === 'NETWORK';

async function uploadMissingPhotos(id) {
  const current = await store.getSighting(id);
  for (const photo of current?.photos ?? []) {
    if (photo.remoteUrl) continue;

    const blob = await store.getPhoto(photo.id, 'full');
    if (!blob) throw new ApiError('PHOTO_MISSING', 'Una de las fotos ya no está en este celular.');

    const uploaded = await api.uploadPhoto(photo.id, blob);
    // se guarda al instante: si falla la siguiente foto, esta no se vuelve a subir
    await store.updateSighting(id, (latest) => ({
      ...latest,
      photos: latest.photos.map((item) => (item.id === photo.id ? { ...item, remoteUrl: uploaded.remoteUrl } : item)),
    }));
  }
}

async function syncOne(id) {
  try {
    await uploadMissingPhotos(id);

    const snapshot = await store.getSighting(id);
    if (!snapshot || snapshot.visibility === VISIBILITY.DEVICE) return;

    const saved = await api.putSighting(snapshot);
    const announce = snapshot.visibility === VISIBILITY.PUBLIC && !snapshot.publishedAnnounced;
    await store.updateSighting(id, (latest) => {
      // si la persona cambió algo mientras se subía, queda pendiente para otra vuelta
      const editedMeanwhile = latest.updatedAt !== snapshot.updatedAt;
      return {
        ...latest,
        species: editedMeanwhile ? latest.species : (saved.species ?? null),
        locationProtected: saved.locationProtected,
        remoteUpdatedAt: saved.updatedAt,
        publishedAnnounced: announce ? true : latest.publishedAnnounced,
        syncStatus: editedMeanwhile ? SYNC.PENDING : SYNC.SYNCED,
        syncError: null,
      };
    });
    if (announce) emit('sighting:published', { id });
  } catch (error) {
    await store.updateSighting(id, (latest) => ({
      ...latest,
      syncStatus: isOffline(error) ? SYNC.PENDING : SYNC.ERROR,
      syncError: isOffline(error) ? null : error.message,
    }));
    throw error;
  }
}

/** Sube todo lo pendiente (y reintenta lo que dio error). Resuelve { failed, offline }. */
export function syncAll(ownerUid) {
  if (running) return running;

  running = (async () => {
    const failed = new Set();
    let offline = false;

    for (let pass = 0; pass < 3 && !offline; pass++) {
      const queue = (await store.listSightings(ownerUid)).filter(
        (item) =>
          item.visibility !== VISIBILITY.DEVICE &&
          !failed.has(item.id) &&
          (item.syncStatus === SYNC.PENDING || (pass === 0 && item.syncStatus === SYNC.ERROR))
      );
      if (queue.length === 0) break;

      for (const item of queue) {
        try {
          await syncOne(item.id);
        } catch (error) {
          failed.add(item.id);
          if (isOffline(error)) {
            offline = true;
            break;
          }
        }
      }
    }
    return { failed: failed.size, offline };
  })().finally(() => {
    running = null;
    notifyState();
  });

  notifyState();
  return running;
}

/** Trae de la nube los avistamientos de esta cuenta que aún no están en este celular (cambio de celular). */
export async function pullMine(ownerUid) {
  let remote;
  try {
    remote = await api.fetchMySightings();
  } catch {
    return; // sin red o sin sesión: no pasa nada, se intenta otra vez después
  }

  for (const item of remote) {
    if (await store.getSighting(item.id)) continue;
    await store.saveSighting({
      ...item,
      ownerUid,
      syncStatus: SYNC.SYNCED,
      syncError: null,
      remoteUpdatedAt: item.updatedAt,
    });
  }
}
