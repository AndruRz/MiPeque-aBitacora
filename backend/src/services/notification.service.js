import crypto from 'node:crypto';
import { admin, getDb, getMessaging } from '../config/firebase.js';
import {
  ANDROID_CHANNEL,
  COLLECTIONS,
  DEFAULT_NOTIFICATION_PREFS,
  NOTIFICATION_TYPES,
  PREF_BY_TYPE,
  USER_STATUS,
} from '../utils/constants.js';
import { notFound } from '../utils/AppError.js';
import * as userService from './user.service.js';

/**
 * Notificaciones:
 *  - Bandeja:      users/{uid}/notifications/{id} = { type, title, body, data, read, createdAt }
 *  - Dispositivos: devices/{sha1(token)} = { uid, token, platform, updatedAt }  (el token pertenece a una sola persona)
 *  - Preferencias: users/{uid}.notificationPrefs
 * Cada notificación se guarda en la bandeja y además se envía como push (FCM) a los celulares de la persona.
 * Sin índices compuestos: solo se ordena por createdAt dentro de la subcolección o se filtra por un campo.
 */
const FCM_COLOR = '#58CC02';
const DEAD_TOKEN_CODES = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token']);
const BROADCAST_PAGE = 50;

const userDoc = (uid) => getDb().collection(COLLECTIONS.USERS).doc(uid);
const inbox = (uid) => userDoc(uid).collection('notifications');
const devices = () => getDb().collection(COLLECTIONS.DEVICES);
const tokenId = (token) => crypto.createHash('sha1').update(token).digest('hex');
const now = () => admin.firestore.FieldValue.serverTimestamp();

/** Recorta un texto largo para el cuerpo de la notificación. */
export const snippet = (text, max = 100) => {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

const toApi = (doc) => {
  const data = doc.data();
  return {
    id: doc.id,
    type: data.type,
    title: data.title,
    body: data.body,
    data: data.data ?? {},
    read: Boolean(data.read),
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
  };
};

// ---------- Preferencias ----------

export async function getPreferences(uid) {
  const snap = await userDoc(uid).get();
  return { ...DEFAULT_NOTIFICATION_PREFS, ...(snap.data()?.notificationPrefs ?? {}) };
}

export async function updatePreferences(uid, changes) {
  await userDoc(uid).set({ notificationPrefs: changes, updatedAt: now() }, { merge: true });
  return getPreferences(uid);
}

// ---------- Dispositivos ----------

export async function registerDevice(uid, { token, platform }) {
  await devices().doc(tokenId(token)).set({ uid, token, platform, updatedAt: now() });
}

export async function unregisterDevice(uid, token) {
  const ref = devices().doc(tokenId(token));
  const snap = await ref.get();
  if (snap.exists && snap.data().uid === uid) await ref.delete();
}

async function tokensOf(uid) {
  const snap = await devices().where('uid', '==', uid).get();
  return snap.docs.map((doc) => doc.data().token);
}

// ---------- Bandeja ----------

export async function listNotifications(uid, { limit = 20, before } = {}) {
  let query = inbox(uid).orderBy('createdAt', 'desc');
  if (before) {
    const cursor = await inbox(uid).doc(before).get();
    if (cursor.exists) query = query.startAfter(cursor);
  }
  const snap = await query.limit(limit + 1).get();
  const page = snap.docs.slice(0, limit);
  return {
    items: page.map(toApi),
    hasMore: snap.docs.length > limit,
    nextBefore: page.length > 0 ? page[page.length - 1].id : null,
  };
}

export async function unreadCount(uid) {
  const snap = await inbox(uid).where('read', '==', false).count().get();
  return snap.data().count;
}

export async function markRead(uid, { ids, all }) {
  let refs;
  if (all) {
    const snap = await inbox(uid).where('read', '==', false).limit(400).get();
    refs = snap.docs.map((doc) => doc.ref);
  } else {
    const snaps = await getDb().getAll(...ids.map((id) => inbox(uid).doc(id)));
    refs = snaps.filter((snap) => snap.exists).map((snap) => snap.ref);
  }
  if (refs.length === 0) return { updated: 0 };

  const batch = getDb().batch();
  refs.forEach((ref) => batch.update(ref, { read: true }));
  await batch.commit();
  return { updated: refs.length };
}

export async function removeNotification(uid, id) {
  const ref = inbox(uid).doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw notFound('Esa notificación ya no existe');
  await ref.delete();
}

// ---------- Envío ----------

const toStringMap = (values) =>
  Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [key, String(value)])
  );

async function sendPush(uid, { id, type, title, body, data }) {
  const tokens = await tokensOf(uid);
  if (tokens.length === 0) return { sent: 0, failed: 0, devices: 0 };

  const response = await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: toStringMap({ ...data, type, notificationId: id }),
    android: {
      priority: 'high',
      notification: { channelId: ANDROID_CHANNEL, color: FCM_COLOR },
    },
  });

  // Tokens que ya no sirven (app desinstalada, token renovado): se borran para no insistir
  const dead = [];
  response.responses.forEach((result, index) => {
    if (!result.success && DEAD_TOKEN_CODES.has(result.error?.code)) dead.push(tokens[index]);
    else if (!result.success) console.warn(`[notificaciones] FCM falló: ${result.error?.code} ${result.error?.message}`);
  });
  await Promise.all(dead.map((token) => devices().doc(tokenId(token)).delete().catch(() => {})));

  return { sent: response.successCount, failed: response.failureCount, devices: tokens.length };
}

/**
 * Guarda la notificación en la bandeja de la persona y la envía como push.
 * Respeta sus preferencias (comentarios / avisos). Un fallo del push no pierde la notificación de la bandeja.
 */
export async function notify(uid, { type, title, body, data = {} }) {
  const prefKey = PREF_BY_TYPE[type];
  if (prefKey) {
    const prefs = await getPreferences(uid);
    if (prefs[prefKey] === false) return { delivered: false, reason: 'disabled' };
  }

  const ref = inbox(uid).doc();
  await ref.set({ type, title, body, data, read: false, createdAt: now() });

  let push = { sent: 0, failed: 0, devices: 0 };
  try {
    push = await sendPush(uid, { id: ref.id, type, title, body, data });
  } catch (error) {
    console.warn(`[notificaciones] No se pudo enviar el push a ${uid}: ${error.message}`);
  }
  return { delivered: true, id: ref.id, push };
}

/** Notificación de prueba para la propia persona. Con `delay` se envía tras unos segundos (para probar con la app cerrada). */
export async function sendTest(uid, { delay = 0 } = {}) {
  const payload = {
    type: NOTIFICATION_TYPES.TEST,
    title: '🔔 ¡Funciona!',
    body: 'Así te llegarán los avisos de Mi Pequeña Bitácora.',
    data: { route: '/app/notificaciones' },
  };
  if (delay > 0) {
    setTimeout(() => {
      notify(uid, payload).catch((error) => console.warn(`[notificaciones] Prueba falló: ${error.message}`));
    }, delay * 1000);
    return { scheduled: true, delay };
  }
  return { scheduled: false, ...(await notify(uid, payload)) };
}

/** Aviso general (panel de administración): a todas las cuentas activas. */
export async function broadcast({ title, body }) {
  let cursor;
  let recipients = 0;
  let pushed = 0;

  do {
    const { items, nextCursor } = await userService.listUsers({ limit: BROADCAST_PAGE, startAfter: cursor });
    const active = items.filter((user) => user.status !== USER_STATUS.BLOCKED);
    const results = await Promise.allSettled(
      active.map((user) =>
        notify(user.uid, { type: NOTIFICATION_TYPES.ANNOUNCEMENT, title, body, data: { route: '/app/notificaciones' } })
      )
    );
    for (const result of results) {
      if (result.status !== 'fulfilled' || !result.value.delivered) continue;
      recipients += 1;
      pushed += result.value.push.sent > 0 ? 1 : 0;
    }
    cursor = nextCursor;
  } while (cursor);

  return { recipients, pushed };
}
