const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Distancia en km entre dos puntos { lat, lng } (fórmula de haversine). */
export function distanceKm(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function formatDistance(km) {
  if (km < 1) return `a ${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`;
  return `a ${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
}

const CELL_DEGREES = 0.5;
const snap = (value) => Math.round((Math.floor(value / CELL_DEGREES) + 0.5) * CELL_DEGREES * 1e4) / 1e4;

export const isPoint = (value) => Number.isFinite(value?.lat) && Number.isFinite(value?.lng);

export const pointKey = (point) => (isPoint(point) ? `${point.lat},${point.lng}` : 'any');

export const cellKey = (point) => (isPoint(point) ? `${snap(point.lat)},${snap(point.lng)}` : 'any');

export function parseKey(key) {
  if (typeof key !== 'string' || key === 'any' || key === 'wait') return null;
  const [lat, lng] = key.split(',').map(Number);
  return isPoint({ lat, lng }) ? { lat, lng } : null;
}
