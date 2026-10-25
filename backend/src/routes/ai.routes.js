import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/ai.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { identifySchema } from '../validators/sighting.validator.js';

const router = Router();

// Cada consulta a la IA cuesta: 10 por minuto por persona
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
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

export default router;
