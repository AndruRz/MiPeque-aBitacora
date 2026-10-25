import { distanceKm } from './geo';
import { localDay } from './progress';

/**
 * Misión del día: una por compañero, según su rasgo. No se guarda nada: se deduce de lo que hiciste hoy.
 *  context: { items (avistamientos), commentsToday, today }
 */
const NEW_PLACE_KM = 0.5;

const createdToday = (items, today) => items.filter((item) => localDay(item.createdAt) === today);

export const MISSIONS = {
  zorro: {
    id: 'lugar-nuevo',
    short: 'lugar nuevo',
    title: 'Registra un avistamiento en un lugar nuevo',
    hint: 'Con ubicación y a más de 500 m de tus otros avistamientos.',
    cta: { label: 'Nuevo avistamiento', path: '/app/bitacora/nuevo' },
    isDone: ({ items, today }) => {
      const before = items.filter((item) => localDay(item.createdAt) !== today && item.location);
      return createdToday(items, today).some(
        (item) => item.location && before.every((other) => distanceKm(item.location, other.location) > NEW_PLACE_KM)
      );
    },
  },
  colibri: {
    id: 'tres-fotos',
    short: 'tres fotos',
    title: 'Guarda un avistamiento con 3 fotos',
    hint: 'Un detalle, el cuerpo entero y el lugar.',
    cta: { label: 'Nuevo avistamiento', path: '/app/bitacora/nuevo' },
    isDone: ({ items, today }) => createdToday(items, today).some((item) => item.photos.length >= 3),
  },
  oso: {
    id: 'identificar',
    short: 'identificar',
    title: 'Identifica una especie',
    hint: 'Elige la especie de uno de tus avistamientos.',
    cta: { label: 'Ir a mi bitácora', path: '/app/bitacora' },
    isDone: ({ items, today }) => items.some((item) => item.species && localDay(item.updatedAt) === today),
  },
  rana: {
    id: 'comentar',
    short: 'comentar',
    title: 'Escribe un comentario en un foro',
    hint: 'En un avistamiento de la comunidad o en la ficha de una especie.',
    cta: { label: 'Ver la comunidad', path: '/app/bitacora' },
    isDone: ({ commentsToday }) => commentsToday >= 1,
  },
};

export const missionFor = (companionId) => MISSIONS[companionId] ?? MISSIONS.zorro;
