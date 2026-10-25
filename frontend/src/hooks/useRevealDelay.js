import { useEffect, useState } from 'react';

/**
 * Devuelve true cuando pasaron `ms` desde que `key` cambió a un valor distinto de null.
 * Sirve para la pausa de "¡lo descubrí!" antes de que el personaje empiece a hablar.
 */
export function useRevealDelay(key, ms) {
  const [readyKey, setReadyKey] = useState(null);

  useEffect(() => {
    if (key === null || key === undefined) return undefined;
    const timer = setTimeout(() => setReadyKey(key), ms);
    return () => clearTimeout(timer);
  }, [key, ms]);

  return key !== null && key !== undefined && readyKey === key;
}
