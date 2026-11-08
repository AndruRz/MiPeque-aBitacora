import fs from 'node:fs';
import path from 'node:path';
import admin from 'firebase-admin';
import { env } from './env.js';
import { AppError } from '../utils/AppError.js';

let app;

function loadCredential() {
  if (env.firebase.serviceAccountJson) {
    return admin.credential.cert(JSON.parse(env.firebase.serviceAccountJson));
  }

  const filePath = path.resolve(process.cwd(), env.firebase.serviceAccountPath);
  if (!fs.existsSync(filePath)) {
    throw new AppError(
      500,
      'FIREBASE_CREDENTIALS_MISSING',
      `No se encontró la cuenta de servicio de Firebase en ${env.firebase.serviceAccountPath}. ` +
        'Descárgala desde Configuración del proyecto > Cuentas de servicio y guárdala ahí.'
    );
  }
  return admin.credential.cert(JSON.parse(fs.readFileSync(filePath, 'utf8')));
}

/** Inicialización perezosa: el servidor puede arrancar y responder /health aun sin credenciales. */
export function getFirebaseApp() {
  if (!app) {
    app = admin.initializeApp({
      credential: loadCredential(),
      projectId: env.firebase.projectId,
      databaseURL: env.firebase.databaseURL,
      storageBucket: env.firebase.storageBucket,
    });
  }
  return app;
}

/** Firebase Authentication (administración de usuarios y verificación de tokens) */
export const getAuth = () => getFirebaseApp().auth();

/** Firestore: usuarios y avistamientos */
export const getDb = () => getFirebaseApp().firestore();

/** Realtime Database: comentarios / foro en tiempo real (próximo apartado) */
export const getRealtimeDb = () => getFirebaseApp().database();

/** Firebase Cloud Messaging: notificaciones push */
export const getMessaging = () => getFirebaseApp().messaging();

export { admin };
