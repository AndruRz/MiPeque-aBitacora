import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/upload.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { signUploadSchema } from '../validators/sighting.validator.js';

const router = Router();

// Una firma por foto: 3 fotos por avistamiento, así que 60 al minuto sobra
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: {
    ok: false,
    error: { code: 'TOO_MANY_REQUESTS', message: 'Estás subiendo muy rápido. Espera un momento.' },
  },
});

router.use(authenticate);
router.use(limiter);

router.post('/sign', validate(signUploadSchema), controller.sign);

export default router;
