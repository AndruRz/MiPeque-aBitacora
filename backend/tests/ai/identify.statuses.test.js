import './helpers/setupEnv.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GEMINI_ERROR, GeminiError } from '../../src/services/ai/gemini/gemini.error.js';
import { createIdentifier } from '../../src/services/ai/identification.service.js';
import { analysisOf, makeDeps, photoUrl } from './helpers/fakeDeps.js';

const run = (deps, uid = 'u1', id = 'foto1') => createIdentifier(deps)({ uid, photoUrl: photoUrl(uid, id) });
const failing = (error) => ({ generateJson: async () => { throw error; } });

test('ok: devuelve sugerencias resueltas', async () => {
  const deps = makeDeps();
  const result = await run(deps);
  assert.equal(result.enabled, true);
  assert.equal(result.status, 'ok');
  assert.equal(result.suggestions.length, 1);
  assert.equal(result.suggestions[0].speciesId, 1);
  assert.deepEqual(deps.usage, ['identify']);
});

test('quota: un 429 responde quota y activa el freno', async () => {
  const deps = makeDeps({ gemini: failing(new GeminiError(GEMINI_ERROR.QUOTA, 'cupo', { httpStatus: 429, retryAfterMs: 30000 })) });
  const first = await run(deps);
  assert.equal(first.status, 'quota');
  assert.equal(deps.breaker.isOpen(), true);
  assert.ok(deps.breaker.remainingMs() <= 30000);
});

test('freno de cuota: con el freno abierto no se llama a Gemini', async () => {
  let calls = 0;
  const deps = makeDeps({ gemini: { generateJson: async () => { calls += 1; return { data: analysisOf(), model: 'm' }; } } });
  deps.breaker.trip(60000);
  const result = await run(deps);
  assert.equal(result.status, 'quota');
  assert.equal(calls, 0);
});

test('unavailable: error 5xx o tiempo agotado', async () => {
  const deps = makeDeps({ gemini: failing(new GeminiError(GEMINI_ERROR.UNAVAILABLE, 'caído', { httpStatus: 503 })) });
  const result = await run(deps);
  assert.equal(result.status, 'unavailable');
  assert.equal(deps.breaker.isOpen(), false);
});

test('unavailable: llave o modelo mal configurados no se muestran como error crudo', async () => {
  const deps = makeDeps({ gemini: failing(new GeminiError(GEMINI_ERROR.CONFIG, 'API key not valid', { httpStatus: 400 })) });
  const result = await run(deps);
  assert.equal(result.status, 'unavailable');
  assert.deepEqual(result.suggestions, []);
});

test('unavailable: no se pudo descargar la foto', async () => {
  const deps = makeDeps({ download: async () => { throw new Error('sin red'); } });
  assert.equal((await run(deps)).status, 'unavailable');
});

test('not_sure: confianza menor que 0,35', async () => {
  const deps = makeDeps({ gemini: { generateJson: async () => ({ data: analysisOf({ candidates: [{ scientificName: 'A b', confidence: 0.2 }] }), model: 'm' }) } });
  assert.equal((await run(deps)).status, 'not_sure');
});

test('not_sure: ningún candidato se pudo confirmar en iNaturalist', async () => {
  const deps = makeDeps({ resolve: async () => [] });
  assert.equal((await run(deps)).status, 'not_sure');
});

test('not_sure: respuesta bloqueada por Gemini', async () => {
  const deps = makeDeps({ gemini: failing(new GeminiError(GEMINI_ERROR.BLOCKED, 'bloqueada')) });
  assert.equal((await run(deps)).status, 'not_sure');
});

test('bad_photo: no hay ser vivo', async () => {
  const deps = makeDeps({ gemini: { generateJson: async () => ({ data: analysisOf({ isLivingThing: false, photoQuality: 'none', candidates: [] }), model: 'm' }) } });
  assert.equal((await run(deps)).status, 'bad_photo');
});

test('bad_photo: foto borrosa con baja confianza', async () => {
  const deps = makeDeps({ gemini: { generateJson: async () => ({ data: analysisOf({ photoQuality: 'blurry', candidates: [{ scientificName: 'A b', confidence: 0.1 }] }), model: 'm' }) } });
  assert.equal((await run(deps)).status, 'bad_photo');
});

test('rate_limited: tercer intento seguido supera 3 por minuto', async () => {
  const deps = makeDeps({ perMinute: 2 });
  assert.equal((await run(deps, 'u1', 'a')).status, 'ok');
  assert.equal((await run(deps, 'u1', 'b')).status, 'ok');
  assert.equal((await run(deps, 'u1', 'c')).status, 'rate_limited');
  assert.equal((await run(deps, 'u2', 'a')).status, 'ok');
});

test('quota: el tope diario propio responde quota antes de gastar', async () => {
  let calls = 0;
  const deps = makeDeps({ dailyCap: true, gemini: { generateJson: async () => { calls += 1; return { data: analysisOf(), model: 'm' }; } } });
  assert.equal((await run(deps)).status, 'quota');
  assert.equal(calls, 0);
});

test('caché: misma foto no vuelve a llamar a Gemini', async () => {
  let calls = 0;
  const deps = makeDeps({ gemini: { generateJson: async () => { calls += 1; return { data: analysisOf(), model: 'm' }; } } });
  await run(deps);
  await run(deps);
  assert.equal(calls, 1);
});

test('caché: los fallos no se guardan, reintentar sí vuelve a llamar', async () => {
  let calls = 0;
  const deps = makeDeps({ gemini: { generateJson: async () => { calls += 1; throw new GeminiError(GEMINI_ERROR.UNAVAILABLE, 'x'); } } });
  await run(deps);
  await run(deps);
  assert.equal(calls, 2);
});

test('seguridad: una foto de otra persona se rechaza', async () => {
  const deps = makeDeps();
  await assert.rejects(() => createIdentifier(deps)({ uid: 'u1', photoUrl: photoUrl('otro', 'foto1') }), { code: 'BAD_REQUEST' });
});

test('contrato: la respuesta siempre trae enabled, status y suggestions', async () => {
  const cases = [makeDeps(), makeDeps({ dailyCap: true }), makeDeps({ resolve: async () => [] })];
  for (const deps of cases) {
    const result = await run(deps);
    assert.equal(typeof result.enabled, 'boolean');
    assert.equal(typeof result.status, 'string');
    assert.ok(Array.isArray(result.suggestions));
  }
});

test('desactivada: enabled false sin llamar a nada', async () => {
  const deps = makeDeps();
  deps.enabled = () => false;
  const result = await run(deps);
  assert.equal(result.enabled, false);
  assert.equal(result.status, 'disabled');
});

test('la nota del compañero acompaña a la respuesta', async () => {
  const result = await run(makeDeps());
  assert.equal(result.companionNote, 'Veo plumas amarillas.');
});

test('el compañero elegido llega al mensaje de sistema de Gemini', async () => {
  let system = '';
  const deps = makeDeps({ gemini: { generateJson: async (options) => { system = options.systemInstruction; return { data: analysisOf(), model: 'm' }; } } });
  await createIdentifier(deps)({ uid: 'u1', photoUrl: photoUrl('u1'), companion: 'zorro' });
  assert.match(system, /Rufo/);
});

test('imagen directa: funciona sin foto subida y usa caché por contenido', async () => {
  let calls = 0;
  const deps = makeDeps({ gemini: { generateJson: async () => { calls += 1; return { data: analysisOf(), model: 'm' }; } } });
  const identifier = createIdentifier(deps);
  const image = { mimeType: 'image/jpeg', data: 'QUJD', bytes: 3 };
  assert.equal((await identifier.fromImageData({ uid: 'u1', image })).status, 'ok');
  assert.equal((await identifier.fromImageData({ uid: 'u1', image })).status, 'ok');
  assert.equal(calls, 1);
});
