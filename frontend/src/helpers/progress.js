import { VISIBILITY } from './sightings';

/** Progreso de la persona, calculado con sus avistamientos guardados en el celular (nada que sincronizar). */

/** Día local "AAAA-MM-DD" de una fecha. */
export function localDay(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const shiftDay = (day, delta) => {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d + delta));
};

/** Días seguidos registrando algo. Si hoy aún no registras, la racha de ayer sigue viva. */
export function streakOf(days, today = localDay()) {
  const set = new Set(days);
  let cursor = set.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return { count, activeToday: set.has(today) };
}

export function computeStats(items, today = localDay()) {
  const species = new Set();
  let photos = 0;
  let publicCount = 0;
  const days = [];

  for (const item of items) {
    if (item.species?.id) species.add(item.species.id);
    photos += item.photos?.length ?? 0;
    if (item.visibility === VISIBILITY.PUBLIC) publicCount += 1;
    if (item.createdAt) days.push(localDay(item.createdAt));
  }

  const streak = streakOf(days, today);
  return {
    sightings: items.length,
    species: species.size,
    photos,
    publicCount,
    streak: streak.count,
    activeToday: streak.activeToday,
  };
}

// ---- Puntos y niveles ----
export const pointsOf = (stats, missionsDone = 0) =>
  stats.sightings * 10 + stats.species * 20 + stats.publicCount * 5 + missionsDone * 15;

const LEVEL_TITLES = ['Curioso', 'Observador', 'Explorador', 'Naturalista', 'Guardián'];
// Puntos para llegar al nivel L: 0, 50, 150, 300, 500...
const threshold = (level) => (50 * (level - 1) * level) / 2;

export function levelOf(points) {
  let level = 1;
  while (threshold(level + 1) <= points) level += 1;
  const from = threshold(level);
  const to = threshold(level + 1);
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    points,
    into: points - from,
    needed: to - from,
  };
}

// ---- Insignias ----
export const BADGES = [
  { id: 'first', icon: '📸', title: 'Primer avistamiento', description: 'Guarda tu primer avistamiento.', test: (s) => s.sightings >= 1 },
  { id: 'ten', icon: '🧭', title: 'Explorador constante', description: 'Llega a 10 avistamientos.', test: (s) => s.sightings >= 10 },
  { id: 'shared', icon: '🌎', title: 'Comparte con la comunidad', description: 'Publica un avistamiento.', test: (s) => s.publicCount >= 1 },
  { id: 'species5', icon: '🌿', title: 'Naturalista en camino', description: 'Identifica 5 especies distintas.', test: (s) => s.species >= 5 },
  { id: 'photos20', icon: '📷', title: 'Ojo de fotógrafo', description: 'Sube 20 fotos.', test: (s) => s.photos >= 20 },
  { id: 'streak3', icon: '🔥', title: 'Racha de 3 días', description: 'Registra algo 3 días seguidos.', test: (s) => s.streak >= 3 },
  { id: 'streak7', icon: '🏅', title: 'Racha de 7 días', description: 'Registra algo 7 días seguidos.', test: (s) => s.streak >= 7 },
  { id: 'missions5', icon: '🎯', title: 'Misionero', description: 'Cumple 5 misiones.', test: (s, missionsDone) => missionsDone >= 5 },
];

export const earnedBadges = (stats, missionsDone = 0) => BADGES.filter((badge) => badge.test(stats, missionsDone));
