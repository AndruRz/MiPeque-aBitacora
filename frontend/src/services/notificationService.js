import { request } from './api';

/** Bandeja de notificaciones, preferencias y dispositivos (push). */
export const fetchNotifications = ({ before, limit = 20 } = {}) =>
  request(`/notifications?limit=${limit}${before ? `&before=${encodeURIComponent(before)}` : ''}`);

export const fetchUnreadCount = async () => (await request('/notifications/unread-count')).count;

export const markRead = (ids) => request('/notifications/read', { method: 'POST', body: ids ? { ids } : { all: true } });

export const removeNotification = (id) => request(`/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const fetchPreferences = async () => (await request('/notifications/preferences')).preferences;

export const savePreferences = async (changes) =>
  (await request('/notifications/preferences', { method: 'PUT', body: changes })).preferences;

export const registerDevice = ({ token, platform }) =>
  request('/notifications/devices', { method: 'POST', body: { token, platform } });

export const unregisterDevice = (token) => request('/notifications/devices/remove', { method: 'POST', body: { token } });

/** delay: segundos antes de enviarla (para probar con la app en segundo plano). */
export const sendTest = (delay = 0) => request('/notifications/test', { method: 'POST', body: { delay } });

/** Solo administración: aviso para todas las cuentas. */
export const sendBroadcast = ({ title, body }) =>
  request('/admin/notifications/broadcast', { method: 'POST', body: { title, body }, timeoutMs: 60000 });
