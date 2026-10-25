import { request } from './api';

/**
 * HUECO PARA LA IA. Pide sugerencias de especie para una foto ya subida.
 * Devuelve { enabled, suggestions: [{ speciesId, scientificName, commonName, confidence, photo, group }] }.
 * Hoy el servidor responde { enabled: false, suggestions: [] }; la lógica real irá en
 * backend/src/services/ai/identification.service.js y aquí no habrá que cambiar nada.
 */
export function suggestSpecies({ photoUrl }) {
  return request('/ai/identify', { method: 'POST', body: { photoUrl } });
}
