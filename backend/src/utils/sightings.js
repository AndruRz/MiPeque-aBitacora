/** Reglas compartidas de los avistamientos. */
export const VISIBILITY = Object.freeze({
  PRIVATE: 'private', // solo la persona (guardado en su cuenta)
  PUBLIC: 'public', // lo ve la comunidad y tiene foro
});
// Nota: "Solo en este celular" nunca llega al servidor, por eso no existe aquí.

export const IDENTIFICATION_STATUS = Object.freeze({
  UNKNOWN: 'unknown',
  MANUAL: 'manual',
  AI_SUGGESTED: 'ai_suggested',
  CONFIRMED: 'confirmed',
});

export const MAX_PHOTOS = 3;

// Especies cuya ubicación pública se difumina (mismo criterio que iNaturalist: amenazadas)
const PROTECTED_CODES = ['VU', 'EN', 'CR', 'EW'];
export const isProtectedCode = (code) => PROTECTED_CODES.includes(code);

// Tamaño de la cuadrícula de difuminado, en grados (0.2° ≈ 22 km)
const CELL_DEGREES = 0.2;
const round4 = (value) => Math.round(value * 1e4) / 1e4;

/** Devuelve el centro de la celda de 0.2° donde cae el punto: nadie puede deducir el sitio exacto. */
export function obscureLocation({ lat, lng }) {
  const snap = (value) => round4((Math.floor(value / CELL_DEGREES) + 0.5) * CELL_DEGREES);
  return { lat: snap(lat), lng: snap(lng) };
}
