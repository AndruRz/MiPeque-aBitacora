import { forbidden, unauthorized } from '../utils/AppError.js';

/** Se usa después de authenticate:  router.use(authenticate, requireRole('admin')) */
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    return next();
  };
