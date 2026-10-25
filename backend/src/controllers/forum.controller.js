import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/http.js';
import * as forumService from '../services/forum.service.js';
import * as speciesService from '../services/species/species.service.js';

export const list = asyncHandler(async (req, res) => {
  sendOk(res, await forumService.listComments(req.params.id, req.query));
});

export const create = asyncHandler(async (req, res) => {
  // Solo se abren foros de especies que existen (evita llenar la base con ids inventados)
  await speciesService.ensureSpeciesExists(req.params.id);
  const comment = await forumService.addComment(req.params.id, req.user, req.body.text);
  sendOk(res, { comment }, 201);
});

export const remove = asyncHandler(async (req, res) => {
  await forumService.deleteComment(req.params.id, req.params.commentId, req.user);
  sendOk(res, { deleted: true });
});
