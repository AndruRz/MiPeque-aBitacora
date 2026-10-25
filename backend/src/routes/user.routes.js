import { Router } from 'express';
import * as controller from '../controllers/user.controller.js';
import * as publicProfile from '../controllers/publicProfile.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { uidParamSchema, updateProfileSchema } from '../validators/user.validator.js';

const router = Router();

router.use(authenticate);

router.get('/me', controller.getMyProfile);
router.patch('/me', validate(updateProfileSchema), controller.updateMyProfile);

// Perfil público de otra persona (sin correo ni datos privados). Va después de /me.
router.get('/:uid/public', validate(uidParamSchema, 'params'), publicProfile.getOne);

export default router;
