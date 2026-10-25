import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/**
 * Avisa a Leaflet cuando su contenedor cambia de tamaño (la pantalla termina de animarse, vuelve de
 * segundo plano, gira el celular...). Sin esto el mapa solo carga parte de los cuadros y deja zonas grises.
 */
export default function MapResizer() {
  const map = useMap();

  useEffect(() => {
    const timers = [100, 400, 900].map((delay) => setTimeout(() => map.invalidateSize(), delay));

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(map.getContainer());
    }

    return () => {
      timers.forEach(clearTimeout);
      observer?.disconnect();
    };
  }, [map]);

  return null;
}
