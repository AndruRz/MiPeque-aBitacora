import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as forum from '../services/forum.service.js';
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
  await sightingService.assertPublic(req.params.id);
  const comment = await forum.sightingForum.addComment(req.params.id, req.user, req.body.text);
  sendOk(res, { comment }, 201);
});

export const removeComment = asyncHandler(async (req, res) => {
  await forum.sightingForum.deleteComment(req.params.id, req.params.commentId, req.user);
  sendOk(res, { deleted: true });
});
