export const IDENTIFY_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    isLivingThing: { type: 'BOOLEAN' },
    photoQuality: { type: 'STRING', enum: ['ok', 'blurry', 'too_far', 'none'] },
    companionNote: { type: 'STRING' },
    candidates: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          scientificName: { type: 'STRING' },
          commonName: { type: 'STRING' },
          confidence: { type: 'NUMBER' },
        },
        required: ['scientificName', 'confidence'],
      },
    },
  },
  required: ['isLivingThing', 'photoQuality', 'candidates', 'companionNote'],
};

const clamp = (value) => Math.min(1, Math.max(0, Number(value) || 0));

export function normalizeIdentifyResponse(raw) {
  const candidates = Array.isArray(raw?.candidates) ? raw.candidates : [];
  return {
    isLivingThing: raw?.isLivingThing === true,
    companionNote: typeof raw?.companionNote === 'string' && raw.companionNote.trim() ? raw.companionNote.trim().slice(0, 500) : null,
    photoQuality: ['ok', 'blurry', 'too_far', 'none'].includes(raw?.photoQuality) ? raw.photoQuality : 'ok',
    candidates: candidates
      .filter((item) => typeof item?.scientificName === 'string' && item.scientificName.trim())
      .map((item) => ({
        scientificName: item.scientificName.trim(),
        commonName: typeof item.commonName === 'string' ? item.commonName.trim() : null,
        confidence: clamp(item.confidence),
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5),
  };
}
