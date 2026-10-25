/**
 * Almacenamiento LOCAL de la bitácora (IndexedDB). Aquí vive todo avistamiento primero:
 *  - sightings: un registro por avistamiento (datos + estado de sincronización)
 *  - photos:    los archivos de las fotos ("<idFoto>:full" y "<idFoto>:thumb"), aparte para que las listas sean ligeras
 *
 * Es el único archivo que sabe cómo se guarda en el celular. Si algún día las fotos se pasan a
 * @capacitor/filesystem, solo cambian savePhoto / getPhoto / hasPhoto.
 * Las operaciones de lectura y escritura de un mismo registro van en una sola transacción.
 */
const DB_NAME = 'biocali-bitacora';
const DB_VERSION = 1;
const SIGHTINGS = 'sightings';
const PHOTOS = 'photos';
const KINDS = ['full', 'thumb'];

let dbPromise = null;
const listeners = new Set();

function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Este dispositivo no permite guardar la bitácora sin conexión.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore(SIGHTINGS, { keyPath: 'id' }).createIndex('ownerUid', 'ownerUid');
      db.createObjectStore(PHOTOS, { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });
  return dbPromise;
}

const asPromise = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/** Corre `work(tx)` y resuelve cuando la transacción termina de verdad (no solo cuando se pidió). */
async function inTransaction(stores, mode, work) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('No se pudo guardar en este celular.'));
    Promise.resolve(work(tx)).then(
      (value) => {
        result = value;
      },
      (error) => {
        reject(error);
        try {
          tx.abort();
        } catch {
          // ya estaba cerrada
        }
      }
    );
  });
}

const photoKey = (photoId, kind) => `${photoId}:${kind}`;

function notify() {
  listeners.forEach((listener) => listener());
}

/** Avisa cada vez que algo cambia (las pantallas se actualizan solas). Devuelve la función para dejar de escuchar. */
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function getSighting(id) {
  return (await inTransaction(SIGHTINGS, 'readonly', (tx) => asPromise(tx.objectStore(SIGHTINGS).get(id)))) ?? null;
}

export function listSightings(ownerUid) {
  return inTransaction(SIGHTINGS, 'readonly', (tx) => asPromise(tx.objectStore(SIGHTINGS).index('ownerUid').getAll(ownerUid)));
}

export async function saveSighting(sighting) {
  await inTransaction(SIGHTINGS, 'readwrite', (tx) => asPromise(tx.objectStore(SIGHTINGS).put(sighting)));
  notify();
  return sighting;
}

/** Lee, transforma y guarda un avistamiento en una sola transacción (nadie pisa los cambios de nadie). */
export async function updateSighting(id, updater) {
  const next = await inTransaction(SIGHTINGS, 'readwrite', async (tx) => {
    const store = tx.objectStore(SIGHTINGS);
    const current = await asPromise(store.get(id));
    if (!current) return null;
    const updated = updater(current);
    await asPromise(store.put(updated));
    return updated;
  });
  if (next) notify();
  return next;
}

export async function removeSighting(id) {
  await inTransaction([SIGHTINGS, PHOTOS], 'readwrite', async (tx) => {
    const sightings = tx.objectStore(SIGHTINGS);
    const photos = tx.objectStore(PHOTOS);
    const current = await asPromise(sightings.get(id));
    const deletions = [asPromise(sightings.delete(id))];
    for (const photo of current?.photos ?? []) {
      for (const kind of KINDS) deletions.push(asPromise(photos.delete(photoKey(photo.id, kind))));
    }
    await Promise.all(deletions);
  });
  notify();
}

export function savePhoto(photoId, { full, thumb }) {
  return inTransaction(PHOTOS, 'readwrite', (tx) => {
    const store = tx.objectStore(PHOTOS);
    return Promise.all([
      asPromise(store.put({ key: photoKey(photoId, 'full'), blob: full })),
      asPromise(store.put({ key: photoKey(photoId, 'thumb'), blob: thumb })),
    ]);
  });
}

/** Foto guardada en este celular (Blob) o null si no está (por ejemplo, el avistamiento vino de otro celular). */
export async function getPhoto(photoId, kind = 'full') {
  const row = await inTransaction(PHOTOS, 'readonly', (tx) => asPromise(tx.objectStore(PHOTOS).get(photoKey(photoId, kind))));
  return row?.blob ?? null;
}

export async function hasPhoto(photoId) {
  const key = await inTransaction(PHOTOS, 'readonly', (tx) => asPromise(tx.objectStore(PHOTOS).getKey(photoKey(photoId, 'full'))));
  return key !== undefined;
}
