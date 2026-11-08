import { Router } from 'express';
import * as controller from '../controllers/admin.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ROLES } from '../utils/constants.js';
import { broadcastSchema } from '../validators/notification.validator.js';
import {
  listUsersQuerySchema,
  setRoleSchema,
  setStatusSchema,
  uidParamSchema,
} from '../validators/user.validator.js';

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get('/users', validate(listUsersQuerySchema, 'query'), controller.listUsers);
router.patch(
  '/users/:uid/role',
  validate(uidParamSchema, 'params'),
  validate(setRoleSchema),
  controller.setUserRole
);
router.patch(
  '/users/:uid/status',
  validate(uidParamSchema, 'params'),
  validate(setStatusSchema),
  controller.setUserStatus
);

// Aviso para todas las personas activas (bandeja + push)
router.post('/notifications/broadcast', validate(broadcastSchema), controller.broadcastNotification);

export default router;
