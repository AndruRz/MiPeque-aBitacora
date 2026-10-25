import './helpers/setupEnv.js';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { generate, generateJson } from '../../src/services/ai/gemini/gemini.client.js';
import { GeminiError } from '../../src/services/ai/gemini/gemini.error.js';
import { parseRetryDelay } from '../../src/services/ai/gemini/parseRetryDelay.js';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const reply = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const okBody = (text) => ({ candidates: [{ content: { parts: [{ text }] } }], usageMetadata: { promptTokenCount: 1 } });

test('429 con retryDelay en el cuerpo → quota con espera', async () => {
  globalThis.fetch = async () => reply(429, { error: { message: 'cupo', details: [{ retryDelay: '12s' }] } });
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }), (error) => error instanceof GeminiError && error.kind === 'quota' && error.retryAfterMs === 12000);
});

test('429 nunca se reintenta', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; return reply(429, { error: { message: 'cupo' } }); };
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }));
  assert.equal(calls, 1);
});

test('503 se reintenta una sola vez', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; return reply(503, { error: { message: 'caído' } }); };
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }), { kind: 'unavailable' });
  assert.equal(calls, 2);
});

test('503 y luego éxito → devuelve la respuesta', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; return calls === 1 ? reply(503, { error: { message: 'x' } }) : reply(200, okBody('listo')); };
  assert.equal((await generate({ parts: [{ text: 'hola' }] })).text, 'listo');
});

test('400 llave inválida → config', async () => {
  globalThis.fetch = async () => reply(400, { error: { message: 'API key not valid' } });
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }), { kind: 'config', httpStatus: 400 });
});

test('tiempo agotado → unavailable', async () => {
  globalThis.fetch = (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('abort'), { name: 'AbortError' }))));
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }), { kind: 'unavailable' });
});

test('la llave va en el header y no en la URL', async () => {
  let seen;
  globalThis.fetch = async (url, options) => { seen = { url, headers: options.headers }; return reply(200, okBody('{"a":1}')); };
  const { data } = await generateJson({ parts: [{ text: 'hola' }], schema: { type: 'OBJECT' } });
  assert.deepEqual(data, { a: 1 });
  assert.equal(seen.headers['x-goog-api-key'], 'test-key');
  assert.ok(!String(seen.url).includes('test-key'));
});

test('JSON ilegible → bad_response', async () => {
  globalThis.fetch = async () => reply(200, okBody('no es json'));
  await assert.rejects(() => generateJson({ parts: [{ text: 'hola' }] }), { kind: 'bad_response' });
});

test('promptFeedback bloqueado → blocked', async () => {
  globalThis.fetch = async () => reply(200, { promptFeedback: { blockReason: 'SAFETY' } });
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }), { kind: 'blocked' });
});

test('parseRetryDelay lee el header Retry-After', () => {
  const response = new Response('{}', { headers: { 'retry-after': '7' } });
  assert.equal(parseRetryDelay(response, null), 7000);
});

test('un tiempo agotado no se reintenta', async () => {
  let calls = 0;
  globalThis.fetch = (_url, { signal }) => {
    calls += 1;
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('abort'), { name: 'AbortError' }))));
  };
  await assert.rejects(() => generate({ parts: [{ text: 'hola' }] }), { kind: 'unavailable', timedOut: true });
  assert.equal(calls, 1);
});
