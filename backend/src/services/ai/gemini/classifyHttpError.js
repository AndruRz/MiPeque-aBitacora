import { GEMINI_ERROR, GeminiError } from './gemini.error.js';
import { parseRetryDelay } from './parseRetryDelay.js';

export function classifyHttpError(response, body) {
  const httpStatus = response.status;
  const reason = body?.error?.message ?? `HTTP ${httpStatus}`;

  if (httpStatus === 429) {
    return new GeminiError(GEMINI_ERROR.QUOTA, reason, { httpStatus, retryAfterMs: parseRetryDelay(response, body) });
  }
  if (httpStatus >= 500) {
    return new GeminiError(GEMINI_ERROR.UNAVAILABLE, reason, { httpStatus });
  }
  if (httpStatus === 400 || httpStatus === 401 || httpStatus === 403 || httpStatus === 404) {
    return new GeminiError(GEMINI_ERROR.CONFIG, reason, { httpStatus });
  }
  return new GeminiError(GEMINI_ERROR.UNAVAILABLE, reason, { httpStatus });
}
