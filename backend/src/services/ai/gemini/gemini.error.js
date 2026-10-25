export const GEMINI_ERROR = Object.freeze({
  QUOTA: 'quota',
  UNAVAILABLE: 'unavailable',
  CONFIG: 'config',
  BLOCKED: 'blocked',
  BAD_RESPONSE: 'bad_response',
});

export class GeminiError extends Error {
  constructor(kind, message, { httpStatus = 0, retryAfterMs = null, timedOut = false } = {}) {
    super(message);
    this.name = 'GeminiError';
    this.kind = kind;
    this.httpStatus = httpStatus;
    this.retryAfterMs = retryAfterMs;
    this.timedOut = timedOut;
  }
}
