import {
  alertCircleOutline,
  cloudDoneOutline,
  cloudUploadOutline,
  globeOutline,
  lockClosedOutline,
  phonePortraitOutline,
} from 'ionicons/icons';
import { displayName } from './species';

/** Pon en true cuando el backend (services/ai/identification.service.js) ya devuelva sugerencias. */
export const AI_IDENTIFY_ENABLED = false;

export const MAX_PHOTOS = 3;
export const NOTES_MAX_LENGTH = 500;

export const VISIBILITY = { DEVICE: 'device', PRIVATE: 'private', PUBLIC: 'public' };

export const VISIBILITY_OPTIONS = [
  {
    id: VISIBILITY.DEVICE,
    label: 'Solo en este celular',
    hint: 'No sale del dispositivo. Si cambias de celular, no lo tendrás.',
    icon: phonePortraitOutline,
  },
  {
    id: VISIBILITY.PRIVATE,
    label: 'Privado',
    hint: 'Se guarda en tu cuenta y solo tú lo ves. No lo pierdes si cambias de celular.',
    icon: lockClosedOutline,
  },
  {
    id: VISIBILITY.PUBLIC,
    label: 'Público',
    hint: 'Lo ve la comunidad en el mapa y se abre su foro.',
    icon: globeOutline,
  },
];

export const visibilityOption = (id) => VISIBILITY_OPTIONS.find((option) => option.id === id) ?? VISIBILITY_OPTIONS[1];

/** Estado de sincronización de cada avistamiento guardado en el celular. */
export const SYNC = { LOCAL: 'local', PENDING: 'pending', SYNCED: 'synced', ERROR: 'error' };

export const SYNC_LABELS = {
  [SYNC.PENDING]: { label: 'Pendiente de subir', icon: cloudUploadOutline, tone: 'warn' },
  [SYNC.SYNCED]: { label: 'Subido', icon: cloudDoneOutline, tone: 'ok' },
  [SYNC.ERROR]: { label: 'Error al subir', icon: alertCircleOutline, tone: 'error' },
};

export const IDENTIFICATION = {
  UNKNOWN: 'unknown',
  MANUAL: 'manual',
  AI_SUGGESTED: 'ai_suggested',
  CONFIRMED: 'confirmed',
};

const IDENTIFICATION_LABELS = {
  [IDENTIFICATION.UNKNOWN]: 'Sin identificar',
  [IDENTIFICATION.AI_SUGGESTED]: 'Sugerido por IA, falta confirmar',
  [IDENTIFICATION.CONFIRMED]: 'Confirmado',
};

/** Quién identificó la especie: "tú" si es tuyo; si no, el nombre de quien lo publicó. */
export function identificationLabel(sighting, mine) {
  const status = sighting.identification?.status;
  if (status === IDENTIFICATION.MANUAL) {
    return mine ? 'Identificado por ti' : `Identificado por ${sighting.authorName || 'su autor'}`;
  }
  return IDENTIFICATION_LABELS[status] ?? IDENTIFICATION_LABELS[IDENTIFICATION.UNKNOWN];
}

export const EMPTY_IDENTIFICATION = { status: IDENTIFICATION.UNKNOWN, source: null, suggestions: [] };

// Mapa: base de OpenStreetMap (sin llave). Para otro proveedor, pon su URL en VITE_MAP_TILES_URL del .env
export const MAP_TILES_URL = import.meta.env.VITE_MAP_TILES_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const MAP_ATTRIBUTION = '&copy; OpenStreetMap contributors';
export const DEFAULT_MAP_CENTER = [3.4516, -76.532]; // Cali
export const DEFAULT_MAP_ZOOM = 11;

/** uuid v4. crypto.randomUUID solo existe en contextos seguros (https / localhost), por eso el plan B. */
export function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10).join('')}`;
}

// Cloudinary reduce y optimiza al vuelo: así la lista no descarga fotos de 400 KB por tarjeta
const CLOUDINARY_MARK = '/image/upload/';
const transform = (url, steps) => (url?.includes(CLOUDINARY_MARK) ? url.replace(CLOUDINARY_MARK, `${CLOUDINARY_MARK}${steps}/`) : url);
export const remoteThumb = (url, size = 360) => transform(url, `c_fill,w_${size},h_${size},q_auto,f_auto`);
export const remoteFull = (url, width = 1200) => transform(url, `c_limit,w_${width},q_auto,f_auto`);

export const sightingTitle = (sighting) => (sighting?.species ? displayName(sighting.species) : 'Sin identificar');

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const formatCoords = (location) => (location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : '');

/** Date → "2026-10-23T22:41" (el formato que usa <input type="datetime-local">, en hora local). */
export function toDatetimeLocal(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Resultado de la búsqueda de especies → lo que se guarda dentro del avistamiento. */
export const toSightingSpecies = (summary) => ({
  id: summary.id,
  scientificName: summary.scientificName,
  commonName: summary.commonName ?? null,
  group: summary.group ?? null,
  photoUrl: summary.photo?.thumb ?? null,
});
