import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Nosotros from './pages/Nosotros';

// Router mínimo por hash (sin dependencias, funciona en cualquier hosting estático).
//   #/nosotros  -> página Nosotros
//   cualquier otro (#que-es, #inicio, vacío) -> Home
type Route = 'home' | 'nosotros';

const getRoute = (): Route => (window.location.hash.startsWith('#/nosotros') ? 'nosotros' : 'home');

export default function App() {
  const [route, setRoute] = useState<Route>(getRoute);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Al cambiar de página: título y posición de scroll.
  useEffect(() => {
    document.title =
      route === 'nosotros'
        ? 'Nosotros | Mi Pequeña Bitácora'
        : 'Mi Pequeña Bitácora | Explora, registra y aprende con Lin';

    const id = decodeURIComponent(window.location.hash.slice(1));
    if (route === 'home' && id && !id.startsWith('/')) {
      // Venimos de otra página con un ancla (#que-es, #empieza...): bajar hasta ella.
      window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [route]);

  return route === 'nosotros' ? <Nosotros /> : <Home />;
}
