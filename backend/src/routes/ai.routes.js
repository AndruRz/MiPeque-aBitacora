import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/ai.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { identifyImageSchema, identifySchema } from '../validators/sighting.validator.js';

const router = Router();

// Freno general contra abuso; los límites finos por persona viven en services/ai
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: {
    ok: false,
    error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiadas consultas seguidas. Espera un momento.' },
  },
});

router.use(authenticate);
router.use(limiter);

router.post('/identify', validate(identifySchema), controller.identify);
router.post('/identify-image', validate(identifyImageSchema), controller.identifyImage);

export default router;
