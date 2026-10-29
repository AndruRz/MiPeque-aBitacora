import { useIonRouter } from '@ionic/react';
import { App } from '@capacitor/app';
import { useEffect, useRef } from 'react';
import { backAction } from '../helpers/navigation';

const PRIORITY = 10;

export function useHardwareBack() {
  const ionRouter = useIonRouter();
  const routerRef = useRef(ionRouter);

  useEffect(() => {
    routerRef.current = ionRouter;
  });

  useEffect(() => {
    let disposed = false;
    let handle = null;

    const onBack = (event) => {
      event.detail.register(PRIORITY, (processNextHandler) => {
        const router = routerRef.current;
        const action = backAction(router.routeInfo?.pathname, router.canGoBack());
        if (action.type === 'default') return processNextHandler();
        if (action.type === 'go') return router.push(action.to, 'back', 'replace');
        return App.exitApp();
      });
    };

    document.addEventListener('ionBackButton', onBack);
    App.addListener('backButton', () => {})
      .then((listener) => {
        if (disposed) listener.remove();
        else handle = listener;
      })
      .catch(() => {});

    return () => {
      disposed = true;
      document.removeEventListener('ionBackButton', onBack);
      handle?.remove();
    };
  }, []);
}
