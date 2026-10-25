import { getAuth } from '../config/firebase.js';
import { unauthorized } from '../utils/AppError.js';
import { ROLES } from '../utils/constants.js';

/**
 * Exige un ID token de Firebase válido en el header:  Authorization: Bearer <idToken>
 * Con checkRevoked=true, un logout o un bloqueo de cuenta invalidan el token de inmediato.
 */
export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw unauthorized('Falta el token de autenticación');
    }

    const decoded = await getAuth().verifyIdToken(token, true);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      role: decoded.role || ROLES.USER,
    };
    next();
  } catch (error) {
    if (error.code === 'auth/id-token-expired') {
      return next(unauthorized('El token expiró', 'TOKEN_EXPIRED'));
    }
    if (error.code === 'auth/id-token-revoked') {
      return next(unauthorized('La sesión fue cerrada', 'TOKEN_REVOKED'));
    }
    if (error.code?.startsWith?.('auth/')) {
      return next(unauthorized('Token no válido', 'INVALID_TOKEN'));
    }
    return next(error);
  }
}
