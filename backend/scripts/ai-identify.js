import { env } from '../src/config/env.js';
import { identifyImage } from '../src/services/ai/identification.service.js';
import { explainGeminiError } from './ai/explainGeminiError.js';
import { fail, info, ok, title } from './ai/printStep.js';
import { loadImage } from './ai/loadImage.js';

const source = process.argv.slice(2).join(' ').trim();
if (!source) {
  console.error('Falta la imagen.  Uso: npm run ai:identify -- ./foto.jpg   (o una URL https)');
  process.exit(1);
}
if (!env.ai.geminiApiKey) {
  console.error('No hay GEMINI_API_KEY en backend/.env');
  process.exit(1);
}

try {
  title(`Identificando: ${source}`);
  const image = await loadImage(source);
  info(`Imagen: ${image.mimeType}, ${Math.round(image.bytes / 1024)} KB, modelo ${env.ai.visionModel}`);
  if (image.bytes > 1.5 * 1024 * 1024) info('Aviso: la app reduce las fotos a 1024 px antes de enviarlas; esta es mucho más pesada y tardará más que en la app.');

  const started = Date.now();
  const { result, analysis } = await identifyImage(image);
  ok(`Gemini + iNaturalist respondieron en ${Date.now() - started} ms`);

  title('Lo que vio Gemini');
  info(`¿Ser vivo? ${analysis.isLivingThing ? 'sí' : 'no'} · calidad: ${analysis.photoQuality}`);
  for (const item of analysis.candidates) {
    info(`${(item.confidence * 100).toFixed(0).padStart(3)}%  ${item.scientificName}${item.commonName ? ` (${item.commonName})` : ''}`);
  }

  title(`Lo que recibiría la app → status: ${result.status}`);
  if (result.suggestions.length === 0) info('(sin sugerencias)');
  for (const item of result.suggestions) {
    info(`${(item.confidence * 100).toFixed(0).padStart(3)}%  ${item.commonName ?? '—'} · ${item.scientificName} · iNaturalist #${item.speciesId} · ${item.group ?? 'sin grupo'}`);
  }
  process.exit(0);
} catch (error) {
  fail(error.kind ? explainGeminiError(error) : error.message);
  process.exit(1);
}
