import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext';
import * as authService from '../services/authService';
import {
  getTokens,
  isTransient,
  keepSessionAlive,
  restoreTokens,
  setSessionExpiredHandler,
  setTokenListener,
  setTokens,
} from '../services/api';
import { cancelLocalNotifications, teardownNotifications } from '../services/pushNotifications';
import * as storage from '../services/storage';
import { STORAGE_KEYS } from '../helpers/constants';
import { getEntryPath } from '../helpers/general';

/**
 * Estado de sesión de toda la app.
 *  status: 'loading' (restaurando) | 'guest' (sin sesión) | 'authenticated'
 */
export default function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [introSeen, setIntroSeen] = useState(false);
  const [tutorialDone, setTutorialDone] = useState(false);

  const clearSession = useCallback(async () => {
    cancelLocalNotifications().catch(() => {}); // sin sesión no deben seguir llegando recordatorios
    setTokens(null);
    await storage.removeItem(STORAGE_KEYS.tokens);
    await storage.removeItem(STORAGE_KEYS.profile);
    setUser(null);
    setTutorialDone(false);
    setStatus('guest');
  }, []);

  // Deja la sesión lista y devuelve la ruta a la que corresponde ir
  const hydrate = useCallback(
    async (profile) => {
      const done = (await storage.getItem(STORAGE_KEYS.tutorialDone(profile.uid))) === true;
      setTutorialDone(done);
      setUser(profile);
      setStatus('authenticated');
      return getEntryPath({ status: 'authenticated', introSeen, user: profile, tutorialDone: done });
    },
    [introSeen]
  );

  // Al abrir la app: restaura la sesión guardada
  useEffect(() => {
    let cancelled = false;
    setTokenListener((tokens) => storage.setItem(STORAGE_KEYS.tokens, tokens));
    setSessionExpiredHandler(() => {
      clearSession();
    });

    (async () => {
      const [seen, saved, cached] = await Promise.all([
        storage.getItem(STORAGE_KEYS.introSeen),
        storage.getItem(STORAGE_KEYS.tokens),
        storage.getItem(STORAGE_KEYS.profile),
      ]);
      if (cancelled) return;
      setIntroSeen(seen === true);
      if (!saved?.refreshToken) {
        setStatus('guest');
        return;
      }
      restoreTokens(saved);

      if (cached?.uid) {
        await hydrate(cached);
        authService
          .fetchMe()
          .then((profile) => {
            if (!cancelled) setUser(profile);
          })
          .catch(async (error) => {
            if (cancelled || isTransient(error)) return;
            await clearSession();
          });
        return;
      }

      try {
        const profile = await authService.fetchMe();
        if (!cancelled) await hydrate(profile);
      } catch (error) {
        if (cancelled) return;
        if (isTransient(error)) {
          setTokens(null);
          setStatus('guest');
        } else {
          await clearSession();
        }
      }
    })();

    return () => {
      cancelled = true;
      setSessionExpiredHandler(null);
    };
    // solo al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = useCallback(
    async (session) => {
      setTokens(session.tokens);
      await storage.setItem(STORAGE_KEYS.tokens, getTokens());
      await storage.setItem(STORAGE_KEYS.profile, session.user);
      return hydrate(session.user);
    },
    [hydrate]
  );

  const login = useCallback(async (credentials) => startSession(await authService.login(credentials)), [startSession]);
  const register = useCallback(async (data) => startSession(await authService.register(data)), [startSession]);

  const logout = useCallback(async () => {
    // Primero se quita este celular de las notificaciones (necesita la sesión); si tarda, no se espera más de 3 s
    await Promise.race([teardownNotifications().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
    authService.logout().catch(() => {}); // el servidor invalida tokens; si no hay red, igual cerramos aquí
    await clearSession();
  }, [clearSession]);

  const markIntroSeen = useCallback(() => {
    setIntroSeen(true);
    storage.setItem(STORAGE_KEYS.introSeen, true);
  }, []);

  const completeTutorial = useCallback(() => {
    setTutorialDone(true);
    if (user) storage.setItem(STORAGE_KEYS.tutorialDone(user.uid), true);
  }, [user]);

  useEffect(() => {
    if (status === 'authenticated' && user) storage.setItem(STORAGE_KEYS.profile, user);
  }, [status, user]);

  useEffect(() => {
    if (status !== 'authenticated') return undefined;
    const run = () => {
      keepSessionAlive();
    };
    const onVisible = () => {
      if (!document.hidden) run();
    };
    const timer = setInterval(run, 5 * 60 * 1000);
    window.addEventListener('online', run);
    document.addEventListener('visibilitychange', onVisible);
    run();
    return () => {
      clearInterval(timer);
      window.removeEventListener('online', run);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [status]);

  const value = useMemo(
    () => ({
      status,
      user,
      introSeen,
      entryPath: getEntryPath({ status, introSeen, user, tutorialDone }),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      applyProfile: setUser,
      markIntroSeen,
      completeTutorial,
    }),
    [status, user, introSeen, tutorialDone, login, register, logout, markIntroSeen, completeTutorial]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
