export const COMMENT_MAX_LENGTH = 500;

/** "ahora", "hace 5 min", "hace 2 h", "hace 3 días" o la fecha si ya pasó una semana. */
export function timeAgo(timestamp, now = Date.now()) {
  if (!timestamp) return '';

  const seconds = Math.max(0, Math.round((now - timestamp) / 1000));
  if (seconds < 60) return 'ahora';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `hace ${days} ${days === 1 ? 'día' : 'días'}`;

  return new Date(timestamp).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}
