import { useEffect, useState } from 'react';
import { getCurrentPosition } from '../services/deviceCapture';

/**
 * Dónde está la persona: primero el GPS; si no hay permiso o señal, el lugar de su último avistamiento.
 *  lastKnown: { lat, lng } del avistamiento más reciente con ubicación (o null)
 * Devuelve { zone: { lat, lng, source: 'gps' | 'last' } | null, resolving }
 */
export function useMyZone(lastKnown) {
  const [gps, setGps] = useState({ done: false, position: null });

  useEffect(() => {
    let active = true;
    getCurrentPosition()
      .then((position) => active && setGps({ done: true, position }))
      .catch(() => active && setGps({ done: true, position: null }));
    return () => {
      active = false;
    };
  }, []);

  if (gps.position) return { zone: { lat: gps.position.lat, lng: gps.position.lng, source: 'gps' }, resolving: false };
  if (!gps.done) return { zone: null, resolving: true };
  if (lastKnown) return { zone: { lat: lastKnown.lat, lng: lastKnown.lng, source: 'last' }, resolving: false };
  return { zone: null, resolving: false };
}
