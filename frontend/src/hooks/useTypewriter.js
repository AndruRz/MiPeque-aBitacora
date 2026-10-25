import { useEffect, useState } from 'react';
import { speakingDuration } from './useSpeakingPose';

const FRAME_MS = 40;

/**
 * Revela el texto poco a poco, durando lo mismo que la boca (sin voz) o lo que tarda la voz del celular (con voz).
 * Si la voz termina antes, muestra todo el texto de una vez (`finished`).
 * Devuelve { shown, rest, finished }: `rest` es lo que falta, para reservar su espacio y que no salte el diseño.
 */
export function useTypewriter(text, { voiced = false, rate = 1, finished: voiceFinished = false } = {}) {
  const [progress, setProgress] = useState({ text: null, count: 0 });

  useEffect(() => {
    if (!text || voiceFinished) return undefined;
    const total = Math.max(voiced ? speakingDuration(text, rate) : speakingDuration(text), FRAME_MS);
    const startedAt = performance.now();
    const timer = setInterval(() => {
      const count = Math.min(text.length, Math.ceil(((performance.now() - startedAt) / total) * text.length));
      setProgress({ text, count });
      if (count >= text.length) clearInterval(timer);
    }, FRAME_MS);
    return () => clearInterval(timer);
  }, [text, voiced, rate, voiceFinished]);

  if (!text) return { shown: '', rest: '', finished: false };
  if (voiceFinished) return { shown: text, rest: '', finished: true };
  const count = progress.text === text ? progress.count : 0;
  return { shown: text.slice(0, count), rest: text.slice(count), finished: count >= text.length };
}
