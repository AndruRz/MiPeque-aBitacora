import { useEffect, useState } from 'react';

const BEAT_MS = 2600;

/**
 * Mientras la IA piensa, el personaje alterna entre "piensa" y su pose propia (explora / fotografía / anota / anuncia),
 * como si estuviera a punto de descubrirlo. Devuelve { pose, beat }: `beat` sube con el tiempo para cambiar la frase.
 */
export function useThinkingPose(active) {
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setBeat((value) => value + 1), BEAT_MS);
    return () => {
      clearInterval(timer);
      setBeat(0);
    };
  }, [active]);

  return { pose: beat % 2 === 0 ? 'piensa' : 'accion', beat };
}
