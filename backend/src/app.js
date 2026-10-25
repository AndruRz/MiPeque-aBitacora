import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProduction } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import routes from './routes/index.js';

// En desarrollo se acepta cualquier puerto de localhost, las IP de red local (probar desde un celular real)
// y los orígenes de Capacitor. En producción solo los de CORS_ORIGINS.
const DEV_ORIGIN =
  /^(https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?|capacitor:\/\/localhost|ionic:\/\/localhost|https?:\/\/(192\.168|10\.\d{1,3}|172\.(1[6-9]|2\d|3[01]))\.\d{1,3}(\.\d{1,3})?(:\d+)?)$/;

export function isOriginAllowed(origin) {
  if (!origin) return true; // herramientas sin origen (curl, Postman)
  if (env.corsOrigins.includes(origin)) return true;
  return !isProduction && DEV_ORIGIN.test(origin);
}

export function createApp() {
  const app = express();

  // Primero el log: así se ve TODA petición, incluso las que CORS rechaza
  app.use(morgan(isProduction ? 'combined' : 'dev'));
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (isOriginAllowed(origin)) return callback(null, true);
        console.warn(`[CORS] Origen no permitido: ${origin}. Agrégalo a CORS_ORIGINS en backend/.env`);
        return callback(new Error(`Origen no permitido por CORS: ${origin}`));
      },
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
