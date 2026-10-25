import { env } from '../../config/env.js';
import { aiLog, aiWarn } from './aiLog.js';
import { isIdentificationEnabled } from './identification.service.js';

export function logAiStartup() {
  if (!env.ai.geminiApiKey) {
    aiWarn('GEMINI_API_KEY no está definida: la identificación con IA queda desactivada.');
    return;
  }
  if (!isIdentificationEnabled()) {
    aiWarn('Identificación con IA desactivada por AI_IDENTIFY_ENABLED=false.');
    return;
  }
  aiLog(`Identificación con IA activa · modelo=${env.ai.visionModel} · límite por persona ${env.ai.identifyPerMinute}/min y ${env.ai.identifyPerDay}/día`);
  aiLog('Para probar la conexión con Google AI Studio ejecuta: npm run ai:check');
}
