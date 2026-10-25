export const AI_RESULT = {
  OK: 'ok',
  NOT_SURE: 'not_sure',
  BAD_PHOTO: 'bad_photo',
  QUOTA: 'quota',
  UNAVAILABLE: 'unavailable',
  RATE_LIMITED: 'rate_limited',
  DISABLED: 'disabled',
};

export const AI_PRIVACY_KEY = 'biocali:ai-privacy-accepted';

export const AI_OFFLINE_TEXT = 'Necesitas internet';

/** Cuando la IA acierta pero no trae un comentario propio del compañero */
export const AI_OK_TEXT = '¡Creo que ya lo descubrí! Mira lo que encontré:';

/** Lo que dice el compañero al elegir una opción */
export const AI_PICKED_TEXT = '¡Listo, lo anoté!';

export const AI_PRIVACY_TEXT =
  'Para sugerir la especie enviamos solo esta foto, reducida y sin ubicación ni datos tuyos, a la IA de Google. En el plan gratuito Google puede usarla para mejorar sus modelos. Solo se envía cuando tocas el botón.';

export const AI_MESSAGES = {
  [AI_RESULT.QUOTA]: {
    pose: 'triste',
    text: 'Hoy ya no me quedan fuerzas para adivinar. Elige la especie tú o inténtalo más tarde.',
  },
  [AI_RESULT.UNAVAILABLE]: {
    pose: 'triste',
    text: 'No logro ver bien ahora. Inténtalo en un rato.',
    retry: true,
  },
  [AI_RESULT.NOT_SURE]: {
    pose: 'piensa',
    text: 'No sé qué es… Puedes buscarla tú con el buscador de especies.',
  },
  [AI_RESULT.BAD_PHOTO]: {
    pose: 'piensa',
    text: 'No veo bien al animal; prueba con otra foto más cerca.',
  },
  [AI_RESULT.RATE_LIMITED]: {
    pose: 'triste',
    text: 'Por hoy ya hicimos muchas adivinanzas, vuelve mañana.',
  },
  [AI_RESULT.DISABLED]: {
    pose: 'triste',
    text: 'La identificación con IA no está disponible por ahora.',
  },
};

export const aiMessageFor = (status) => AI_MESSAGES[status] ?? AI_MESSAGES[AI_RESULT.UNAVAILABLE];

export const NO_SUGGESTIONS_STATUSES = [
  AI_RESULT.QUOTA,
  AI_RESULT.UNAVAILABLE,
  AI_RESULT.NOT_SURE,
  AI_RESULT.BAD_PHOTO,
  AI_RESULT.RATE_LIMITED,
  AI_RESULT.DISABLED,
];
