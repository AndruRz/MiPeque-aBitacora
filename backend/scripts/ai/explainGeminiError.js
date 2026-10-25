import { GEMINI_ERROR } from '../../src/services/ai/gemini/gemini.error.js';

export function explainGeminiError(error) {
  if (error.kind === GEMINI_ERROR.QUOTA) {
    const wait = error.retryAfterMs ? ` Google pide esperar ${Math.ceil(error.retryAfterMs / 1000)} s.` : '';
    return `Cuota agotada (429).${wait} La conexión funciona, solo se acabó el cupo del plan gratuito.`;
  }
  if (error.kind === GEMINI_ERROR.CONFIG) {
    if (/no longer available/i.test(error.message)) return `Ese modelo ya no está disponible para cuentas nuevas. Pon en backend/.env el que sugiere Google, por ejemplo GEMINI_VISION_MODEL=gemini-3.8-flash. Detalle: ${error.message}`;
    if (error.httpStatus === 404) return `El modelo no existe para tu llave (404). Cambia GEMINI_VISION_MODEL. Detalle: ${error.message}`;
    if (error.httpStatus === 400 && /api key/i.test(error.message)) return `La llave no es válida (400). Detalle: ${error.message}`;
    if (error.httpStatus === 403) return `La llave no tiene permiso o la API no está habilitada (403). Detalle: ${error.message}`;
    return `Error de configuración (HTTP ${error.httpStatus}). Detalle: ${error.message}`;
  }
  if (error.kind === GEMINI_ERROR.UNAVAILABLE) return `Gemini no respondió o falló (${error.message}).`;
  return error.message;
}
