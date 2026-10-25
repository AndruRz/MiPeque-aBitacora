import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext';
import * as authService from '../services/authService';
import { setSessionExpiredHandler, setTokenListener, setTokens } from '../services/api';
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
    setTokens(null);
    await storage.removeItem(STORAGE_KEYS.tokens);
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
      const [seen, saved] = await Promise.all([
        storage.getItem(STORAGE_KEYS.introSeen),
        storage.getItem(STORAGE_KEYS.tokens),
      ]);
      if (cancelled) return;
      setIntroSeen(seen === true);
      if (!saved?.idToken) {
        setStatus('guest');
        return;
      }
      setTokens(saved);
      try {
        const profile = await authService.fetchMe();
        if (!cancelled) await hydrate(profile);
      } catch (error) {
        if (cancelled) return;
        if (error.code === 'NETWORK') {
          setTokens(null); // sin internet: pide login, pero no borra la sesión guardada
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
      await storage.setItem(STORAGE_KEYS.tokens, session.tokens);
      return hydrate(session.user);
    },
    [hydrate]
  );

  const login = useCallback(async (credentials) => startSession(await authService.login(credentials)), [startSession]);
  const register = useCallback(async (data) => startSession(await authService.register(data)), [startSession]);

  const logout = useCallback(async () => {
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
