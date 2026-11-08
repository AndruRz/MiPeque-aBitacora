import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import aiRoutes from './ai.routes.js';
import authRoutes from './auth.routes.js';
import notificationRoutes from './notification.routes.js';
import sightingRoutes from './sighting.routes.js';
import speciesRoutes from './species.routes.js';
import uploadRoutes from './upload.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, data: { service: 'mi-pequena-bitacora-backend', time: new Date().toISOString() } });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/species', speciesRoutes);
router.use('/sightings', sightingRoutes);
router.use('/uploads', uploadRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ai', aiRoutes);

export default router;
