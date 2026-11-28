import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEFAULT_PREFS, NotificationsContext } from './notificationsContext';
import { friendlyError } from '../helpers/general';
import { SYNC, VISIBILITY } from '../helpers/sightings';
import { useAuth } from '../hooks/useAuth';
import * as service from '../services/notificationService';
import * as push from '../services/pushNotifications';
import { listSightings } from '../services/sightingStore';
import { getItem, setItem } from '../services/storage';

const prefsKey = (uid) => `bitacora.notificationPrefs.${uid}`;

async function countPending(uid) {
  const list = await listSightings(uid);
  return list.filter((item) => item.visibility !== VISIBILITY.DEVICE && item.syncStatus !== SYNC.SYNCED).length;
}

/**
 * Notificaciones de toda la sesión: bandeja, contador, preferencias, permiso y push/locales del celular.
 * Va una sola vez en UserRoutes; no hace nada hasta que el perfil esté terminado.
 */
export default function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const uid = user?.onboardingCompleted === true ? user.uid : null;
  const companionId = user?.companion ?? null;

  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [unread, setUnread] = useState(0);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [permission, setPermission] = useState('unknown');
  const nextBefore = useRef(null);
  const loadedRef = useRef(false);
  const prefsRef = useRef(DEFAULT_PREFS);
  // Cuando cambia el usuario se vacía el estado de la sesión anterior (se ajusta durante el render, sin efecto extra)
  const [stateUid, setStateUid] = useState(uid);
  if (stateUid !== uid) {
    setStateUid(uid);
    setItems([]);
    setHasMore(false);
    setLoaded(false);
    setUnread(0);
    setPrefsLoaded(false);
  }

  // Las preferencias más recientes para los eventos del celular (los refs se actualizan en un efecto, no al renderizar)
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const refreshUnread = useCallback(async () => {
    if (!uid) return;
    try {
      setUnread(await service.fetchUnreadCount());
    } catch {
      // sin red: se queda el número anterior
    }
  }, [uid]);

  const reload = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    setError('');
    try {
      const page = await service.fetchNotifications();
      setItems(page.items);
      setHasMore(page.hasMore);
      nextBefore.current = page.nextBefore;
      loadedRef.current = true;
      setLoaded(true);
      refreshUnread();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [uid, refreshUnread]);

  const loadMore = useCallback(async () => {
    if (!uid || !nextBefore.current || loading) return;
    setLoading(true);
    try {
      const page = await service.fetchNotifications({ before: nextBefore.current });
      setItems((current) => [...current, ...page.items.filter((item) => !current.some((c) => c.id === item.id))]);
      setHasMore(page.hasMore);
      nextBefore.current = page.nextBefore;
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [uid, loading]);

  const markRead = useCallback(
    async (ids) => {
      const fresh = items.filter((item) => ids.includes(item.id) && !item.read).length;
      setItems((current) => current.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item)));
      setUnread((count) => Math.max(0, count - fresh));
      try {
        await service.markRead(ids);
      } finally {
        refreshUnread();
      }
    },
    [items, refreshUnread]
  );

  const markAllRead = useCallback(async () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setUnread(0);
    try {
      await service.markRead(null);
    } finally {
      refreshUnread();
    }
  }, [refreshUnread]);

  const remove = useCallback(
    async (id) => {
      const target = items.find((item) => item.id === id);
      setItems((current) => current.filter((item) => item.id !== id));
      if (target && !target.read) setUnread((count) => Math.max(0, count - 1));
      try {
        await service.removeNotification(id);
      } catch {
        reload();
      }
    },
    [items, reload]
  );

  // Preferencias: primero las guardadas en el celular (sirven sin internet), luego las del servidor
  useEffect(() => {
    loadedRef.current = false;
    if (!uid) return undefined;

    let cancelled = false;
    (async () => {
      refreshUnread();
      const cached = await getItem(prefsKey(uid));
      if (!cancelled && cached) setPrefs({ ...DEFAULT_PREFS, ...cached });
      try {
        const remote = await service.fetchPreferences();
        if (cancelled) return;
        const merged = { ...DEFAULT_PREFS, ...remote };
        setPrefs(merged);
        setItem(prefsKey(uid), merged);
      } catch {
        // sin red: se usan las guardadas
      } finally {
        if (!cancelled) setPrefsLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [uid, refreshUnread]);

  const updatePrefs = useCallback(
    async (changes) => {
      const previous = prefs;
      const next = { ...prefs, ...changes };
      setPrefs(next);
      setItem(prefsKey(uid), next);
      try {
        const saved = { ...DEFAULT_PREFS, ...(await service.savePreferences(changes)) };
        setPrefs(saved);
        setItem(prefsKey(uid), saved);
        return '';
      } catch (e) {
        setPrefs(previous);
        setItem(prefsKey(uid), previous);
        return friendlyError(e);
      }
    },
    [prefs, uid]
  );

  const refreshPermission = useCallback(async () => {
    const status = await push.getPermission();
    setPermission(status);
    if (status === 'granted') push.startPush();
    return status;
  }, []);

  const enablePush = useCallback(async () => {
    const status = await push.requestPermission();
    setPermission(status);
    if (status === 'granted') await push.startPush();
    return status;
  }, []);

  // Lo que hacen los eventos del celular, siempre con las funciones más recientes
  const actions = useRef({});
  useEffect(() => {
    actions.current = { navigate, reload, refreshUnread, markRead };
  });

  // Celular: canales, permiso, token de Firebase y qué hacer al llegar o tocar una notificación
  useEffect(() => {
    if (!uid || !push.isNative) return;

    push.setHandlers({
      onToken: (token) => {
        service.registerDevice({ token, platform: push.platform }).catch(() => {});
      },
      onForeground: (notification) => {
        actions.current.refreshUnread();
        if (loadedRef.current) actions.current.reload();
        push.showForeground({ title: notification.title, body: notification.body, data: notification.data });
      },
      onOpen: (data) => {
        if (data?.notificationId) actions.current.markRead([data.notificationId]).catch(() => {});
        const route = typeof data?.route === 'string' && data.route.startsWith('/app/') ? data.route : '/app/notificaciones';
        actions.current.navigate(route);
      },
    });

    (async () => {
      await push.ensureChannels();
      await refreshPermission();
    })();
  }, [uid, refreshPermission]);

  // Recordatorios locales: se reprograman al abrir la app y cuando cambian las preferencias
  useEffect(() => {
    if (!uid || !prefsLoaded || permission === 'unknown') return;
    push.scheduleRoutine({ prefs, companionId });
  }, [uid, prefsLoaded, permission, prefs, companionId]);

  // Abrir / salir de la app
  useEffect(() => {
    if (!uid) return undefined;

    const onVisible = () => {
      if (!document.hidden) refreshUnread();
    };
    document.addEventListener('visibilitychange', onVisible);

    const stop = push.onAppActive(async (isActive) => {
      if (isActive) {
        push.cancelPendingReminder();
        push.scheduleRoutine({ prefs: prefsRef.current, companionId });
        refreshUnread();
      } else if (prefsRef.current.pending) {
        push.schedulePendingReminder(await countPending(uid));
      }
    });

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      stop();
    };
  }, [uid, companionId, refreshUnread]);

  const value = useMemo(
    () => ({
      items,
      hasMore,
      loading,
      loaded,
      error,
      unread,
      prefs,
      prefsLoaded,
      permission,
      isNative: push.isNative,
      reload,
      loadMore,
      markRead,
      markAllRead,
      remove,
      updatePrefs,
      refreshPermission,
      enablePush,
      sendTest: service.sendTest,
    }),
    [
      items,
      hasMore,
      loading,
      loaded,
      error,
      unread,
      prefs,
      prefsLoaded,
      permission,
      reload,
      loadMore,
      markRead,
      markAllRead,
      remove,
      updatePrefs,
      refreshPermission,
      enablePush,
    ]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
