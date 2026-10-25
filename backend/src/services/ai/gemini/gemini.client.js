import { env } from '../../../config/env.js';
import { classifyHttpError } from './classifyHttpError.js';
import { extractText } from './extractText.js';
import { GEMINI_ERROR, GeminiError } from './gemini.error.js';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const RETRY_WAIT_MS = 800;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const requireKey = () => {
  if (!env.ai.geminiApiKey) {
    throw new GeminiError(GEMINI_ERROR.CONFIG, 'Falta GEMINI_API_KEY en backend/.env');
  }
  return env.ai.geminiApiKey;
};

async function call(path, { method = 'GET', body } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.ai.timeoutMs);

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { 'x-goog-api-key': requireKey(), ...(body && { 'Content-Type': 'application/json' }) },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const json = await response.json().catch(() => null);
    if (!response.ok) throw classifyHttpError(response, json);
    return json;
  } catch (error) {
    if (error instanceof GeminiError) throw error;
    const aborted = error?.name === 'AbortError';
    throw new GeminiError(
      GEMINI_ERROR.UNAVAILABLE,
      aborted ? `Gemini no respondió en ${env.ai.timeoutMs} ms` : `No se pudo conectar con Gemini (${error.message})`,
      { timedOut: aborted }
    );
  } finally {
    clearTimeout(timer);
  }
}

async function withSingleRetry(task) {
  try {
    return await task();
  } catch (error) {
    if (error instanceof GeminiError && error.kind === GEMINI_ERROR.UNAVAILABLE && !error.timedOut) {
      await sleep(RETRY_WAIT_MS);
      return task();
    }
    throw error;
  }
}

export function buildGenerationConfig({ temperature = 0.1, schema } = {}) {
  const config = { temperature };
  if (schema) {
    config.responseMimeType = 'application/json';
    config.responseSchema = schema;
  }
  if (env.ai.thinkingBudget !== undefined && env.ai.thinkingBudget !== '') {
    config.thinkingConfig = { thinkingBudget: Number(env.ai.thinkingBudget) };
  }
  return config;
}

export async function generate({ model = env.ai.visionModel, parts, systemInstruction, temperature, schema }) {
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: buildGenerationConfig({ temperature, schema }),
  };
  if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };

  const json = await withSingleRetry(() => call(`/models/${model}:generateContent`, { method: 'POST', body }));
  return { text: extractText(json), usage: json?.usageMetadata ?? null, model };
}

export async function generateJson(options) {
  const { text, usage, model } = await generate(options);
  try {
    return { data: JSON.parse(text), usage, model };
  } catch {
    throw new GeminiError(GEMINI_ERROR.BAD_RESPONSE, 'Gemini devolvió un JSON que no se pudo leer');
  }
}

export async function listModels() {
  const json = await call('/models?pageSize=200');
  return json?.models ?? [];
}
