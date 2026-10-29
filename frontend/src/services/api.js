/**
 * Cliente HTTP del backend (Express). Respuestas: { ok: true, data } | { ok: false, error }.
 * - Adjunta el idToken en Authorization.
 * - Si el token expiró, lo renueva una sola vez (aunque fallen varias peticiones a la vez) y reintenta.
 * - Si la sesión ya no se puede renovar, avisa a AuthProvider para cerrar sesión.
 */
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const TIMEOUT_MS = 15000;
const WAKE_TIMEOUT_MS = 60000;
const RENEWABLE_CODES = ['TOKEN_EXPIRED', 'INVALID_TOKEN'];
const RENEW_MARGIN_MS = 5 * 60 * 1000;
const RETRY_STATUSES = [502, 503, 504];
const RETRY_DELAYS_MS = [2000, 5000];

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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const withExpiry = (value) =>
  value && !value.expiresAt && value.expiresIn ? { ...value, expiresAt: Date.now() + value.expiresIn * 1000 } : value;

export const isTransient = (error) =>
  !(error instanceof ApiError) || error.code === 'NETWORK' || error.status === 0 || error.status === 429 || error.status >= 500;

export const setTokens = (value) => {
  tokens = withExpiry(value);
};
export const restoreTokens = (value) => {
  tokens = value && !value.expiresAt ? { ...value, expiresAt: 0 } : value;
};
export const getTokens = () => tokens;
export const setTokenListener = (fn) => {
  onTokensChange = fn;
};
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn;
};

async function attempt(path, { method = 'GET', body, token, timeoutMs = TIMEOUT_MS } = {}) {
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

async function send(path, options = {}) {
  for (let index = 0; ; index += 1) {
    try {
      return await attempt(path, options);
    } catch (error) {
      const again = options.retry === true && index < RETRY_DELAYS_MS.length && RETRY_STATUSES.includes(error?.status);
      if (!again) throw error;
      await sleep(RETRY_DELAYS_MS[index]);
    }
  }
}

function renewSession() {
  if (!tokens?.refreshToken) return Promise.reject(new ApiError('NO_SESSION', 'No hay una sesión para renovar.', { status: 401 }));
  refreshing ??= send('/auth/refresh', {
    method: 'POST',
    body: { refreshToken: tokens.refreshToken },
    timeoutMs: WAKE_TIMEOUT_MS,
    retry: true,
  })
    .then((session) => {
      tokens = withExpiry(session.tokens);
      onTokensChange?.(tokens);
      return session;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const expiresSoon = () => Boolean(tokens?.refreshToken) && (tokens.expiresAt ?? 0) - Date.now() < RENEW_MARGIN_MS;

async function renewIfNeeded() {
  if (!expiresSoon()) return;
  try {
    await renewSession();
  } catch (error) {
    if (isTransient(error)) return;
    onSessionExpired?.();
    throw error;
  }
}

export async function keepSessionAlive() {
  if (!expiresSoon()) return;
  try {
    await renewSession();
  } catch (error) {
    if (!isTransient(error)) onSessionExpired?.();
  }
}

export async function request(path, { auth = true, ...options } = {}) {
  if (auth) await renewIfNeeded();
  try {
    return await send(path, { ...options, token: auth ? tokens?.idToken : undefined });
  } catch (error) {
    const unauthorized = auth && error instanceof ApiError && error.status === 401;
    if (!unauthorized) throw error;

    if (RENEWABLE_CODES.includes(error.code) && tokens?.refreshToken) {
      try {
        await renewSession();
      } catch (renewError) {
        if (isTransient(renewError)) throw renewError;
        onSessionExpired?.();
        throw error;
      }
      return send(path, { ...options, token: tokens.idToken });
    }

    onSessionExpired?.(); // TOKEN_REVOKED u otro 401 sin remedio
    throw error;
  }
}
