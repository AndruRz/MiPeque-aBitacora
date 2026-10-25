/**
 * Avisos internos de la app ("se guardó un avistamiento", "se comentó"...).
 * Quien hace algo lo anuncia con emit(); el compañero y el progreso escuchan con on().
 * Eventos: sighting:created {first} · sighting:published · species:set · comment:posted · progress:changed
 */
const listeners = new Map();

export function on(event, handler) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(handler);
  return () => listeners.get(event).delete(handler);
}

export function emit(event, payload) {
  listeners.get(event)?.forEach((handler) => {
    try {
      handler(payload);
    } catch (error) {
      console.error(`[appEvents] falló un oyente de "${event}":`, error);
    }
  });
}
