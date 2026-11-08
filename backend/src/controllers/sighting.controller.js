import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as forum from '../services/forum.service.js';
import * as notificationService from '../services/notification.service.js';
import { NOTIFICATION_TYPES } from '../utils/constants.js';
import * as sightingService from '../services/sighting.service.js';

export const upsert = asyncHandler(async (req, res) => {
  const sighting = await sightingService.upsertSighting(req.user.uid, req.params.id, req.body);
  sendOk(res, { sighting });
});

export const getOne = asyncHandler(async (req, res) => {
  sendOk(res, { sighting: await sightingService.getSighting(req.params.id, req.user.uid) });
});

export const listMine = asyncHandler(async (req, res) => {
  sendOk(res, { items: await sightingService.listMine(req.user.uid) });
});

export const listPublic = asyncHandler(async (req, res) => {
  sendOk(res, await sightingService.listPublic(req.user.uid, req.query));
});

export const remove = asyncHandler(async (req, res) => {
  await sightingService.deleteSighting(req.params.id, req.user);
  sendOk(res, { deleted: true });
});

// Foro del avistamiento (solo si es público)
export const listComments = asyncHandler(async (req, res) => {
  await sightingService.assertPublic(req.params.id);
  sendOk(res, await forum.sightingForum.listComments(req.params.id, req.query));
});

export const createComment = asyncHandler(async (req, res) => {
  const sighting = await sightingService.assertPublic(req.params.id);
  const comment = await forum.sightingForum.addComment(req.params.id, req.user, req.body.text);

  // Avisa a la persona dueña del avistamiento (si no fue ella quien comentó). No bloquea la respuesta.
  if (sighting.ownerUid !== req.user.uid) {
    notificationService
      .notify(sighting.ownerUid, {
        type: NOTIFICATION_TYPES.COMMENT,
        title: `${comment.authorName} comentó tu avistamiento`,
        body: notificationService.snippet(comment.text),
        data: { route: `/app/bitacora/${req.params.id}`, sightingId: req.params.id },
      })
      .catch((error) => console.warn(`[notificaciones] No se pudo avisar del comentario: ${error.message}`));
  }

  sendOk(res, { comment }, 201);
});

export const removeComment = asyncHandler(async (req, res) => {
  await forum.sightingForum.deleteComment(req.params.id, req.params.commentId, req.user);
  sendOk(res, { deleted: true });
});
