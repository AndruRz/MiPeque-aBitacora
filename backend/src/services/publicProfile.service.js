import { getDb } from '../config/firebase.js';
import { COLLECTIONS } from '../utils/constants.js';
import { notFound } from '../utils/AppError.js';
import { VISIBILITY } from '../utils/sightings.js';
import { getProfile } from './user.service.js';

/**
 * Lo que cualquier persona con sesión puede ver de otra (por ejemplo, de quien publicó un avistamiento).
 * Solo datos pensados para ser públicos: NO incluye correo, edad, rol ni estado de la cuenta.
 */
export async function getPublicProfile(uid) {
  const profile = await getProfile(uid);
  if (!profile) throw notFound('No encontramos a esta persona');

  // Solo se cuentan los públicos: el total real incluiría los privados y delataría su existencia
  const counted = await getDb()
    .collection(COLLECTIONS.SIGHTINGS)
    .where('ownerUid', '==', uid)
    .where('visibility', '==', VISIBILITY.PUBLIC)
    .count()
    .get();

  return {
    uid: profile.uid,
    displayName: profile.displayName,
    photoURL: profile.photoURL ?? null,
    companion: profile.companion ?? null,
    bio: profile.bio ?? '',
    interests: profile.interests ?? [],
    memberSince: profile.createdAt ?? null,
    publicSightings: counted.data().count,
  };
}
