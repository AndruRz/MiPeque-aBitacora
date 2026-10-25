import { createQuotaBreaker } from '../../../src/services/ai/guards/quotaBreaker.js';
import { createPersonLimiter } from '../../../src/services/ai/guards/personLimiter.js';
import { createIdentifyCache } from '../../../src/services/ai/identify/identifyCache.js';

export const OWN_ENV = { cloud: 'demo' };

export const photoUrl = (uid, id = 'foto1') => `https://res.cloudinary.com/demo/image/upload/v1/biocali/sightings/${uid}/${id}.jpg`;

export const IMAGE = { mimeType: 'image/jpeg', data: 'AAAA', bytes: 3 };

export const analysisOf = (overrides = {}) => ({
  isLivingThing: true,
  photoQuality: 'ok',
  candidates: [{ scientificName: 'Vermivora peregrina', commonName: 'Reinita', confidence: 0.9 }],
  companionNote: 'Veo plumas amarillas.',
  ...overrides,
});

export function makeDeps({ gemini, resolve, download, perMinute = 3, perDay = 15, dailyCap = false, now } = {}) {
  const usage = [];
  const clock = now ?? (() => Date.now());
  return {
    usage,
    gemini: gemini ?? { generateJson: async () => ({ data: analysisOf(), model: 'fake-model' }) },
    resolve:
      resolve ??
      (async (candidates) =>
        candidates.map((candidate) => ({
          speciesId: 1,
          scientificName: candidate.scientificName,
          commonName: 'Reinita',
          confidence: candidate.confidence,
          photo: null,
          group: 'birds',
        }))),
    download: download ?? (async () => IMAGE),
    breaker: createQuotaBreaker(clock),
    limiter: createPersonLimiter({ perMinute, perDay, now: clock }),
    cache: createIdentifyCache({ ttlMs: 60 * 60 * 1000, now: clock }),
    dailyCapReached: async () => dailyCap,
    recordUsage: async (kind) => usage.push(kind),
    minConfidence: () => 0.35,
    enabled: () => true,
  };
}
