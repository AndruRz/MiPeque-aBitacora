import { useEffect, useState } from 'react';

const SWITCH_MS = 220;
const MS_PER_CHAR = 55;
const MAX_MS = 6000;
const VOICE_MS_PER_CHAR = 68; // ritmo aproximado de una voz a velocidad 1

/**
 * Cuánto "habla" el personaje con este texto (ms). La máquina de escribir usa la misma duración.
 * Con `voiceRate` calcula lo que tarda la voz del celular (sin tope); sin él, el ritmo de siempre.
 */
export const speakingDuration = (text, voiceRate) =>
  voiceRate ? (text.length * VOICE_MS_PER_CHAR) / voiceRate : Math.min(MAX_MS, text.length * MS_PER_CHAR);

/**
 * Pose del personaje mientras habla: abre y cierra la boca y al terminar vuelve a `restPose`.
 * Con voz (`voiced`) mueve la boca hasta que la voz termine (`finished`), no por el largo del texto.
 */
export function useSpeakingPose(text, restPose, { voiced = false, finished = false } = {}) {
  const [progress, setProgress] = useState({ text: null, tick: 0 });

  useEffect(() => {
    if (!text || finished) return undefined;
    const ticks = voiced ? Infinity : Math.floor(speakingDuration(text) / SWITCH_MS);
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      setProgress({ text, tick });
      if (tick >= ticks) clearInterval(timer);
    }, SWITCH_MS);
    return () => clearInterval(timer);
  }, [text, voiced, finished]);

  if (!text || finished) return restPose;
  const ticks = voiced ? Infinity : Math.floor(speakingDuration(text) / SWITCH_MS);
  const tick = progress.text === text ? progress.tick : 0;
  if (tick >= ticks) return restPose;
  return tick % 2 === 0 ? 'habla_abierta' : 'habla_cerrada';
}
