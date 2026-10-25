import { useEffect } from 'react';
import { pullMine, syncAll } from '../services/sightingSync';

/**
 * Mantiene la bitácora al día sin que nadie lo pida: al entrar, cuando vuelve internet
 * y cuando la app vuelve a primer plano. Va una sola vez en UserRoutes.
 */
export function useBackgroundSync(user) {
  const uid = user?.onboardingCompleted === true ? user.uid : null;

  useEffect(() => {
    if (!uid) return undefined;

    const run = () => {
      syncAll(uid).catch(() => {});
    };
    const onVisible = () => {
      if (!document.hidden) run();
    };

    pullMine(uid).finally(run);
    window.addEventListener('online', run);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', run);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [uid]);
}
