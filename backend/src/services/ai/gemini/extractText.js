import { GEMINI_ERROR, GeminiError } from './gemini.error.js';

export function extractText(body) {
  const blockReason = body?.promptFeedback?.blockReason;
  if (blockReason) {
    throw new GeminiError(GEMINI_ERROR.BLOCKED, `Gemini bloqueó la petición (${blockReason})`);
  }

  const candidate = body?.candidates?.[0];
  const text = candidate?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';

  if (!text) {
    const reason = candidate?.finishReason ?? 'sin contenido';
    throw new GeminiError(GEMINI_ERROR.BLOCKED, `Gemini no devolvió texto (${reason})`);
  }
  return text;
}
