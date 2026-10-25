import 'dotenv/config';

const get = (key, fallback) => process.env[key] ?? fallback;

export const env = {
  nodeEnv: get('NODE_ENV', 'development'),
  port: Number(get('PORT', '4000')),
  corsOrigins: get('CORS_ORIGINS', 'http://localhost:5173,http://localhost:8100')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  firebase: {
    apiKey: get('FIREBASE_API_KEY'),
    projectId: get('FIREBASE_PROJECT_ID'),
    databaseURL: get('FIREBASE_DATABASE_URL'),
    storageBucket: get('FIREBASE_STORAGE_BUCKET'),
    serviceAccountPath: get('FIREBASE_SERVICE_ACCOUNT_PATH', './secrets/serviceAccountKey.json'),
    serviceAccountJson: get('FIREBASE_SERVICE_ACCOUNT_JSON'),
  },
  cloudinary: {
    cloudName: get('CLOUDINARY_CLOUD_NAME'),
    apiKey: get('CLOUDINARY_API_KEY'),
    apiSecret: get('CLOUDINARY_API_SECRET'),
  },
  ai: {
    geminiApiKey: get('GEMINI_API_KEY'),
  },
  species: {
    userAgent: get('SPECIES_USER_AGENT', 'BioCali/0.1 (proyecto academico, Universidad Autonoma de Occidente)'),
    inatPlaceId: Number(get('INAT_PLACE_ID', '7196')),
    inatLocale: get('INAT_LOCALE', 'es'),
    xenoCantoKey: get('XENO_CANTO_API_KEY'),
    cacheDays: Number(get('SPECIES_CACHE_DAYS', '14')),
  },
};

export const isProduction = env.nodeEnv === 'production';

/** Falla temprano si falta algo imprescindible. */
export function assertEnv() {
  const missing = [];
  if (!env.firebase.apiKey) missing.push('FIREBASE_API_KEY');
  if (!env.firebase.projectId) missing.push('FIREBASE_PROJECT_ID');
  if (!env.firebase.databaseURL) missing.push('FIREBASE_DATABASE_URL');
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}. Revisa tu archivo .env`);
  }
}
