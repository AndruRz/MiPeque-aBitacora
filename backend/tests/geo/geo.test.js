import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceKm, hasPoint, isWithin, snapPoint, snapToCell } from '../../src/utils/geo.js';
import { listPublicQuerySchema } from '../../src/validators/sighting.validator.js';
import { listSpeciesQuerySchema } from '../../src/validators/species.validator.js';

const cali = { lat: 3.4516, lng: -76.532 };
const bogota = { lat: 4.711, lng: -74.0721 };
const paris = { lat: 48.8566, lng: 2.3522 };

test('distanceKm: Cali a Bogotá ronda los 300 km y Cali a París supera los 8000', () => {
  const caliBogota = distanceKm(cali, bogota);
  assert.ok(caliBogota > 280 && caliBogota < 320, `fue ${caliBogota}`);
  assert.ok(distanceKm(cali, paris) > 8000);
  assert.equal(Math.round(distanceKm(cali, cali)), 0);
});

test('snapToCell: puntos cercanos comparten celda y ciudades lejanas no', () => {
  const nearCali = { lat: 3.47, lng: -76.6 };
  assert.deepEqual(snapPoint(cali), snapPoint(nearCali));
  assert.notDeepEqual(snapPoint(cali), snapPoint(bogota));
  assert.notDeepEqual(snapPoint(cali), snapPoint(paris));
  assert.equal(snapToCell(3.4516), 3.25);
  assert.equal(snapToCell(-76.532), -76.75);
});

test('isWithin: respeta el radio y rechaza puntos vacíos', () => {
  assert.equal(isWithin(cali, { lat: 3.5, lng: -76.6 }, 50), true);
  assert.equal(isWithin(cali, paris, 500), false);
  assert.equal(isWithin(cali, null, 500), false);
});

test('hasPoint: exige latitud y longitud', () => {
  assert.equal(hasPoint({ lat: 1, lng: 2 }), true);
  assert.equal(hasPoint({ lat: 1 }), false);
  assert.equal(hasPoint(), false);
});

test('consulta de avistamientos públicos: coordenadas opcionales pero juntas', () => {
  assert.equal(listPublicQuerySchema.safeParse({}).success, true);
  const ok = listPublicQuerySchema.safeParse({ lat: '48.85', lng: '2.35', radiusKm: '50' });
  assert.equal(ok.success, true);
  assert.equal(ok.data.lat, 48.85);
  assert.equal(listPublicQuerySchema.safeParse({ lat: '48.85' }).success, false);
  assert.equal(listPublicQuerySchema.safeParse({ lat: '91', lng: '0' }).success, false);
});

test('consulta de especies: coordenadas opcionales pero juntas', () => {
  assert.equal(listSpeciesQuerySchema.safeParse({ page: '1' }).success, true);
  assert.equal(listSpeciesQuerySchema.safeParse({ lat: '4.7', lng: '-74.07', group: 'aves' }).success, true);
  assert.equal(listSpeciesQuerySchema.safeParse({ lng: '-74.07' }).success, false);
  assert.equal(listSpeciesQuerySchema.safeParse({ lat: '4.7', lng: '200' }).success, false);
});
