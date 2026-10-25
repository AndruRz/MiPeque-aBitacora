import { emit } from './appEvents';
import * as storage from './storage';

/**
 * Lo poco del progreso que no se puede deducir de los avistamientos (se guarda en el celular, por persona):
 *  commentDays: { 'AAAA-MM-DD': cuántos comentarios ese día }
 *  missionsDone: misiones completadas en total · celebratedDay: último día en que se celebró la misión
 *  badgesSeen: insignias ya avisadas (null = aún no se ha mirado nunca, para no avisar de las viejas)
 */
const keyFor = (uid) => `bitacora.progress.${uid}`;
const EMPTY = { commentDays: {}, missionsDone: 0, celebratedDay: '', badgesSeen: null };

export async function getProgress(uid) {
  return { ...EMPTY, ...((await storage.getItem(keyFor(uid))) ?? {}) };
}

export async function updateProgress(uid, updater) {
  const next = updater(await getProgress(uid));
  await storage.setItem(keyFor(uid), next);
  emit('progress:changed', { uid });
  return next;
}
