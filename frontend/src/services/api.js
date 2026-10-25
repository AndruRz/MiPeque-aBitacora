/**
 * Cliente HTTP del backend (Express). Respuestas: { ok: true, data } | { ok: false, error }.
 * - Adjunta el idToken en Authorization.
 * - Si el token expiró, lo renueva una sola vez (aunque fallen varias peticiones a la vez) y reintenta.
 * - Si la sesión ya no se puede renovar, avisa a AuthProvider para cerrar sesión.
 */
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const TIMEOUT_MS = 15000;
const RENEWABLE_CODES = ['TOKEN_EXPIRED', 'INVALID_TOKEN'];

export class ApiError extends Error {
  constructor(code, message, { status = 0, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

let tokens = null;
let onTokensChange = null;
let onSessionExpired = null;
let refreshing = null;

export const setTokens = (value) => {
  tokens = value;
};
export const setTokenListener = (fn) => {
  onTokensChange = fn;
};
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn;
};

async function send(path, { method = 'GET', body, token, timeoutMs = TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    const message =
      error?.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder. Inténtalo de nuevo.'
        : 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
    throw new ApiError('NETWORK', message);
  } finally {
    clearTimeout(timer);
  }

  const json = await response.json().catch(() => null);
  if (response.ok && json?.ok) return json.data;

  const error = json?.error;
  throw new ApiError(error?.code || `HTTP_${response.status}`, error?.message || 'Ocurrió un error inesperado.', {
    status: response.status,
    details: error?.details,
  });
}

function renewSession() {
  refreshing ??= send('/auth/refresh', { method: 'POST', body: { refreshToken: tokens.refreshToken } })
    .then((session) => {
      tokens = session.tokens;
      onTokensChange?.(session.tokens);
      return session;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function request(path, { auth = true, ...options } = {}) {
  try {
    return await send(path, { ...options, token: auth ? tokens?.idToken : undefined });
  } catch (error) {
    const unauthorized = auth && error instanceof ApiError && error.status === 401;
    if (!unauthorized) throw error;

    if (RENEWABLE_CODES.includes(error.code) && tokens?.refreshToken) {
      try {
        await renewSession();
      } catch (renewError) {
        if (renewError.code === 'NETWORK') throw renewError; // sin internet no es motivo para cerrar sesión
        onSessionExpired?.();
        throw error;
      }
      return send(path, { ...options, token: tokens.idToken });
    }

    onSessionExpired?.(); // TOKEN_REVOKED u otro 401 sin remedio
    throw error;
  }
}
