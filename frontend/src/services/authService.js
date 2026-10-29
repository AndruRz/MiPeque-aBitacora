import { STORAGE_KEYS } from '../helpers/constants';
import { getTokens, request, setTokens } from './api';
import { setItem } from './storage';

export const register = ({ displayName, email, password }) =>
  request('/auth/register', { method: 'POST', body: { displayName, email, password }, auth: false });

export const login = ({ email, password }) =>
  request('/auth/login', { method: 'POST', body: { email, password }, auth: false });

export const fetchMe = async () => (await request('/auth/me', { timeoutMs: 60000, retry: true })).user;

export const logout = () => request('/auth/logout', { method: 'POST' });

/**
 * Cambia la contraseña. El servidor cierra las demás sesiones y devuelve tokens nuevos:
 * se guardan aquí para que este dispositivo siga con la sesión abierta.
 */
export async function changePassword({ currentPassword, newPassword }) {
  const { tokens } = await request('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
  setTokens(tokens);
  await setItem(STORAGE_KEYS.tokens, getTokens());
}

export const updateProfile = async (changes) =>
  (await request('/users/me', { method: 'PATCH', body: changes })).user;
