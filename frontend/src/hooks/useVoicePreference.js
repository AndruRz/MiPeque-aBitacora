import { useEffect, useSyncExternalStore } from 'react';
import { getItem, setItem } from '../services/storage';

const VOICE_KEY = 'biocali:voice-enabled';

// Un solo estado para toda la app: lo que cambias en Perfil se refleja al instante en la pantalla negra.
let state = { loaded: false, enabled: null }; // enabled: null = todavía no decidió
let loading = null;
const listeners = new Set();

const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => state;

function load() {
  if (loading) return;
  loading = getItem(VOICE_KEY).then((value) => {
    state = { loaded: true, enabled: typeof value === 'boolean' ? value : null };
    emit();
  });
}

function setEnabled(value) {
  state = { loaded: true, enabled: value === true };
  emit();
  setItem(VOICE_KEY, state.enabled);
}

/** loaded: ya se leyó el celular · decided: ya respondió la pregunta de la voz · enabled: quiere escuchar */
export function useVoicePreference() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);

  useEffect(() => {
    load();
  }, []);

  return {
    loaded: snapshot.loaded,
    decided: snapshot.enabled !== null,
    enabled: snapshot.enabled === true,
    setEnabled,
  };
}
