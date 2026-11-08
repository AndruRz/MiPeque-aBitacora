export const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  BLOCKED: 'blocked',
});

export const COLLECTIONS = Object.freeze({
  USERS: 'users',
  // Próximos apartados:
  SIGHTINGS: 'sightings',
  SPECIES_CACHE: 'speciesCache',
  AI_USAGE: 'aiUsage',
  DEVICES: 'devices', // tokens de notificaciones push: devices/{hash} = { uid, token, platform }
});

export const NOTIFICATION_TYPES = Object.freeze({
  COMMENT: 'comment',
  ANNOUNCEMENT: 'announcement',
  TEST: 'test',
});

/** Preferencias de notificaciones (users/{uid}.notificationPrefs). Las de recordatorio se aplican en el celular. */
export const DEFAULT_NOTIFICATION_PREFS = Object.freeze({
  comments: true,
  announcements: true,
  daily: true,
  reminders: true,
  pending: true,
  hour: 9,
});

/** Qué preferencia apaga cada tipo de notificación que envía el servidor (test no se puede apagar). */
export const PREF_BY_TYPE = Object.freeze({
  [NOTIFICATION_TYPES.COMMENT]: 'comments',
  [NOTIFICATION_TYPES.ANNOUNCEMENT]: 'announcements',
});

/** Canal de Android de los push; el frontend lo crea con este mismo id. */
export const ANDROID_CHANNEL = 'general';
