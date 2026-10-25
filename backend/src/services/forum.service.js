import { admin, getRealtimeDb } from '../config/firebase.js';
import { forbidden, notFound } from '../utils/AppError.js';
import { ROLES } from '../utils/constants.js';
import * as userService from './user.service.js';

/**
 * Foros, guardados en Realtime Database:
 *   speciesForum/{speciesId}/{commentId}   = { uid, authorName, companion, text, createdAt }
 *   sightingForum/{sightingId}/{commentId} = lo mismo (solo avistamientos públicos)
 * Los ids de comentario son llaves "push" de Firebase: ordenan cronológicamente,
 * por eso se pagina con orderByKey() y no hace falta ningún índice en las reglas.
 */
const ROOTS = Object.freeze({ SPECIES: 'speciesForum', SIGHTING: 'sightingForum' });
export const PAGE_SIZE = 20;

const toComment = (id, value) => ({
  id,
  uid: value.uid,
  authorName: value.authorName,
  companion: value.companion ?? null,
  text: value.text,
  createdAt: value.createdAt ?? null,
});

/**
 * Arma una página de comentarios (los más nuevos primero).
 *  entries: [[id, valor], ...] en orden cronológico ascendente
 *  before: id del comentario más antiguo que la persona ya tiene (solo trae los anteriores a ese)
 */
export function buildPage(entries, { before, limit = PAGE_SIZE } = {}) {
  const older = before ? entries.filter(([id]) => id < before) : entries;
  const page = older.slice(-limit);

  return {
    comments: page.map(([id, value]) => toComment(id, value)).reverse(),
    hasMore: older.length > limit,
    nextBefore: page.length > 0 ? page[0][0] : null,
  };
}

/** Crea las operaciones de un foro que vive bajo `root` (un hilo por cada id de especie o de avistamiento). */
function createForum(root) {
  const threadRef = (threadId) => getRealtimeDb().ref(`${root}/${threadId}`);

  async function listComments(threadId, { before } = {}) {
    let query = threadRef(threadId).orderByKey();
    if (before) query = query.endAt(before);

    // +2: uno para saber si hay más y otro por si el cursor (`before`) viene incluido
    const snapshot = await query.limitToLast(PAGE_SIZE + 2).once('value');
    const entries = [];
    snapshot.forEach((child) => {
      entries.push([child.key, child.val()]);
    });

    return buildPage(entries, { before });
  }

  async function addComment(threadId, user, text) {
    const profile = await userService.getProfile(user.uid);
    const ref = threadRef(threadId).push();

    await ref.set({
      uid: user.uid,
      authorName: profile?.displayName || 'Explorador',
      companion: profile?.companion ?? null,
      text,
      createdAt: admin.database.ServerValue.TIMESTAMP,
    });

    const snapshot = await ref.once('value'); // ya trae la hora real del servidor
    return toComment(ref.key, snapshot.val());
  }

  async function deleteComment(threadId, commentId, user) {
    const ref = threadRef(threadId).child(commentId);
    const snapshot = await ref.once('value');
    if (!snapshot.exists()) throw notFound('Ese comentario ya no existe');

    const isOwner = snapshot.val().uid === user.uid;
    if (!isOwner && user.role !== ROLES.ADMIN) throw forbidden('Solo puedes borrar tus propios comentarios');

    await ref.remove();
  }

  /** Borra el hilo completo (al eliminar un avistamiento). */
  async function deleteThread(threadId) {
    await threadRef(threadId).remove();
  }

  return { listComments, addComment, deleteComment, deleteThread };
}

export const speciesForum = createForum(ROOTS.SPECIES);
export const sightingForum = createForum(ROOTS.SIGHTING);

// Compatibilidad: el foro de especies conserva sus nombres de siempre
export const { listComments, addComment, deleteComment } = speciesForum;
