import { getAuth } from '../config/firebase.js';
import { AppError, conflict, forbidden } from '../utils/AppError.js';
import { ROLES, USER_STATUS } from '../utils/constants.js';
import * as firebaseRest from './firebaseRest.service.js';
import * as userService from './user.service.js';

function sessionPayload(tokens, user) {
  return {
    user,
    tokens: {
      idToken: tokens.idToken,
      refreshToken: tokens.refreshToken,
      expiresIn: tokens.expiresIn,
    },
  };
}

/** Registro real: usuario en Firebase Auth + rol en custom claims + perfil en Firestore. */
export async function register({ displayName, email, password }) {
  let created;
  try {
    created = await getAuth().createUser({ email, password, displayName });
  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
      throw conflict('Ya existe una cuenta con este correo');
    }
    if (error.code === 'auth/invalid-password' || error.code === 'auth/weak-password') {
      throw new AppError(400, 'WEAK_PASSWORD', 'La contraseña no cumple los requisitos');
    }
    throw error;
  }

  try {
    await getAuth().setCustomUserClaims(created.uid, { role: ROLES.USER });
    const profile = await userService.createProfile({
      uid: created.uid,
      email: created.email,
      displayName,
    });
    // Inicia sesión después de fijar los claims para que el token ya incluya el rol.
    const tokens = await firebaseRest.signInWithPassword(email, password);
    await userService.touchLastLogin(created.uid);
    return sessionPayload(tokens, profile);
  } catch (error) {
    // Evita dejar una cuenta a medias si algo falló después de crearla.
    await getAuth().deleteUser(created.uid).catch(() => {});
    throw error;
  }
}

export async function login({ email, password }) {
  const tokens = await firebaseRest.signInWithPassword(email, password);
  const profile = await userService.getProfileOrFail(tokens.uid);

  if (profile.status === USER_STATUS.BLOCKED) {
    throw new AppError(403, 'USER_BLOCKED', 'Esta cuenta está bloqueada');
  }

  await userService.touchLastLogin(tokens.uid);
  return sessionPayload(tokens, profile);
}

export async function refresh({ refreshToken }) {
  const tokens = await firebaseRest.exchangeRefreshToken(refreshToken);
  const profile = await userService.getProfileOrFail(tokens.uid);
  if (profile.status === USER_STATUS.BLOCKED) throw forbidden('Esta cuenta está bloqueada');
  return sessionPayload(tokens, profile);
}

/** Cierra la sesión en todos los dispositivos invalidando los refresh tokens. */
export async function logout(uid) {
  await getAuth().revokeRefreshTokens(uid);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Cambia la contraseña de quien tiene la sesión abierta:
 *  1. comprueba la contraseña actual, 2. guarda la nueva, 3. cierra la sesión en los demás dispositivos
 *  y 4. devuelve tokens nuevos para que este dispositivo siga con la sesión abierta.
 */
export async function changePassword(uid, { currentPassword, newPassword }) {
  const { email } = await getAuth().getUser(uid);

  try {
    await firebaseRest.signInWithPassword(email, currentPassword);
  } catch (error) {
    if (error.code === 'INVALID_CREDENTIALS') {
      throw new AppError(400, 'WRONG_PASSWORD', 'La contraseña actual no es correcta');
    }
    throw error;
  }

  try {
    await getAuth().updateUser(uid, { password: newPassword });
  } catch (error) {
    if (error.code === 'auth/invalid-password' || error.code === 'auth/weak-password') {
      throw new AppError(400, 'WEAK_PASSWORD', 'La contraseña no cumple los requisitos');
    }
    throw error;
  }

  await getAuth().revokeRefreshTokens(uid);
  // Firebase marca la revocación con precisión de segundos: los tokens nuevos deben nacer después
  await sleep(1100);
  const tokens = await firebaseRest.signInWithPassword(email, newPassword);
  return sessionPayload(tokens, null).tokens;
}

/**
 * Responde igual exista o no el correo, para no revelar qué cuentas están registradas.
 */
export async function forgotPassword({ email }) {
  try {
    await firebaseRest.sendPasswordResetEmail(email);
  } catch (error) {
    if (error.code === 'FIREBASE_AUTH_ERROR') throw error;
    // EMAIL_NOT_FOUND y similares se ignoran a propósito.
  }
}
