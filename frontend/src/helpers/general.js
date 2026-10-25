/**
 * A dónde debe ir la persona según su estado. Es la única fuente de verdad del flujo:
 *   sin sesión → bienvenida (primera vez) o login
 *   con sesión sin perfil terminado → tutorial → elegir compañero → configurar perfil
 *   con sesión y perfil terminado → home
 */
export function getEntryPath({ status, introSeen, user, tutorialDone }) {
  if (status === 'loading') return null;
  if (status !== 'authenticated' || !user) return introSeen ? '/login' : '/bienvenida';
  if (user.onboardingCompleted === true) return '/app/home';
  if (!tutorialDone) return '/app/tutorial';
  return user.companion ? '/app/perfil-inicial' : '/app/companero';
}

export const firstName = (name = '') => name.trim().split(/\s+/)[0] || '';

export const friendlyError = (error) =>
  error?.message || 'Ocurrió un error inesperado. Inténtalo de nuevo.';

/** Convierte error.details del backend ([{field, message}]) en { campo: mensaje }. */
export function mapApiFieldErrors(error, fields) {
  const out = {};
  if (Array.isArray(error?.details)) {
    for (const detail of error.details) {
      if (fields.includes(detail.field) && !out[detail.field]) out[detail.field] = detail.message;
    }
  }
  return out;
}
