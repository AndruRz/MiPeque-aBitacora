import { env } from '../src/config/env.js';
import { generate, generateJson, listModels } from '../src/services/ai/gemini/gemini.client.js';
import { IDENTIFY_RESPONSE_SCHEMA } from '../src/services/ai/identify/identify.schema.js';
import { explainGeminiError } from './ai/explainGeminiError.js';
import { fail, info, ok, title } from './ai/printStep.js';
import { TINY_PNG } from './ai/tinyImage.js';

const key = env.ai.geminiApiKey;
let problems = 0;

title('1. Configuración');
if (!key) {
  fail('No hay GEMINI_API_KEY en backend/.env');
  process.exit(1);
}
ok(`GEMINI_API_KEY presente (${key.length} caracteres, termina en …${key.slice(-4)})`);
info(`Modelo de visión: ${env.ai.visionModel}`);
info(`Tiempo máximo por llamada: ${env.ai.timeoutMs} ms`);

title('2. Conexión con Google AI Studio (lista de modelos)');
let models = [];
try {
  models = await listModels();
  ok(`La llave es válida: Google devolvió ${models.length} modelos`);
  const names = models.map((model) => model.name.replace('models/', ''));
  if (names.includes(env.ai.visionModel)) ok(`El modelo "${env.ai.visionModel}" existe para tu llave`);
  else {
    problems += 1;
    fail(`El modelo "${env.ai.visionModel}" NO aparece en tu lista`);
  }
  const flash = models
    .filter((model) => model.supportedGenerationMethods?.includes('generateContent') && /flash/i.test(model.name))
    .map((model) => model.name.replace('models/', ''));
  info(`Modelos Flash disponibles para generar contenido:\n      ${flash.join('\n      ') || '(ninguno)'}`);
} catch (error) {
  problems += 1;
  fail(explainGeminiError(error));
}

title('3. Llamada de texto');
try {
  const started = Date.now();
  const { text, usage } = await generate({ parts: [{ text: 'Responde únicamente con la palabra: listo' }], temperature: 0 });
  ok(`Respuesta: "${text.trim()}" en ${Date.now() - started} ms`);
  if (usage) info(`Tokens: entrada ${usage.promptTokenCount ?? '?'}, salida ${usage.candidatesTokenCount ?? '?'}`);
} catch (error) {
  problems += 1;
  fail(explainGeminiError(error));
}

title('4. Llamada con imagen y JSON estructurado');
try {
  const started = Date.now();
  const { data } = await generateJson({
    parts: [{ text: 'Identifica el ser vivo principal de esta foto.' }, { inline_data: { mime_type: TINY_PNG.mimeType, data: TINY_PNG.data } }],
    schema: IDENTIFY_RESPONSE_SCHEMA,
    temperature: 0.1,
  });
  ok(`El modelo aceptó imagen y devolvió JSON en ${Date.now() - started} ms`);
  info(`Respuesta: ${JSON.stringify(data)}`);
} catch (error) {
  problems += 1;
  fail(explainGeminiError(error));
}

title(problems === 0 ? 'Todo bien: el backend se conecta con Google AI Studio.' : `Hay ${problems} problema(s). Revisa los mensajes de arriba.`);
process.exit(problems === 0 ? 0 : 1);
