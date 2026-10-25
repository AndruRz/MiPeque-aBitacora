import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * El Admin SDK no puede verificar contraseñas. Para el login real usamos la API REST
 * de Firebase Authentication (la misma que usa el SDK web), con la apiKey pública del proyecto.
 */
const IDENTITY_URL = 'https://identitytoolkit.googleapis.com/v1';
const SECURETOKEN_URL = 'https://securetoken.googleapis.com/v1';

const ERROR_MAP = {
  EMAIL_NOT_FOUND: [401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos'],
  INVALID_PASSWORD: [401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos'],
  INVALID_LOGIN_CREDENTIALS: [401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos'],
  USER_DISABLED: [403, 'USER_DISABLED', 'Esta cuenta está bloqueada'],
  TOO_MANY_ATTEMPTS_TRY_LATER: [429, 'TOO_MANY_ATTEMPTS', 'Demasiados intentos. Intenta más tarde'],
  TOKEN_EXPIRED: [401, 'INVALID_REFRESH_TOKEN', 'La sesión expiró, inicia sesión de nuevo'],
  INVALID_REFRESH_TOKEN: [401, 'INVALID_REFRESH_TOKEN', 'La sesión expiró, inicia sesión de nuevo'],
  USER_NOT_FOUND: [401, 'INVALID_REFRESH_TOKEN', 'La sesión expiró, inicia sesión de nuevo'],
};

function toAppError(firebaseMessage = '') {
  // Algunos mensajes vienen como "TOO_MANY_ATTEMPTS_TRY_LATER : Access to this account..."
  const key = firebaseMessage.split(' ')[0];
  const mapped = ERROR_MAP[key];
  if (mapped) return new AppError(...mapped);
  return new AppError(502, 'FIREBASE_AUTH_ERROR', 'No se pudo completar la operación con Firebase');
}

async function request(url, { json, form } = {}) {
  const response = await fetch(`${url}?key=${env.firebase.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' },
    body: form ? new URLSearchParams(form) : JSON.stringify(json),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw toAppError(data?.error?.message);
  return data;
}

export async function signInWithPassword(email, password) {
  const data = await request(`${IDENTITY_URL}/accounts:signInWithPassword`, {
    json: { email, password, returnSecureToken: true },
  });
  return {
    uid: data.localId,
    idToken: data.idToken,
    refreshToken: data.refreshToken,
    expiresIn: Number(data.expiresIn),
  };
}

export async function exchangeRefreshToken(refreshToken) {
  const data = await request(`${SECURETOKEN_URL}/token`, {
    form: { grant_type: 'refresh_token', refresh_token: refreshToken },
  });
  return {
    uid: data.user_id,
    idToken: data.id_token,
    refreshToken: data.refresh_token,
    expiresIn: Number(data.expires_in),
  };
}

export async function sendPasswordResetEmail(email) {
  await request(`${IDENTITY_URL}/accounts:sendOobCode`, {
    json: { requestType: 'PASSWORD_RESET', email },
  });
}
