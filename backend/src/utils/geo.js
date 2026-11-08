const EARTH_RADIUS_KM = 6371;
const CELL_DEGREES = 0.5;

const toRadians = (degrees) => (degrees * Math.PI) / 180;
const round4 = (value) => Math.round(value * 1e4) / 1e4;

export function distanceKm(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export const snapToCell = (value, size = CELL_DEGREES) => round4((Math.floor(value / size) + 0.5) * size);

export const snapPoint = ({ lat, lng }, size = CELL_DEGREES) => ({ lat: snapToCell(lat, size), lng: snapToCell(lng, size) });

export const hasPoint = ({ lat, lng } = {}) => lat !== undefined && lng !== undefined;

export const isWithin = (center, point, radiusKm) => Boolean(point) && distanceKm(center, point) <= radiusKm;
