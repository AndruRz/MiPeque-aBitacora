import './helpers/setupEnv.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickSpecies, resolveCandidates } from '../../src/services/ai/identify/speciesResolver.js';
import { judgeAnalysis } from '../../src/services/ai/identification.service.js';
import { normalizeIdentifyResponse } from '../../src/services/ai/identify/identify.schema.js';
import { photoIdFromUrl, reducedPhotoUrl } from '../../src/services/ai/identify/photoUrl.js';

const taxon = (id, name, rank = 'species') => ({ id, name, rank, preferred_common_name: `c-${id}`, iconic_taxon_name: 'Aves', default_photo: null });

test('pickSpecies prefiere coincidencia exacta y descarta rangos que no son especie', () => {
  const taxa = [taxon(1, 'Ramphocelus', 'genus'), taxon(2, 'Ramphocelus flammigerus'), taxon(3, 'Ramphocelus dimidiatus')];
  assert.equal(pickSpecies(taxa, 'ramphocelus dimidiatus').id, 3);
  assert.equal(pickSpecies(taxa, 'Ramphocelus carbo').id, 2);
  assert.equal(pickSpecies(taxa, 'Panthera leo'), null);
});

test('resolveCandidates descarta lo no encontrado y duplicados', async () => {
  const search = async (name) => (name === 'Zzz zzz' ? [] : [taxon(7, 'Ramphocelus dimidiatus')]);
  const out = await resolveCandidates(
    [
      { scientificName: 'Ramphocelus dimidiatus', confidence: 0.8 },
      { scientificName: 'Ramphocelus dimidiatus', confidence: 0.1 },
      { scientificName: 'Zzz zzz', confidence: 0.05 },
    ],
    search
  );
  assert.equal(out.length, 1);
  assert.equal(out[0].speciesId, 7);
  assert.equal(out[0].commonName, 'c-7');
});

test('resolveCandidates falla si iNaturalist cae por completo', async () => {
  await assert.rejects(() => resolveCandidates([{ scientificName: 'A b', confidence: 0.9 }], async () => { throw new Error('caído'); }));
});

test('judgeAnalysis cubre los cuatro desenlaces', () => {
  const base = { isLivingThing: true, photoQuality: 'ok', candidates: [{ scientificName: 'A b', confidence: 0.9 }] };
  assert.equal(judgeAnalysis(base, 0.35), 'ok');
  assert.equal(judgeAnalysis({ ...base, isLivingThing: false }, 0.35), 'bad_photo');
  assert.equal(judgeAnalysis({ ...base, candidates: [{ scientificName: 'A b', confidence: 0.1 }] }, 0.35), 'not_sure');
  assert.equal(judgeAnalysis({ ...base, photoQuality: 'too_far', candidates: [] }, 0.35), 'bad_photo');
});

test('normalizeIdentifyResponse ordena, recorta y limpia', () => {
  const out = normalizeIdentifyResponse({
    isLivingThing: true,
    photoQuality: 'raro',
    candidates: [
      { scientificName: 'B b', confidence: 0.2 },
      { scientificName: '  ', confidence: 1 },
      { scientificName: 'A a', confidence: 7 },
      ...Array.from({ length: 8 }, (_, i) => ({ scientificName: `X${i} x`, confidence: 0.01 })),
    ],
  });
  assert.equal(out.photoQuality, 'ok');
  assert.equal(out.candidates[0].scientificName, 'A a');
  assert.equal(out.candidates[0].confidence, 1);
  assert.equal(out.candidates.length, 5);
});

test('photoUrl: extrae el id y reduce con Cloudinary', () => {
  const url = 'https://res.cloudinary.com/demo/image/upload/v12/biocali/sightings/u1/abc.jpg';
  assert.equal(photoIdFromUrl(url), 'abc');
  assert.equal(reducedPhotoUrl(url, 1024), 'https://res.cloudinary.com/demo/image/upload/c_limit,w_1024,q_auto:good,f_jpg/v12/biocali/sightings/u1/abc.jpg');
});
