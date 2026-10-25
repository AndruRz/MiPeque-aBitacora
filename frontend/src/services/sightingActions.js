import { emit } from './appEvents';
import { EMPTY_IDENTIFICATION, IDENTIFICATION, SYNC, VISIBILITY, newId } from '../helpers/sightings';
import * as api from './sightingService';
import * as store from './sightingStore';
import { syncAll } from './sightingSync';

/** Lo que hace la persona con sus avistamientos: crear, editar, cambiar quién lo ve y borrar. */

const nowIso = () => new Date().toISOString();
const syncLater = (ownerUid) => {
  syncAll(ownerUid).catch(() => {}); // los errores quedan guardados en el propio avistamiento
};

const uploadedBefore = (sighting) => Boolean(sighting.remoteUpdatedAt) || sighting.photos.some((photo) => photo.remoteUrl);

/** Borra del servidor; si ya no existía (404) da igual. Sin internet explica por qué no se puede. */
async function removeRemote(sighting, offlineMessage) {
  try {
    await api.deleteRemoteSighting(sighting.id);
  } catch (error) {
    if (error.status === 404) return;
    if (error.code === 'NETWORK') throw new Error(offlineMessage, { cause: error });
    throw error;
  }
}

export async function createSighting({ ownerUid, photos, location, species, aiSuggested = false, notes, observedAt, visibility }) {
  const id = newId();
  const now = nowIso();

  const first = (await store.listSightings(ownerUid)).length === 0;
  for (const photo of photos) await store.savePhoto(photo.id, { full: photo.full, thumb: photo.thumb });

  const record = {
    id,
    ownerUid,
    visibility,
    syncStatus: visibility === VISIBILITY.DEVICE ? SYNC.LOCAL : SYNC.PENDING,
    syncError: null,
    remoteUpdatedAt: null,
    photos: photos.map(({ id: photoId, width, height }) => ({ id: photoId, width, height, remoteUrl: null })),
    location,
    locationProtected: false,
    species,
    identification: species
      ? aiSuggested
        ? { status: IDENTIFICATION.AI_SUGGESTED, source: 'ai', suggestions: [] }
        : { status: IDENTIFICATION.MANUAL, source: 'user', suggestions: [] }
      : { ...EMPTY_IDENTIFICATION },
    notes,
    observedAt,
    createdAt: now,
    updatedAt: now,
  };

  await store.saveSighting(record);
  emit('sighting:created', { first });
  if (visibility !== VISIBILITY.DEVICE) syncLater(ownerUid);
  return record;
}

/** Cambia datos del avistamiento (especie, identificación, notas...) y lo deja pendiente de subir si corresponde. */
export async function editSighting(id, changes) {
  const updated = await store.updateSighting(id, (current) => {
    const next = { ...current, ...changes, updatedAt: nowIso(), syncError: null };
    next.syncStatus = next.visibility === VISIBILITY.DEVICE ? SYNC.LOCAL : SYNC.PENDING;
    return next;
  });
  if (updated && updated.visibility !== VISIBILITY.DEVICE) syncLater(updated.ownerUid);
  return updated;
}

/** Elige o quita la especie. Sin especie, la identificación vuelve a "sin identificar". */
export async function setSpecies(sighting, species) {
  if (species) emit('species:set', { speciesId: species.id });
  return editSighting(sighting.id, {
    species,
    identification: species
      ? { status: IDENTIFICATION.MANUAL, source: 'user', suggestions: sighting.identification.suggestions ?? [] }
      : { ...EMPTY_IDENTIFICATION, suggestions: sighting.identification.suggestions ?? [] },
  });
}

export function confirmIdentification(sighting) {
  return editSighting(sighting.id, {
    identification: { ...sighting.identification, status: IDENTIFICATION.CONFIRMED, source: sighting.identification.source ?? 'user' },
  });
}

/** Usa una sugerencia de la IA: queda como "sugerido" hasta que la persona la confirme. */
export function applyAiSuggestion(sighting, suggestion) {
  return editSighting(sighting.id, {
    species: {
      id: suggestion.speciesId,
      scientificName: suggestion.scientificName,
      commonName: suggestion.commonName ?? null,
      group: suggestion.group ?? null,
      photoUrl: suggestion.photo?.thumb ?? null,
    },
    identification: {
      status: IDENTIFICATION.AI_SUGGESTED,
      source: 'ai',
      suggestions: sighting.identification.suggestions ?? [],
    },
  });
}

export async function changeVisibility(sighting, next) {
  if (next === sighting.visibility) return sighting;

  if (next !== VISIBILITY.DEVICE) {
    return editSighting(sighting.id, next === VISIBILITY.PUBLIC ? { visibility: next } : { visibility: next, publishedAnnounced: false });
  }

  // Pasar a "solo en este celular": las fotos tienen que estar aquí, porque se borran de la nube
  const present = await Promise.all(sighting.photos.map((photo) => store.hasPhoto(photo.id)));
  if (present.some((has) => !has)) {
    throw new Error('Algunas fotos de este avistamiento solo están en la nube (se creó en otro celular), así que no puede quedar solo en este.');
  }
  if (uploadedBefore(sighting)) {
    await removeRemote(sighting, 'Necesitas conexión para quitar este avistamiento de tu cuenta.');
  }
  return store.updateSighting(sighting.id, (current) => ({
    ...current,
    visibility: VISIBILITY.DEVICE,
    syncStatus: SYNC.LOCAL,
    syncError: null,
    remoteUpdatedAt: null,
    locationProtected: false,
    photos: current.photos.map((photo) => ({ ...photo, remoteUrl: null })),
    updatedAt: nowIso(),
  }));
}

export async function deleteSighting(sighting) {
  if (sighting.visibility !== VISIBILITY.DEVICE && uploadedBefore(sighting)) {
    await removeRemote(sighting, 'Necesitas conexión para borrar un avistamiento que ya subiste.');
  }
  await store.removeSighting(sighting.id);
}

