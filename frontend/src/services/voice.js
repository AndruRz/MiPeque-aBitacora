import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

/**
 * La voz de los compañeros. Usa la voz que ya trae el celular (gratis, sin internet, sin cuota):
 *  - en la app instalada (Android/iOS) → plugin @capacitor-community/text-to-speech
 *  - en el navegador (pruebas en localhost) → speechSynthesis
 * Todos suenan con la misma voz del teléfono; cambian el tono (pitch) y la velocidad (rate).
 * Afina estos números de oído: pitch más alto = más agudo, rate más alto = más rápido.
 */
export const VOICE_PROFILES = {
  oso: { pitch: 0.7, rate: 0.85 }, // Bruno
  zorro: { pitch: 1.0, rate: 1.0 }, // Rufo
  rana: { pitch: 1.35, rate: 1.15 }, // Pepa
  colibri: { pitch: 1.6, rate: 1.1 }, // Iris
  lin: { pitch: 1.15, rate: 1.0 }, // Lin
};

const DEFAULT_PROFILE = { pitch: 1, rate: 1 };
const LANG_PREFERENCE = ['es-CO', 'es-419', 'es-MX', 'es-US', 'es-ES'];

const normalizeLang = (lang) => String(lang ?? '').replace('_', '-');
const isNative = () => Capacitor.isNativePlatform();
const hasWebSpeech = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

export const isVoiceAvailable = () => isNative() || hasWebSpeech();
export const voiceProfile = (companionId) => VOICE_PROFILES[companionId] ?? DEFAULT_PROFILE;

// ---- celular (plugin) ----

let nativeLang = null;

async function pickNativeLang() {
  if (nativeLang) return nativeLang;
  try {
    const { languages } = await TextToSpeech.getSupportedLanguages();
    const available = languages.map(normalizeLang);
    nativeLang =
      LANG_PREFERENCE.find((lang) => available.includes(lang)) ??
      available.find((lang) => lang.toLowerCase().startsWith('es')) ??
      'es-ES';
  } catch {
    nativeLang = 'es-ES';
  }
  return nativeLang;
}

// ---- navegador ----

const pending = new Set(); // se guardan para que el navegador no los recoja antes de terminar

function pickWebVoice() {
  const voices = window.speechSynthesis.getVoices();
  for (const lang of LANG_PREFERENCE) {
    const found = voices.find((voice) => normalizeLang(voice.lang) === lang);
    if (found) return found;
  }
  return voices.find((voice) => voice.lang.toLowerCase().startsWith('es')) ?? null;
}

function speakWeb(text, { pitch, rate }) {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickWebVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : 'es-CO';
    utterance.pitch = pitch;
    utterance.rate = rate;
    const done = () => {
      pending.delete(utterance);
      resolve();
    };
    utterance.onend = done;
    utterance.onerror = done;
    pending.add(utterance);
    synth.speak(utterance);
  });
}

// ---- API ----

let current = 0;

/** Dice el texto con la voz del compañero. Termina cuando acaba de hablar (o si se cortó o no hay voz). */
export async function speak(text, companionId) {
  const call = ++current;
  if (!text || !isVoiceAvailable()) return;
  const { pitch, rate } = voiceProfile(companionId);

  try {
    if (isNative()) {
      const lang = await pickNativeLang();
      if (call !== current) return;
      await TextToSpeech.speak({ text, lang, rate, pitch, volume: 1.0, category: 'ambient' });
    } else {
      await speakWeb(text, { pitch, rate });
    }
  } catch {
    // sin voz disponible: el texto sigue en pantalla
  }
}

export async function stop() {
  current += 1;
  try {
    if (isNative()) await TextToSpeech.stop();
    else if (hasWebSpeech()) window.speechSynthesis.cancel();
  } catch {
    // nada que detener
  }
}

/**
 * iPhone/Safari solo deja hablar después de que la persona toca algo. Llámala dentro de un toque
 * (por ejemplo "Preguntarle a Bruno") para que la voz pueda sonar cuando llegue la respuesta, unos segundos después.
 */
export function unlockVoice() {
  if (isNative() || !hasWebSpeech()) return;
  const utterance = new SpeechSynthesisUtterance(' ');
  utterance.volume = 0;
  window.speechSynthesis.speak(utterance);
}
