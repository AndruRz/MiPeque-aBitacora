import { admin, getDb } from '../config/firebase.js';
import { AppError, badRequest, forbidden, notFound } from '../utils/AppError.js';
import { COLLECTIONS, ROLES } from '../utils/constants.js';
import {
  IDENTIFICATION_STATUS,
  VISIBILITY,
  isProtectedCode,
  obscureLocation,
} from '../utils/sightings.js';
import { distanceKm, hasPoint } from '../utils/geo.js';
import * as forum from './forum.service.js';
import { getSpeciesBrief } from './species/species.service.js';
import * as uploads from './upload.service.js';
import * as userService from './user.service.js';

/**
 * Avistamientos en Firestore: sightings/{id}. El id lo crea el celular (uuid), así que guardar
 * es idempotente: reintentar una subida cortada no duplica nada.
 *
 * Solo llegan aquí los avistamientos "private" y "public". Los "solo en este celular" nunca salen del teléfono.
 * Para no necesitar índices compuestos:
 *  - "publicAt" solo existe en los públicos → orderBy('publicAt') ya los filtra.
 *  - los de una persona se piden por ownerUid y se ordenan en memoria (son pocos).
 */
const MAX_MINE = 200;
const MAX_NEAR_SCAN = 300;
const DEFAULT_NEAR_RADIUS_KM = 100;

const sightings = () => getDb().collection(COLLECTIONS.SIGHTINGS);
const iso = (timestamp) => (timestamp?.toDate ? timestamp.toDate().toISOString() : null);

/** Lo que ve cada persona. La ubicación de especies amenazadas se difumina para todos menos para su dueño. */
export function toApi(data, viewerUid) {
  const isOwner = data.ownerUid === viewerUid;
  const hideExact = Boolean(data.location) && Boolean(data.locationProtected) && !isOwner;
  const location = hideExact
    ? { ...data.location, ...obscureLocation(data.location), accuracy: null }
    : (data.location ?? null);
  const identification = data.identification ?? { status: IDENTIFICATION_STATUS.UNKNOWN, source: null, suggestions: [] };

  return {
    id: data.id,
    ownerUid: data.ownerUid,
    authorName: data.authorName,
    companion: data.companion ?? null,
    visibility: data.visibility,
    photos: data.photos ?? [],
    location,
    locationProtected: Boolean(data.locationProtected),
    locationApproximate: hideExact,
    species: data.species ?? null,
    identification: isOwner ? identification : { ...identification, suggestions: [] },
    notes: data.notes ?? '',
    observedAt: iso(data.observedAt),
    createdAt: iso(data.createdAt),
    updatedAt: iso(data.updatedAt),
  };
}

function buildIdentification(input, hasSpecies) {
  const suggestions = input?.suggestions ?? [];
  if (!hasSpecies) return { status: IDENTIFICATION_STATUS.UNKNOWN, source: null, suggestions };

  const status = input && input.status !== IDENTIFICATION_STATUS.UNKNOWN ? input.status : IDENTIFICATION_STATUS.MANUAL;
  const source = input?.source ?? (status === IDENTIFICATION_STATUS.AI_SUGGESTED ? 'ai' : 'user');
  return { status, source, suggestions };
}

export async function upsertSighting(uid, id, input) {
  if (!uploads.isCloudinaryConfigured()) {
    throw new AppError(503, 'UPLOADS_NOT_CONFIGURED', 'La subida de fotos aún no está configurada en el servidor.');
  }
  for (const photo of input.photos) {
    if (!uploads.isOwnPhotoUrl(photo.url, uid, photo.id)) {
      throw badRequest('Una de las fotos no es válida. Vuelve a intentarlo.');
    }
  }

  // La especie siempre se resuelve en el servidor (iNaturalist): del celular solo se acepta el id
  let species = null;
  let conservationCode = null;
  if (input.speciesId) {
    const { summary, conservation } = await getSpeciesBrief(input.speciesId);
    species = {
      id: summary.id,
      scientificName: summary.scientificName,
      commonName: summary.commonName,
      group: summary.group,
      photoUrl: summary.photo?.thumb ?? null,
    };
    conservationCode = conservation?.code ?? null;
  }

  const profile = await userService.getProfile(uid);
  const db = getDb();
  const ref = sightings().doc(id);
  const userRef = db.collection(COLLECTIONS.USERS).doc(uid);
  const { FieldValue, Timestamp } = admin.firestore;

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists && snap.data().ownerUid !== uid) throw forbidden('Este avistamiento no es tuyo');
    const previous = snap.exists ? snap.data() : null;
    const now = FieldValue.serverTimestamp();

    const doc = {
      id,
      ownerUid: uid,
      authorName: profile?.displayName || 'Explorador',
      companion: profile?.companion ?? null,
      visibility: input.visibility,
      photos: input.photos.map(({ id: photoId, url, width, height }) => ({ id: photoId, url, width, height })),
      location: input.location
        ? {
            lat: input.location.lat,
            lng: input.location.lng,
            accuracy: input.location.accuracy ?? null,
            source: input.location.source,
          }
        : null,
      locationProtected: Boolean(input.location) && isProtectedCode(conservationCode),
      species,
      speciesConservation: conservationCode,
      identification: buildIdentification(input.identification, Boolean(species)),
      notes: input.notes,
      observedAt: Timestamp.fromDate(new Date(input.observedAt)),
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
    };
    if (input.visibility === VISIBILITY.PUBLIC) doc.publicAt = previous?.publicAt ?? now;

    tx.set(ref, doc); // reemplazo completo: al volverse privado desaparece publicAt y sale de la comunidad
    if (!previous) tx.set(userRef, { stats: { sightings: FieldValue.increment(1) } }, { merge: true });
  });

  const saved = await ref.get();
  return toApi(saved.data(), uid);
}

export async function getSighting(id, viewerUid) {
  const snap = await sightings().doc(id).get();
  if (!snap.exists) throw notFound('No encontramos ese avistamiento');
  const data = snap.data();
  // Los privados responden 404 (no 403) para no revelar que existen
  if (data.ownerUid !== viewerUid && data.visibility !== VISIBILITY.PUBLIC) throw notFound('No encontramos ese avistamiento');
  return toApi(data, viewerUid);
}

export async function listMine(uid) {
  const snap = await sightings().where('ownerUid', '==', uid).limit(MAX_MINE).get();
  const millis = (data) => data.observedAt?.toMillis?.() ?? 0;
  return snap.docs
    .map((doc) => doc.data())
    .sort((a, b) => millis(b) - millis(a))
    .map((data) => toApi(data, uid));
}

async function listPublicNear(viewerUid, { lat, lng, radiusKm = DEFAULT_NEAR_RADIUS_KM, limit }) {
  const center = { lat, lng };
  const snap = await sightings().orderBy('publicAt', 'desc').limit(MAX_NEAR_SCAN).get();

  const items = snap.docs
    .map((doc) => doc.data())
    .filter((data) => data.visibility === VISIBILITY.PUBLIC)
    .map((data) => toApi(data, viewerUid))
    .filter((item) => item.location && distanceKm(center, item.location) <= radiusKm)
    .slice(0, limit);

  return { items, hasMore: false, nextBefore: null };
}

export async function listPublic(viewerUid, { before, limit, lat, lng, radiusKm }) {
  if (hasPoint({ lat, lng })) return listPublicNear(viewerUid, { lat, lng, radiusKm, limit });

  let query = sightings().orderBy('publicAt', 'desc');
  if (before) {
    const cursor = await sightings().doc(before).get();
    if (cursor.exists) query = query.startAfter(cursor);
  }

  const snap = await query.limit(limit + 1).get();
  const docs = snap.docs.filter((doc) => doc.data().visibility === VISIBILITY.PUBLIC);
  const page = docs.slice(0, limit);

  return {
    items: page.map((doc) => toApi(doc.data(), viewerUid)),
    hasMore: docs.length > limit,
    nextBefore: page.length > 0 ? page[page.length - 1].id : null,
  };
}

export async function deleteSighting(id, user) {
  const ref = sightings().doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw notFound('Ese avistamiento ya no existe');

  const data = snap.data();
  if (data.ownerUid !== user.uid && user.role !== ROLES.ADMIN) throw forbidden('Solo puedes borrar tus propios avistamientos');

  await uploads.destroyPhotos(
    data.ownerUid,
    (data.photos ?? []).map((photo) => photo.id)
  );
  await forum.sightingForum.deleteThread(id).catch((error) => {
    console.warn(`[foro] No se pudo borrar el foro del avistamiento ${id}: ${error.message}`);
  });
  await ref.delete();

  await getDb()
    .collection(COLLECTIONS.USERS)
    .doc(data.ownerUid)
    .set({ stats: { sightings: admin.firestore.FieldValue.increment(-1) } }, { merge: true })
    .catch(() => {});
}

/** El foro solo existe en avistamientos públicos. */
export async function assertPublic(id) {
  const snap = await sightings().doc(id).get();
  if (!snap.exists || snap.data().visibility !== VISIBILITY.PUBLIC) {
    throw notFound('Este avistamiento no tiene foro');
  }
  const { ownerUid, species } = snap.data();
  return { ownerUid, species: species ?? null };
}
