import './helpers/setupEnv.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseImageData } from '../../src/services/ai/identify/imageData.js';

const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(200)]).toString('base64');

test('acepta un JPEG válido', () => {
  assert.equal(parseImageData({ image: jpeg, mimeType: 'image/jpeg' }).mimeType, 'image/jpeg');
});

test('rechaza bytes que no coinciden con el tipo declarado', () => {
  assert.throws(() => parseImageData({ image: Buffer.from('hola mundo hola mundo').toString('base64'), mimeType: 'image/jpeg' }), { code: 'BAD_REQUEST' });
});

test('rechaza imágenes demasiado grandes', () => {
  const big = Buffer.concat([Buffer.from([0xff, 0xd8]), Buffer.alloc(800 * 1024)]).toString('base64');
  assert.throws(() => parseImageData({ image: big, mimeType: 'image/jpeg' }), { code: 'BAD_REQUEST' });
});
