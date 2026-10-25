import { request } from './api';

/** Perfil público de otra persona: nombre, compañero, bio, intereses y cuántos avistamientos públicos tiene. */
export async function getPublicProfile(uid) {
  const { profile } = await request(`/users/${encodeURIComponent(uid)}/public`);
  return profile;
}
