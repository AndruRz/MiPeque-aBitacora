import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/sighting.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createCommentSchema, listCommentsQuerySchema } from '../validators/species.validator.js';
import {
  listPublicQuerySchema,
  sightingCommentParamsSchema,
  sightingIdParamSchema,
  upsertSightingSchema,
} from '../validators/sighting.validator.js';

const router = Router();

const tooMany = (message) => ({ ok: false, error: { code: 'TOO_MANY_REQUESTS', message } });

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Demasiadas consultas seguidas. Espera un momento.'),
});

// Guardar o borrar: 30 por minuto por persona
const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: tooMany('Estás guardando muy rápido. Espera un momento.'),
});

// Comentar: máximo 10 por minuto por persona (contra spam)
const commentLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: tooMany('Estás comentando muy rápido. Espera un momento.'),
});

router.use(authenticate);
router.use(limiter);

// "mine" y "public" van antes de "/:id" para que no se tomen como un id
router.get('/mine', controller.listMine);
router.get('/public', validate(listPublicQuerySchema, 'query'), controller.listPublic);

router.get('/:id', validate(sightingIdParamSchema, 'params'), controller.getOne);
router.put(
  '/:id',
  writeLimiter,
  validate(sightingIdParamSchema, 'params'),
  validate(upsertSightingSchema),
  controller.upsert
);
router.delete('/:id', writeLimiter, validate(sightingIdParamSchema, 'params'), controller.remove);

// Foro de cada avistamiento público
router.get(
  '/:id/comments',
  validate(sightingIdParamSchema, 'params'),
  validate(listCommentsQuerySchema, 'query'),
  controller.listComments
);
router.post(
  '/:id/comments',
  commentLimiter,
  validate(sightingIdParamSchema, 'params'),
  validate(createCommentSchema),
  controller.createComment
);
router.delete(
  '/:id/comments/:commentId',
  validate(sightingCommentParamsSchema, 'params'),
  controller.removeComment
);

export default router;
