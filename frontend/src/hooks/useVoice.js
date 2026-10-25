import { useEffect, useState } from 'react';
import { isVoiceAvailable, speak, stop, voiceProfile } from '../services/voice';
import { speakingDuration } from './useSpeakingPose';
import { useVoicePreference } from './useVoicePreference';

/**
 * Hace que el compañero diga `text` en voz alta (si la persona activó la voz y el celular puede).
 * Devuelve { voiced, finished, rate }:
 *  - voiced: la voz está sonando para este texto → la boca y las letras siguen a la voz
 *  - finished: ya terminó de hablar
 * Al cambiar el texto o cerrar la pantalla, se calla sola.
 */
export function useVoice(text, companionId) {
  const { enabled } = useVoicePreference();
  const [doneText, setDoneText] = useState(null);
  const { rate } = voiceProfile(companionId);
  const voiced = enabled && Boolean(text) && isVoiceAvailable();

  useEffect(() => {
    if (!voiced) return undefined;
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setDoneText(text);
    };

    speak(text, companionId).then(finish);
    // Si el celular nunca avisa que terminó, se da por terminado para no dejar la pantalla esperando
    const fallback = setTimeout(finish, speakingDuration(text, rate) * 1.6 + 3000);

    return () => {
      cancelled = true;
      clearTimeout(fallback);
      stop();
    };
  }, [voiced, text, companionId, rate]);

  return { voiced, finished: voiced && doneText === text, rate };
}
