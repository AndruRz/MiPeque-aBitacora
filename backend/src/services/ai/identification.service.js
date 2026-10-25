import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { AI_STATUS, emptyResult } from './aiStatus.js';
import { aiLog, aiWarn } from './aiLog.js';
import { isDailyCapReached, recordCall } from './aiUsage.service.js';
import { GEMINI_ERROR, GeminiError } from './gemini/gemini.error.js';
import * as geminiClient from './gemini/gemini.client.js';
import { quotaBreaker } from './guards/quotaBreaker.js';
import { createPersonLimiter } from './guards/personLimiter.js';
import { createIdentifyCache } from './identify/identifyCache.js';
import { buildIdentifyPrompt, IDENTIFY_USER_PROMPT } from './identify/identify.prompt.js';
import { IDENTIFY_RESPONSE_SCHEMA, normalizeIdentifyResponse } from './identify/identify.schema.js';
import { downloadPhoto } from './identify/photoDownload.js';
import { assertOwnPhoto, reducedPhotoUrl } from './identify/photoUrl.js';
import { resolveCandidates } from './identify/speciesResolver.js';

export const isIdentificationEnabled = () => env.ai.identifyEnabled && Boolean(env.ai.geminiApiKey);

const shortUid = (uid) => `${String(uid).slice(0, 6)}…`;

const defaultDeps = () => ({
  gemini: geminiClient,
  resolve: resolveCandidates,
  download: downloadPhoto,
  breaker: quotaBreaker,
  limiter: createPersonLimiter({ perMinute: env.ai.identifyPerMinute, perDay: env.ai.identifyPerDay }),
  cache: createIdentifyCache({ ttlMs: env.ai.cacheHours * 60 * 60 * 1000 }),
  dailyCapReached: isDailyCapReached,
  recordUsage: recordCall,
  minConfidence: () => env.ai.minConfidence,
  enabled: isIdentificationEnabled,
});

export function judgeAnalysis(analysis, minConfidence) {
  if (!analysis.isLivingThing || analysis.photoQuality === 'none') return AI_STATUS.BAD_PHOTO;
  const best = analysis.candidates[0]?.confidence ?? 0;
  if (best >= minConfidence) return AI_STATUS.OK;
  return analysis.photoQuality === 'blurry' || analysis.photoQuality === 'too_far' ? AI_STATUS.BAD_PHOTO : AI_STATUS.NOT_SURE;
}

export async function analyzeImage(image, deps, companion) {
  const { data, model } = await deps.gemini.generateJson({
    parts: [
      { text: IDENTIFY_USER_PROMPT },
      { inline_data: { mime_type: image.mimeType, data: image.data } },
    ],
    systemInstruction: buildIdentifyPrompt(companion),
    schema: IDENTIFY_RESPONSE_SCHEMA,
    temperature: 0.1,
  });
  return { analysis: normalizeIdentifyResponse(data), model };
}

export async function identifyImage(image, deps = defaultDeps(), companion = 'lin') {
  const { analysis, model } = await analyzeImage(image, deps, companion);
  const status = judgeAnalysis(analysis, deps.minConfidence());
  const best = analysis.candidates[0]?.confidence ?? 0;

  const note = analysis.companionNote ?? null;
  const withNote = (result) => ({ ...result, companionNote: note });

  if (status === AI_STATUS.BAD_PHOTO) return { result: withNote(emptyResult(status)), analysis, model };

  const suggestions = status === AI_STATUS.OK ? await deps.resolve(analysis.candidates) : [];
  if (status === AI_STATUS.OK && suggestions.length === 0) {
    return { result: withNote(emptyResult(AI_STATUS.NOT_SURE)), analysis, model, best };
  }
  return { result: withNote({ enabled: true, status, suggestions }), analysis, model, best };
}

function failureStatus(error, deps) {
  if (error instanceof GeminiError) {
    if (error.kind === GEMINI_ERROR.QUOTA) {
      const until = deps.breaker.trip(error.retryAfterMs);
      aiWarn(`Gemini respondió 429 (cuota). IA en pausa ${Math.round((until - Date.now()) / 1000)} s. Detalle: ${error.message}`);
      return AI_STATUS.QUOTA;
    }
    if (error.kind === GEMINI_ERROR.CONFIG) {
      aiWarn(`CONFIGURACIÓN: ${error.message} (HTTP ${error.httpStatus}). Revisa GEMINI_API_KEY y GEMINI_VISION_MODEL.`);
      return AI_STATUS.UNAVAILABLE;
    }
    if (error.kind === GEMINI_ERROR.BLOCKED || error.kind === GEMINI_ERROR.BAD_RESPONSE) {
      aiWarn(`Respuesta no utilizable: ${error.message}`);
      return AI_STATUS.NOT_SURE;
    }
    aiWarn(`Gemini no disponible: ${error.message}`);
    return AI_STATUS.UNAVAILABLE;
  }
  aiWarn(`Fallo inesperado en la identificación: ${error.message}`);
  return AI_STATUS.UNAVAILABLE;
}

const CACHEABLE = new Set([AI_STATUS.OK, AI_STATUS.NOT_SURE, AI_STATUS.BAD_PHOTO]);

export function createIdentifier(deps = defaultDeps()) {
  async function execute({ uid, cacheKey, label, loadImage, companion }) {
    const started = Date.now();
    const finish = (result, note = '') => {
      aiLog(`identify uid=${shortUid(uid)} ${label} status=${result.status} sugerencias=${result.suggestions.length} ${Date.now() - started}ms${note}`);
      return result;
    };

    const cached = deps.cache.get(cacheKey);
    if (cached) return finish(cached, ' (caché)');

    if (deps.breaker.isOpen()) return finish(emptyResult(AI_STATUS.QUOTA), ' (freno de cuota)');
    if (!deps.limiter.check(uid)) return finish(emptyResult(AI_STATUS.RATE_LIMITED));
    if (await deps.dailyCapReached()) return finish(emptyResult(AI_STATUS.QUOTA), ' (tope diario propio)');

    try {
      const image = await loadImage();
      deps.limiter.hit(uid);
      const { result, model, best } = await identifyImage(image, deps, companion);
      await deps.recordUsage('identify');
      if (CACHEABLE.has(result.status)) deps.cache.set(cacheKey, result);
      return finish(result, ` modelo=${model} mejor=${(best ?? 0).toFixed(2)} foto=${Math.round(image.bytes / 1024)}KB`);
    } catch (error) {
      return finish(emptyResult(failureStatus(error, deps)));
    }
  }

  async function identifyFromPhoto({ uid, photoUrl, companion = 'lin' }) {
    if (!deps.enabled()) return emptyResult(AI_STATUS.DISABLED, false);
    const photoId = assertOwnPhoto(photoUrl, uid);
    return execute({
      uid,
      cacheKey: `${uid}:${photoId}:${companion}`,
      label: `foto=${photoId.slice(0, 8)}`,
      loadImage: () => deps.download(reducedPhotoUrl(photoUrl), photoUrl),
      companion,
    });
  }

  async function identifyFromImageData({ uid, image, companion = 'lin' }) {
    if (!deps.enabled()) return emptyResult(AI_STATUS.DISABLED, false);
    const fingerprint = crypto.createHash('sha1').update(image.data).digest('hex').slice(0, 16);
    return execute({
      uid,
      cacheKey: `${uid}:img:${fingerprint}:${companion}`,
      label: `imagen=${fingerprint.slice(0, 8)}`,
      loadImage: async () => image,
      companion,
    });
  }

  return Object.assign(identifyFromPhoto, { fromPhoto: identifyFromPhoto, fromImageData: identifyFromImageData });
}

const identifier = createIdentifier();

export const identifyFromPhoto = identifier.fromPhoto;
export const identifyFromImageData = identifier.fromImageData;
