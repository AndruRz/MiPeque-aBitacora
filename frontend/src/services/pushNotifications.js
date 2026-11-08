import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { getCompanion } from '../helpers/companions';
import { CURIOSITIES } from '../helpers/curiosities';
import { missionFor } from '../helpers/missions';
import * as notificationService from './notificationService';
import { getItem, removeItem, setItem } from './storage';

/**
 * Notificaciones del celular (Capacitor). En el navegador todo esto no hace nada.
 *  - Push (FCM): comentarios y avisos; el servidor las envía.
 *  - Locales: se programan aquí (curiosidad del día, recordatorio de la misión, avistamientos sin subir).
 * Ids de las locales: 1001-1007 curiosidades · 2001 recordatorio · 2002 pendientes · 4000+ avisos en primer plano.
 */
export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform();

const TOKEN_KEY = 'bitacora.pushToken';
export const CHANNELS = { push: 'general', local: 'recordatorios' }; // 'general' debe coincidir con ANDROID_CHANNEL del backend
const IDS = { curiosity: 1000, reminder: 2001, pending: 2002, foreground: 4000 };
const CURIOSITY_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const REMINDER_AFTER_DAYS = 3;
const PENDING_AFTER_MS = 2 * 60 * 60 * 1000;

// ---------- Permiso y canales ----------

/** 'granted' | 'denied' | 'prompt' | 'unsupported' (navegador) */
export async function getPermission() {
  if (!isNative) return 'unsupported';
  try {
    const { display } = await LocalNotifications.checkPermissions();
    if (display === 'granted') return 'granted';
    return display === 'denied' ? 'denied' : 'prompt';
  } catch {
    return 'denied';
  }
}

export async function requestPermission() {
  if (!isNative) return 'unsupported';
  try {
    await LocalNotifications.requestPermissions();
  } catch {
    // se devuelve el estado real abajo
  }
  return getPermission();
}

/** Android 8+: las notificaciones necesitan un canal. Cada uno se puede silenciar por separado en los ajustes del celular. */
export async function ensureChannels() {
  if (!isNative || platform !== 'android') return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNELS.push,
      name: 'Avisos',
      description: 'Comentarios en tus avistamientos y avisos de la app',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    await LocalNotifications.createChannel({
      id: CHANNELS.local,
      name: 'Recordatorios',
      description: 'Curiosidad del día, misión y avistamientos sin subir',
      importance: 3,
      visibility: 1,
    });
  } catch (error) {
    console.warn('[notificaciones] No se pudieron crear los canales:', error);
  }
}

// ---------- Push (FCM) ----------

let handlers = { onToken: null, onForeground: null, onOpen: null };
let listening = false;

/** Quien usa esto (NotificationsProvider) dice qué hacer cuando llega un token, un push con la app abierta o un toque. */
export const setHandlers = (next) => {
  handlers = { ...handlers, ...next };
};

async function listen() {
  if (listening) return;
  listening = true;
  await PushNotifications.addListener('registration', async ({ value }) => {
    await setItem(TOKEN_KEY, value);
    handlers.onToken?.(value);
  });
  await PushNotifications.addListener('registrationError', (error) => console.warn('[push] No se pudo registrar:', error));
  await PushNotifications.addListener('pushNotificationReceived', (notification) => handlers.onForeground?.(notification));
  await PushNotifications.addListener('pushNotificationActionPerformed', (action) =>
    handlers.onOpen?.(action.notification?.data ?? {})
  );
  await LocalNotifications.addListener('localNotificationActionPerformed', (action) =>
    handlers.onOpen?.(action.notification?.extra ?? {})
  );
}

/** Pide el token a Firebase; llega por el evento "registration" y se envía al servidor. */
export async function startPush() {
  if (!isNative) return;
  try {
    await listen();
    await PushNotifications.register();
  } catch (error) {
    console.warn('[push] No se pudo iniciar:', error);
  }
}

/** Android no muestra los push con la app abierta: se muestra como notificación local. */
export async function showForeground({ title, body, data }) {
  if (!isNative) return;
  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: IDS.foreground + (Date.now() % 100000),
          title: title || 'Mi Pequeña Bitácora',
          body: body || '',
          channelId: CHANNELS.push,
          extra: data ?? {},
          schedule: { at: new Date(Date.now() + 300) },
        },
      ],
    });
  } catch (error) {
    console.warn('[notificaciones] No se pudo mostrar el aviso:', error);
  }
}

// ---------- Locales ----------

async function cancelWhere(match) {
  const { notifications } = await LocalNotifications.getPending();
  const mine = notifications.filter((item) => match(item.id));
  if (mine.length) await LocalNotifications.cancel({ notifications: mine.map(({ id }) => ({ id })) });
}

export async function cancelLocalNotifications() {
  if (!isNative) return;
  try {
    await cancelWhere(() => true);
  } catch {
    // nada pendiente
  }
}

/** Próxima vez que sean las `hour` en punto (hoy si falta más de un minuto, si no mañana) + `plusDays`. */
function nextAt(hour, plusDays = 0) {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  if (date.getTime() <= Date.now() + 60000) date.setDate(date.getDate() + 1);
  date.setDate(date.getDate() + plusDays);
  return date;
}

/**
 * Programa lo diario según las preferencias. Se vuelve a llamar cada vez que se abre la app:
 *  - curiosidad: una por día durante 7 días (cada uso de la app renueva la cola).
 *  - recordatorio: queda a los 3 días; como se reprograma al abrir, solo suena si pasaron 3 días sin entrar.
 */
export async function scheduleRoutine({ prefs, companionId }) {
  if (!isNative) return;
  try {
    await cancelWhere(
      (id) => (id > IDS.curiosity && id <= IDS.curiosity + CURIOSITY_DAYS) || id === IDS.reminder
    );
    if ((await getPermission()) !== 'granted') return;

    const hour = Number.isInteger(prefs.hour) ? prefs.hour : 9;
    const notifications = [];

    if (prefs.daily) {
      const offset = Math.floor(Date.now() / DAY_MS);
      for (let day = 0; day < CURIOSITY_DAYS; day += 1) {
        const { hook } = CURIOSITIES[(offset + day) % CURIOSITIES.length];
        notifications.push({
          id: IDS.curiosity + 1 + day,
          title: '🌿 Curiosidad del día',
          body: hook,
          largeBody: hook,
          channelId: CHANNELS.local,
          schedule: { at: nextAt(hour, day), allowWhileIdle: true },
          extra: { route: '/app/home' },
        });
      }
    }

    if (prefs.reminders) {
      const companion = getCompanion(companionId);
      notifications.push({
        id: IDS.reminder,
        title: `${companion?.name ?? 'Lin'} te extraña`,
        body: `Misión de hoy: ${missionFor(companionId).title}.`,
        channelId: CHANNELS.local,
        schedule: { at: nextAt(hour, REMINDER_AFTER_DAYS - 1), allowWhileIdle: true },
        extra: { route: '/app/bitacora/nuevo' },
      });
    }

    if (notifications.length) await LocalNotifications.schedule({ notifications });
  } catch (error) {
    console.warn('[notificaciones] No se pudieron programar:', error);
  }
}

/** Al salir de la app con avistamientos sin subir: aviso a las 2 horas (se cancela si la persona vuelve). */
export async function schedulePendingReminder(count) {
  if (!isNative || count < 1) return;
  try {
    if ((await getPermission()) !== 'granted') return;
    await LocalNotifications.schedule({
      notifications: [
        {
          id: IDS.pending,
          title: 'Tus avistamientos esperan internet',
          body:
            count === 1
              ? 'Tienes 1 avistamiento sin subir. Abre la app con conexión y se sube solo.'
              : `Tienes ${count} avistamientos sin subir. Abre la app con conexión y se suben solos.`,
          channelId: CHANNELS.local,
          schedule: { at: new Date(Date.now() + PENDING_AFTER_MS), allowWhileIdle: true },
          extra: { route: '/app/bitacora' },
        },
      ],
    });
  } catch (error) {
    console.warn('[notificaciones] No se pudo programar el aviso de pendientes:', error);
  }
}

export async function cancelPendingReminder() {
  if (!isNative) return;
  try {
    await cancelWhere((id) => id === IDS.pending);
  } catch {
    // nada pendiente
  }
}

/** Avisa cuando la app pasa a segundo plano (false) o vuelve a primer plano (true). Devuelve una función para dejar de escuchar. */
export function onAppActive(callback) {
  if (!isNative) return () => {};
  let removed = false;
  let handle = null;
  App.addListener('appStateChange', ({ isActive }) => callback(isActive)).then((listener) => {
    if (removed) listener.remove();
    else handle = listener;
  });
  return () => {
    removed = true;
    handle?.remove();
  };
}

// ---------- Cierre de sesión ----------

/** Al cerrar sesión: quita este celular del servidor, borra el token de Firebase y cancela lo programado. */
export async function teardownNotifications() {
  if (!isNative) return;
  await cancelLocalNotifications();
  const token = await getItem(TOKEN_KEY);
  if (token) await notificationService.unregisterDevice(token).catch(() => {});
  await removeItem(TOKEN_KEY);
  try {
    await PushNotifications.unregister();
  } catch {
    // ya estaba sin registrar
  }
}
