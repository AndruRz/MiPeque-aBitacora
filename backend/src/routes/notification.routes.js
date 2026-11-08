import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  idParamSchema,
  listQuerySchema,
  markReadSchema,
  preferencesSchema,
  registerDeviceSchema,
  removeDeviceSchema,
  testSchema,
} from '../validators/notification.validator.js';

const router = Router();

// Pruebas: máximo 6 por minuto por persona
const testLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 6,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: { ok: false, error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiadas pruebas seguidas. Espera un momento.' } },
});

router.use(authenticate);

router.get('/', validate(listQuerySchema, 'query'), controller.list);
router.get('/unread-count', controller.unreadCount);
router.post('/read', validate(markReadSchema), controller.markRead);

router.get('/preferences', controller.getPreferences);
router.put('/preferences', validate(preferencesSchema), controller.updatePreferences);

router.post('/devices', validate(registerDeviceSchema), controller.registerDevice);
router.post('/devices/remove', validate(removeDeviceSchema), controller.removeDevice);

router.post('/test', testLimiter, validate(testSchema), controller.sendTest);

// Va al final para que "preferences", "devices"... no se tomen como un id
router.delete('/:id', validate(idParamSchema, 'params'), controller.remove);

export default router;
