import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/species.controller.js';
import * as forum from '../controllers/forum.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createCommentSchema,
  listCommentsQuerySchema,
  listSpeciesQuerySchema,
  searchSpeciesQuerySchema,
  speciesCommentParamsSchema,
  speciesIdParamSchema,
} from '../validators/species.validator.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiadas consultas seguidas. Espera un momento.' },
  },
});

// Comentar: máximo 10 por minuto por persona (contra spam)
const commentLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: {
    ok: false,
    error: { code: 'TOO_MANY_REQUESTS', message: 'Estás comentando muy rápido. Espera un momento.' },
  },
});

router.use(authenticate);
router.use(limiter);

router.get('/', validate(listSpeciesQuerySchema, 'query'), controller.list);
router.get('/search', validate(searchSpeciesQuerySchema, 'query'), controller.search);
router.get('/:id', validate(speciesIdParamSchema, 'params'), controller.getOne);
router.get('/:id/media', validate(speciesIdParamSchema, 'params'), controller.getMedia);
router.get('/:id/sounds', validate(speciesIdParamSchema, 'params'), controller.getSounds);

// Foro de cada especie
router.get(
  '/:id/comments',
  validate(speciesIdParamSchema, 'params'),
  validate(listCommentsQuerySchema, 'query'),
  forum.list
);
router.post(
  '/:id/comments',
  commentLimiter,
  validate(speciesIdParamSchema, 'params'),
  validate(createCommentSchema),
  forum.create
);
router.delete('/:id/comments/:commentId', validate(speciesCommentParamsSchema, 'params'), forum.remove);

export default router;
