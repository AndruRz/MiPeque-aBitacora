import { createHash } from 'node:crypto';
import { getDb } from '../../config/firebase.js';
import { env } from '../../config/env.js';
import { COLLECTIONS } from '../../utils/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const FIRESTORE_RETRY_MS = 60 * 1000;
const MEMORY_LIMIT = 500;

const memory = new Map();
const inFlight = new Map();
let firestoreBlockedUntil = 0;

const docIdFor = (key) => createHash('sha1').update(key).digest('hex');

function readMemory(key) {
  const entry = memory.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt < Date.now()) {
    memory.delete(key);
    return undefined;
  }
  return entry.value;
}

function writeMemory(key, value, ttlMs) {
  if (memory.size >= MEMORY_LIMIT) memory.delete(memory.keys().next().value);
  memory.set(key, { value, expiresAt: Date.now() + ttlMs });
}

async function readFirestore(key) {
  if (Date.now() < firestoreBlockedUntil) return undefined;
  try {
    const snapshot = await getDb().collection(COLLECTIONS.SPECIES_CACHE).doc(docIdFor(key)).get();
    if (!snapshot.exists) return undefined;
    const { payload, expiresAt } = snapshot.data();
    if (expiresAt < Date.now()) return undefined;
    return JSON.parse(payload);
  } catch (error) {
    firestoreBlockedUntil = Date.now() + FIRESTORE_RETRY_MS;
    console.warn(`[species-cache] Firestore no disponible: ${error.message}`);
    return undefined;
  }
}

async function writeFirestore(key, value, ttlMs) {
  if (Date.now() < firestoreBlockedUntil) return;
  try {
    await getDb()
      .collection(COLLECTIONS.SPECIES_CACHE)
      .doc(docIdFor(key))
      .set({ key, payload: JSON.stringify(value), expiresAt: Date.now() + ttlMs, savedAt: new Date().toISOString() });
  } catch (error) {
    firestoreBlockedUntil = Date.now() + FIRESTORE_RETRY_MS;
    console.warn(`[species-cache] No se pudo guardar en Firestore: ${error.message}`);
  }
}

export async function cached(key, { ttlDays, persist = true }, loader) {
  const ttlMs = (ttlDays ?? env.species.cacheDays) * DAY_MS;

  const fromMemory = readMemory(key);
  if (fromMemory !== undefined) return fromMemory;

  if (inFlight.has(key)) return inFlight.get(key);

  const task = (async () => {
    if (persist) {
      const fromStore = await readFirestore(key);
      if (fromStore !== undefined) {
        writeMemory(key, fromStore, ttlMs);
        return fromStore;
      }
    }
    const value = await loader();
    writeMemory(key, value, ttlMs);
    if (persist && value !== null && value !== undefined) writeFirestore(key, value, ttlMs);
    return value;
  })().finally(() => inFlight.delete(key));

  inFlight.set(key, task);
  return task;
}
