import { admin, getAuth, getDb } from '../config/firebase.js';
import { COLLECTIONS, ROLES, USER_STATUS } from '../utils/constants.js';
import { notFound } from '../utils/AppError.js';

const users = () => getDb().collection(COLLECTIONS.USERS);

/** Convierte Timestamps de Firestore a ISO para el frontend. */
function serialize(doc) {
  if (!doc) return null;
  const out = { ...doc };
  for (const key of ['createdAt', 'updatedAt', 'lastLoginAt']) {
    if (out[key]?.toDate) out[key] = out[key].toDate().toISOString();
  }
  return out;
}

export async function createProfile({ uid, email, displayName, role = ROLES.USER }) {
  const now = admin.firestore.FieldValue.serverTimestamp();
  const profile = {
    uid,
    email,
    displayName,
    photoURL: null,
    bio: '',
    age: null,
    companion: null,
    interests: [],
    onboardingCompleted: false,
    role,
    status: USER_STATUS.ACTIVE,
    stats: { sightings: 0, comments: 0 },
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };
  await users().doc(uid).set(profile);
  return getProfile(uid);
}

export async function getProfile(uid) {
  const snap = await users().doc(uid).get();
  return snap.exists ? serialize(snap.data()) : null;
}

export async function getProfileOrFail(uid) {
  const profile = await getProfile(uid);
  if (!profile) throw notFound('Perfil de usuario no encontrado');
  return profile;
}

export async function touchLastLogin(uid) {
  await users().doc(uid).set({ lastLoginAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
}

export async function updateProfile(uid, { displayName, bio, photoURL, age, companion, interests, onboardingCompleted }) {
  const changes = {};
  if (displayName !== undefined) changes.displayName = displayName;
  if (bio !== undefined) changes.bio = bio;
  if (photoURL !== undefined) changes.photoURL = photoURL;
  if (age !== undefined) changes.age = age;
  if (companion !== undefined) changes.companion = companion;
  if (interests !== undefined) changes.interests = interests;
  if (onboardingCompleted !== undefined) changes.onboardingCompleted = onboardingCompleted;

  if (displayName !== undefined || photoURL !== undefined) {
    await getAuth().updateUser(uid, {
      ...(displayName !== undefined && { displayName }),
      ...(photoURL !== undefined && { photoURL }),
    });
  }
  await users()
    .doc(uid)
    .set({ ...changes, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
  return getProfileOrFail(uid);
}

/** Listado paginado por fecha de creación (panel de administración). */
export async function listUsers({ limit = 20, startAfter } = {}) {
  let query = users().orderBy('createdAt', 'desc').limit(limit);
  if (startAfter) {
    const cursor = await users().doc(startAfter).get();
    if (cursor.exists) query = query.startAfter(cursor);
  }
  const snap = await query.get();
  const items = snap.docs.map((d) => serialize(d.data()));
  return { items, nextCursor: items.length === limit ? items[items.length - 1].uid : null };
}

export async function setRole(uid, role) {
  await getProfileOrFail(uid);
  await getAuth().setCustomUserClaims(uid, { role });
  await users().doc(uid).set({ role, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
  // Obliga a que el usuario renueve su token y reciba el nuevo rol.
  await getAuth().revokeRefreshTokens(uid);
  return getProfileOrFail(uid);
}

export async function setStatus(uid, status) {
  await getProfileOrFail(uid);
  const blocked = status === USER_STATUS.BLOCKED;
  await getAuth().updateUser(uid, { disabled: blocked });
  if (blocked) await getAuth().revokeRefreshTokens(uid);
  await users().doc(uid).set({ status, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
  return getProfileOrFail(uid);
}
